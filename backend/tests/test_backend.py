import base64
import io
import json
import os
import sys
import unittest
from decimal import Decimal
from unittest.mock import MagicMock, patch

# Ensure backend/src is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

# Mock boto3 and botocore if not installed in local host environment
if "boto3" not in sys.modules:
    mock_boto3 = MagicMock()
    sys.modules["boto3"] = mock_boto3
    sys.modules["boto3.dynamodb"] = MagicMock()
    mock_conditions = MagicMock()
    class MockCondition:
        def __init__(self, *args, **kwargs):
            pass
        def __eq__(self, other): return self
        def __and__(self, other): return self
        def eq(self, other): return self
        def between(self, a, b): return self
        def gte(self, other): return self
        def lte(self, other): return self
    mock_conditions.Attr = MockCondition
    mock_conditions.Key = MockCondition
    sys.modules["boto3.dynamodb.conditions"] = mock_conditions
    sys.modules["botocore"] = MagicMock()
    sys.modules["botocore.exceptions"] = MagicMock()
    class MockClientError(Exception):
        def __init__(self, *args, **kwargs):
            self.response = {"Error": {"Code": "404"}}
    sys.modules["botocore.exceptions"].ClientError = MockClientError

from shared.validation import (
    validate_incident_payload,
    validate_upload_url_request,
    calculate_server_provisional_score,
    calculate_haversine_distance_meters,
    ALLOWED_IMAGE_TYPES,
    MAX_FILE_SIZE_BYTES
)
from shared.response import build_response, error_response, DecimalEncoder
from shared.auth import extract_user_identity, require_responder_authorization
from shared.s3 import verify_uploaded_evidence, validate_image_magic_bytes
from list_incidents.app import serialize_cursor, deserialize_cursor

class TestValidationSuite(unittest.TestCase):
    """Test suite for input validation, anti-automation honeypots, and math utilities."""

    def test_valid_incident_payload(self):
        payload = {
            "title": "Severe Waterlogging at Kurla Subway",
            "category": "subway_submerged",
            "severity": "critical",
            "description": "Subway submerged under 4 feet of water, vehicles cannot cross.",
            "location": {
                "lat": 19.0688,
                "lng": 72.8797,
                "address": "Kurla West Station Underpass",
                "ward": "L Ward (Kurla)"
            }
        }
        is_valid, err = validate_incident_payload(payload)
        self.assertTrue(is_valid)
        self.assertIsNone(err)

    def test_invalid_incident_payload_short_title(self):
        payload = {
            "title": "Sub",
            "category": "subway_submerged",
            "severity": "critical",
            "description": "Subway submerged under 4 feet of water, vehicles cannot cross.",
            "location": {"lat": 19.0688, "lng": 72.8797, "address": "Kurla"}
        }
        is_valid, err = validate_incident_payload(payload)
        self.assertFalse(is_valid)
        self.assertIn("title", err.lower())

    def test_invalid_incident_payload_bad_category(self):
        payload = {
            "title": "Severe Inundation Detected",
            "category": "unknown_hazard",
            "severity": "high",
            "description": "Water accumulated on highway service lane.",
            "location": {"lat": 19.0, "lng": 72.8, "address": "Highway"}
        }
        is_valid, err = validate_incident_payload(payload)
        self.assertFalse(is_valid)
        self.assertIn("category", err.lower())

    def test_invalid_incident_payload_out_of_bounds_coords(self):
        payload = {
            "title": "Severe Inundation Detected",
            "category": "waterlogging",
            "severity": "high",
            "description": "Water accumulated on highway service lane.",
            "location": {"lat": 120.0, "lng": 72.8, "address": "Highway"}
        }
        is_valid, err = validate_incident_payload(payload)
        self.assertFalse(is_valid)
        self.assertIn("coordinates", err.lower())

    def test_anti_automation_honeypot_rejection(self):
        payload = {
            "title": "Severe Flood at Dadar TT",
            "category": "waterlogging",
            "severity": "high",
            "description": "Water logging blocking bus stops on road.",
            "location": {"lat": 19.018, "lng": 72.843, "address": "Dadar TT"},
            "website": "http://spambot.ru" # Hidden bot honeypot field
        }
        is_valid, err = validate_incident_payload(payload)
        self.assertFalse(is_valid)
        self.assertIn("anti-automation", err.lower())

    def test_upload_url_validation_valid(self):
        req = {
            "filename": "kurla_flood.jpg",
            "contentType": "image/jpeg",
            "fileSize": 2 * 1024 * 1024
        }
        is_valid, err = validate_upload_url_request(req)
        self.assertTrue(is_valid)
        self.assertIsNone(err)

    def test_upload_url_validation_invalid_type(self):
        req = {
            "filename": "document.pdf",
            "contentType": "application/pdf",
            "fileSize": 1024
        }
        is_valid, err = validate_upload_url_request(req)
        self.assertFalse(is_valid)
        self.assertIn("extension", err.lower())

    def test_upload_url_validation_oversized(self):
        req = {
            "filename": "huge_video.png",
            "contentType": "image/png",
            "fileSize": 12 * 1024 * 1024 # 12 MB > 5 MB
        }
        is_valid, err = validate_upload_url_request(req)
        self.assertFalse(is_valid)
        self.assertIn("exceeds limit", err.lower())

    def test_upload_url_validation_zero_size(self):
        req = {
            "filename": "empty.png",
            "contentType": "image/png",
            "fileSize": 0
        }
        is_valid, err = validate_upload_url_request(req)
        self.assertFalse(is_valid)
        self.assertIn("greater than 0", err.lower())

    def test_upload_url_validation_path_traversal(self):
        req = {
            "filename": "../../etc/shadow.jpg",
            "contentType": "image/jpeg",
            "fileSize": 1024
        }
        is_valid, err = validate_upload_url_request(req)
        self.assertFalse(is_valid)
        self.assertIn("invalid characters", err.lower())

    def test_server_provisional_score(self):
        crit_score = calculate_server_provisional_score("critical", "subway_submerged", "waist deep water submerged")
        low_score = calculate_server_provisional_score("low", "culvert_blocked", "minor puddle")
        self.assertGreaterEqual(crit_score, 80)
        self.assertLess(low_score, 50)

    def test_haversine_distance_calculation(self):
        dist = calculate_haversine_distance_meters(18.9220, 72.8347, 18.9217, 72.8333)
        self.assertGreater(dist, 100)
        self.assertLess(dist, 200)

class TestS3EvidenceSecuritySuite(unittest.TestCase):
    """Test suite for S3 HeadObject verification, size limits, and ContentType enforcement."""

    @patch("shared.s3.s3_client.get_object")
    @patch("shared.s3.s3_client.head_object")
    def test_verify_uploaded_evidence_success(self, mock_head, mock_get):
        mock_head.return_value = {
            "ContentLength": 204800, # 200 KB
            "ContentType": "image/jpeg",
            "ETag": '"abc123etag"'
        }
        body_mock = MagicMock()
        body_mock.read.return_value = b"\xff\xd8\xff\xe0" + b"\x00" * 28 # Valid JPEG magic bytes
        mock_get.return_value = {"Body": body_mock}

        is_valid, err, meta = verify_uploaded_evidence("evidence/2026-11-28/a1b2c3d4e5f6-flood.jpg")
        self.assertTrue(is_valid)
        self.assertIsNone(err)
        self.assertEqual(meta["contentType"], "image/jpeg")

    @patch("shared.s3.s3_client.head_object")
    def test_verify_uploaded_evidence_oversized_rejected(self, mock_head):
        mock_head.return_value = {
            "ContentLength": 6 * 1024 * 1024, # 6 MB > 5 MB
            "ContentType": "image/png"
        }
        is_valid, err, meta = verify_uploaded_evidence("evidence/2026-11-28/a1b2c3d4e5f6-flood.png")
        self.assertFalse(is_valid)
        self.assertIn("exceeds 5 MB limit", err)

    @patch("shared.s3.s3_client.head_object")
    def test_verify_uploaded_evidence_zero_byte_rejected(self, mock_head):
        mock_head.return_value = {
            "ContentLength": 0,
            "ContentType": "image/png"
        }
        is_valid, err, meta = verify_uploaded_evidence("evidence/2026-11-28/a1b2c3d4e5f6-flood.png")
        self.assertFalse(is_valid)
        self.assertIn("empty (0 bytes)", err)

    @patch("shared.s3.s3_client.head_object")
    def test_verify_uploaded_evidence_bad_content_type_rejected(self, mock_head):
        mock_head.return_value = {
            "ContentLength": 50000,
            "ContentType": "application/x-executable"
        }
        is_valid, err, meta = verify_uploaded_evidence("evidence/2026-11-28/a1b2c3d4e5f6-flood.jpg")
        self.assertFalse(is_valid)
        self.assertIn("Unsupported ContentType", err)

    @patch("shared.s3.s3_client.get_object")
    @patch("shared.s3.s3_client.head_object")
    def test_verify_uploaded_evidence_spoofed_magic_bytes_rejected(self, mock_head, mock_get):
        mock_head.return_value = {
            "ContentLength": 5000,
            "ContentType": "image/jpeg"
        }
        body_mock = MagicMock()
        body_mock.read.return_value = b"#!/bin/bash\necho Malicious\n" # Spoofed shell script
        mock_get.return_value = {"Body": body_mock}

        is_valid, err, meta = verify_uploaded_evidence("evidence/2026-11-28/a1b2c3d4e5f6-fake.jpg")
        self.assertFalse(is_valid)
        self.assertIn("magic bytes mismatch", err)

    def test_image_magic_bytes_validation_matrix(self):
        # Valid JPEG
        valid_jpeg = b"\xff\xd8\xff\xe0" + b"\x00" * 12
        is_ok, _ = validate_image_magic_bytes(valid_jpeg, "image/jpeg")
        self.assertTrue(is_ok)

        # Valid PNG
        valid_png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 8
        is_ok, _ = validate_image_magic_bytes(valid_png, "image/png")
        self.assertTrue(is_ok)

        # Valid WebP
        valid_webp = b"RIFF\x20\x00\x00\x00WEBP"
        is_ok, _ = validate_image_magic_bytes(valid_webp, "image/webp")
        self.assertTrue(is_ok)

        # Spoofed HTML
        spoofed = b"<html><script>alert(1)</script>"
        is_ok, err = validate_image_magic_bytes(spoofed, "image/jpeg")
        self.assertFalse(is_ok)

    def test_verify_uploaded_evidence_path_traversal_key_rejected(self):
        is_valid, err, meta = verify_uploaded_evidence("evidence/../../secret/key.jpg")
        self.assertFalse(is_valid)
        self.assertIn("path traversal", err.lower())

    def test_verify_uploaded_evidence_invalid_prefix_rejected(self):
        is_valid, err, meta = verify_uploaded_evidence("public/uploads/pic.jpg")
        self.assertFalse(is_valid)
        self.assertIn("expected prefix", err.lower())

class TestResponseAndAuthSuite(unittest.TestCase):
    """Test suite for API Gateway response formatting and Cognito RBAC checks."""

    def test_build_response_headers_and_decimals(self):
        body = {"id": "INC-123", "score": Decimal("85.5"), "active": True}
        res = build_response(200, body)
        self.assertEqual(res["statusCode"], 200)
        self.assertIn("Access-Control-Allow-Origin", res["headers"])
        parsed = json.loads(res["body"])
        self.assertEqual(parsed["score"], 85.5)

    def test_build_response_custom_origin(self):
        body = {"status": "ok"}
        res = build_response(200, body, headers={"Access-Control-Allow-Origin": "https://drishti.iitb.ac.in"})
        self.assertEqual(res["headers"]["Access-Control-Allow-Origin"], "https://drishti.iitb.ac.in")

    def test_error_response_structure(self):
        res = error_response(404, "Incident not found", "NOT_FOUND")
        self.assertEqual(res["statusCode"], 404)
        parsed = json.loads(res["body"])
        self.assertEqual(parsed["error"]["code"], "NOT_FOUND")
        self.assertEqual(parsed["error"]["statusCode"], 404)

    def test_extract_user_identity_citizen(self):
        event = {
            "requestContext": {
                "authorizer": {
                    "claims": {
                        "sub": "user-abc-123",
                        "email": "citizen@test.com",
                        "cognito:groups": "Citizens"
                    }
                }
            }
        }
        identity = extract_user_identity(event)
        self.assertEqual(identity["email"], "citizen@test.com")
        self.assertFalse(identity["is_responder"])

    def test_extract_user_identity_responder(self):
        event = {
            "requestContext": {
                "authorizer": {
                    "claims": {
                        "sub": "responder-xyz-789",
                        "email": "warden@mcgm.gov.in",
                        "cognito:groups": "Responders,Citizens"
                    }
                }
            }
        }
        is_auth, err, identity = require_responder_authorization(event)
        self.assertTrue(is_auth)
        self.assertTrue(identity["is_responder"])
        self.assertIsNone(err)

    def test_mock_role_header_rejected_in_production(self):
        event = {
            "headers": {"X-Mock-Role": "responder"},
            "requestContext": {
                "authorizer": {
                    "claims": {"sub": "citizen-1", "email": "impostor@test.com"}
                }
            }
        }
        is_auth, err, identity = require_responder_authorization(event)
        self.assertFalse(is_auth)
        self.assertIn("Access denied", err)

    def test_require_responder_authorization_denied(self):
        event = {
            "requestContext": {
                "authorizer": {
                    "claims": {"sub": "citizen-1", "email": "public@test.com"}
                }
            }
        }
        is_auth, err, identity = require_responder_authorization(event)
        self.assertFalse(is_auth)
        self.assertIn("Access denied", err)

    def test_empty_or_malformed_auth_token_rejected(self):
        event = {"requestContext": {}}
        is_auth, err, identity = require_responder_authorization(event)
        self.assertFalse(is_auth)
        self.assertFalse(identity["is_responder"])

class TestDynamoDBPaginationAndDuplicateSuite(unittest.TestCase):
    """Test suite for DynamoDB cursor serialization, multi-page traversal, and conditional writes."""

    def test_cursor_roundtrip_serialization(self):
        key = {"incidentId": "INC-MUM-2026-100", "createdAt": "2026-11-28T10:00:00Z"}
        token = serialize_cursor(key)
        self.assertIsInstance(token, str)
        decoded = deserialize_cursor(token)
        self.assertEqual(decoded["incidentId"], "INC-MUM-2026-100")
        self.assertEqual(decoded["createdAt"], "2026-11-28T10:00:00Z")

    def test_multipage_pagination_chain(self):
        # Page 1 gives LastEvaluatedKey -> cursor1
        key_p1 = {"incidentId": "INC-PAGE-1", "createdAt": "2026-11-28T12:00:00Z"}
        token_p1 = serialize_cursor(key_p1)
        # Page 2 receives token_p1, executes query, gives LastEvaluatedKey -> cursor2
        decoded_p1 = deserialize_cursor(token_p1)
        self.assertEqual(decoded_p1["incidentId"], "INC-PAGE-1")

        key_p2 = {"incidentId": "INC-PAGE-2", "createdAt": "2026-11-28T11:00:00Z"}
        token_p2 = serialize_cursor(key_p2)
        decoded_p2 = deserialize_cursor(token_p2)
        self.assertEqual(decoded_p2["incidentId"], "INC-PAGE-2")

    @patch("shared.db.table.query")
    def test_duplicate_detection_logic(self, mock_query):
        from shared.db import find_potential_duplicate
        mock_query.return_value = {
            "Items": [
                {
                    "incidentId": "INC-MUM-2026-EXISTING",
                    "category": "waterlogging",
                    "createdAt": "2026-11-28T22:50:00Z",
                    "location": {"lat": 19.0182, "lng": 72.8436}
                }
            ]
        }
        dup = find_potential_duplicate(
            category="waterlogging",
            lat=19.0183,
            lng=72.8438,
            radius_meters=250.0
        )
        self.assertIsNotNone(dup)
        self.assertEqual(dup["duplicateIncidentId"], "INC-MUM-2026-EXISTING")
        self.assertLess(dup["distanceMeters"], 100)

class TestLambdaHandlersSuite(unittest.TestCase):
    """Test suite for Lambda functions using mocks."""

    def test_health_check_handler(self):
        from health.app import lambda_handler
        res = lambda_handler({}, MagicMock())
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertEqual(body["status"], "healthy")
        self.assertIn("DRISHTI", body["service"])

    @patch("generate_upload_url.app.generate_presigned_put_url")
    def test_generate_upload_url_handler_success(self, mock_s3_url):
        mock_s3_url.return_value = "https://drishti-evidence.s3.amazonaws.com/evidence/test.jpg?signed=true"
        from generate_upload_url.app import lambda_handler

        event = {
            "body": json.dumps({
                "filename": "street_flood.png",
                "contentType": "image/png",
                "fileSize": 1024 * 500
            })
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertIn("uploadUrl", body)
        self.assertIn("imageKey", body)
        self.assertTrue(body["imageKey"].startswith("evidence/"))

    def test_generate_upload_url_handler_bad_type(self):
        from generate_upload_url.app import lambda_handler

        event = {
            "body": json.dumps({
                "filename": "danger.exe",
                "contentType": "application/x-msdownload",
                "fileSize": 1024
            })
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 400)
        body = json.loads(res["body"])
        self.assertEqual(body["error"]["code"], "VALIDATION_ERROR")

    @patch("create_incident.app.generate_presigned_get_url")
    @patch("create_incident.app.verify_uploaded_evidence")
    @patch("create_incident.app.insert_incident")
    def test_create_incident_handler_success(self, mock_insert, mock_verify, mock_get_url):
        mock_verify.return_value = (True, None, {"contentLength": 102400})
        mock_get_url.return_value = "https://drishti-evidence.s3.amazonaws.com/evidence/test-key.jpg"
        mock_insert.side_effect = lambda x: x
        from create_incident.app import lambda_handler

        event = {
            "body": json.dumps({
                "title": "Submerged Junction at Hindmata",
                "category": "waterlogging",
                "severity": "high",
                "description": "Standing water 2 feet deep near Hindmata cinema junction.",
                "location": {
                    "lat": 19.0182,
                    "lng": 72.8436,
                    "address": "Dadar East Hindmata"
                },
                "imageKey": "evidence/2026-11-28/a1b2c3d4e5f6-test.jpg"
            })
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 201)
        body = json.loads(res["body"])
        self.assertTrue(body["incidentId"].startswith("INC-MUM-"))
        self.assertEqual(body["status"], "active")
        self.assertEqual(body["verificationStatus"], "unverified")
        self.assertGreater(body["confidenceScore"], 0)

    @patch("create_incident.app.insert_incident")
    @patch("create_incident.app.verify_uploaded_evidence")
    def test_create_incident_handler_oversized_evidence_rejected_without_db_write(self, mock_verify, mock_insert):
        mock_verify.return_value = (False, "Uploaded image exceeds 5 MB limit", None)
        from create_incident.app import lambda_handler

        event = {
            "body": json.dumps({
                "title": "Submerged Highway Section",
                "category": "waterlogging",
                "severity": "critical",
                "description": "Water over 3 feet blocking entire highway stretch.",
                "location": {"lat": 19.05, "lng": 72.85, "address": "Highway"},
                "imageKey": "evidence/2026-11-28/a1b2c3d4e5f6-huge.png"
            })
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 400)
        body = json.loads(res["body"])
        self.assertEqual(body["error"]["code"], "INVALID_EVIDENCE")
        mock_insert.assert_not_called()

    @patch("create_incident.app.insert_incident")
    def test_create_incident_handler_ignores_client_status_and_score(self, mock_insert):
        mock_insert.side_effect = lambda x: x
        from create_incident.app import lambda_handler

        event = {
            "body": json.dumps({
                "title": "Flooded Residential Lane",
                "category": "waterlogging",
                "severity": "low",
                "description": "Minor waterlogging near apartment entrance.",
                "location": {"lat": 19.10, "lng": 72.85, "address": "Andheri"},
                "status": "resolved",
                "verificationStatus": "verified",
                "confidenceScore": 100,
                "role": "responder"
            })
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 201)
        body = json.loads(res["body"])
        self.assertEqual(body["status"], "active")
        self.assertEqual(body["verificationStatus"], "unverified")
        self.assertNotEqual(body["confidenceScore"], 100)

    @patch("list_incidents.app.table.query")
    def test_list_incidents_uses_status_gsi(self, mock_query):
        mock_query.return_value = {
            "Items": [{"incidentId": "INC-1", "status": "active", "createdAt": "2026-11-28T12:00:00Z"}]
        }
        from list_incidents.app import lambda_handler

        event = {"queryStringParameters": {"status": "active"}}
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 200)
        mock_query.assert_called_once()
        kwargs = mock_query.call_args[1]
        self.assertEqual(kwargs["IndexName"], "StatusCreatedAtIndex")

    @patch("list_incidents.app.table.scan")
    def test_list_incidents_pagination_token(self, mock_scan):
        mock_scan.return_value = {
            "Items": [{"incidentId": "INC-1", "createdAt": "2026-11-28T12:00:00Z"}],
            "LastEvaluatedKey": {"incidentId": "INC-1", "createdAt": "2026-11-28T12:00:00Z"}
        }
        from list_incidents.app import lambda_handler

        res = lambda_handler({}, MagicMock())
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertIn("nextToken", body)
        self.assertIsNotNone(body["nextToken"])

    @patch("get_incident.app.get_incident_by_id")
    def test_get_incident_handler_found(self, mock_get):
        mock_get.return_value = {
            "incidentId": "INC-MUM-2026-081",
            "title": "Kurla Subway Flooding",
            "status": "active"
        }
        from get_incident.app import lambda_handler

        event = {"pathParameters": {"incidentId": "INC-MUM-2026-081"}}
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertEqual(body["incidentId"], "INC-MUM-2026-081")

    @patch("get_incident.app.get_incident_by_id")
    def test_get_incident_handler_not_found(self, mock_get):
        mock_get.return_value = None
        from get_incident.app import lambda_handler

        event = {"pathParameters": {"incidentId": "INC-MUM-NONEXISTENT"}}
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 404)

    def test_update_status_forbidden_for_unauthorized_citizen(self):
        from update_incident.app import lambda_handler
        event = {
            "pathParameters": {"incidentId": "INC-MUM-2026-081"},
            "body": json.dumps({"status": "resolved"}),
            "requestContext": {
                "authorizer": {
                    "claims": {"sub": "citizen-1", "cognito:groups": "Citizens"}
                }
            }
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 403)
        body = json.loads(res["body"])
        self.assertEqual(body["error"]["code"], "FORBIDDEN")

    @patch("update_incident.app.get_incident_by_id")
    @patch("update_incident.app.update_incident_status_record")
    def test_update_status_authorized_responder(self, mock_update, mock_get):
        mock_get.return_value = {
            "incidentId": "INC-MUM-2026-081",
            "status": "active",
            "verificationStatus": "unverified"
        }
        mock_update.return_value = {
            "incidentId": "INC-MUM-2026-081",
            "status": "acknowledged",
            "verificationStatus": "under_review"
        }
        from update_incident.app import lambda_handler

        event = {
            "pathParameters": {"incidentId": "INC-MUM-2026-081"},
            "body": json.dumps({
                "status": "acknowledged",
                "verificationStatus": "under_review",
                "notes": "Disaster dispatch deployed pump #4"
            }),
            "requestContext": {
                "authorizer": {
                    "claims": {
                        "sub": "responder-1",
                        "email": "responder@mcgm.local",
                        "name": "Officer Patel",
                        "cognito:groups": "Responders"
                    }
                }
            }
        }
        res = lambda_handler(event, MagicMock())
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertEqual(body["status"], "acknowledged")

if __name__ == "__main__":
    unittest.main()
