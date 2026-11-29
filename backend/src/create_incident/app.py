import json
import logging
import os
import random
import sys
import uuid
from datetime import datetime, timezone

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from shared.response import build_response, error_response
from shared.validation import validate_incident_payload, calculate_server_provisional_score
from shared.db import insert_incident, find_potential_duplicate
from shared.s3 import verify_uploaded_evidence, generate_presigned_get_url
from shared.auth import extract_user_identity

logger = logging.getLogger()
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

def lambda_handler(event, context):
    """
    POST /incidents
    Creates an emergency incident record in DynamoDB.
    Validates required fields, checks S3 evidence, sets server timestamps and UNVERIFIED status.
    Guarantees that unverified or oversized S3 objects are rejected before DB write.
    """
    request_id = getattr(context, "aws_request_id", str(uuid.uuid4()))
    logger.info("Creating new emergency incident", extra={"requestId": request_id})

    body_str = event.get("body")
    if not body_str:
        return error_response(400, "Request body is required.", "MISSING_BODY")

    try:
        data = json.loads(body_str) if isinstance(body_str, str) else body_str
    except json.JSONDecodeError:
        return error_response(400, "Invalid JSON in request body.", "INVALID_JSON")

    # 1. Strict Payload Validation & Anti-Automation Check
    is_valid, err_msg = validate_incident_payload(data)
    if not is_valid:
        logger.warning(f"Payload validation failed: {err_msg}", extra={"requestId": request_id})
        return error_response(400, err_msg, "VALIDATION_ERROR")

    # 2. Strict S3 Evidence Verification
    image_key = data.get("imageKey")
    image_url = None
    if image_key:
        is_valid_img, img_err, img_meta = verify_uploaded_evidence(image_key)
        if not is_valid_img:
            logger.warning(f"Evidence validation failed: {img_err}", extra={"requestId": request_id, "imageKey": image_key})
            return error_response(400, f"Evidence upload verification failed: {img_err}", "INVALID_EVIDENCE")

        try:
            image_url = generate_presigned_get_url(image_key, expires_in=86400) # 24 hr read URL
        except Exception:
            image_url = f"https://{os.environ.get('BUCKET_NAME')}.s3.amazonaws.com/{image_key}"

    # 3. Duplicate Detection Check (Within 250m and 30m window)
    loc = data["location"]
    lat_f = float(loc["lat"])
    lng_f = float(loc["lng"])
    duplicate_info = find_potential_duplicate(
        category=data["category"],
        lat=lat_f,
        lng=lng_f,
        radius_meters=250.0,
        window_minutes=30
    )

    # 4. Generate server-side unique ID & timestamps
    now_iso = datetime.now(timezone.utc).isoformat()
    current_year = datetime.now(timezone.utc).year
    suffix = random.randint(1000, 9999)
    incident_id = f"INC-MUM-{current_year}-{suffix}"

    # 5. Calculate provisional severity score server-side
    provisional_score = calculate_server_provisional_score(
        severity=data["severity"],
        category=data["category"],
        description=data["description"]
    )

    # 6. Extract reporter identity if authenticated
    identity = extract_user_identity(event)
    reported_by = data.get("reporterContact", {}).get("name") or data.get("reportedBy") or identity["name"]
    affected_radius = 450 if data["severity"] == "critical" else 300 if data["severity"] == "high" else 180

    # 7. Assemble DynamoDB Item (Ignore all client-provided verification or status fields)
    history_entry = {
        "id": f"hist-{uuid.uuid4().hex[:8]}",
        "timestamp": now_iso,
        "action": "Incident Submitted via Citizen Emergency Portal",
        "actor": reported_by,
        "role": "citizen" if not identity["is_responder"] else "responder",
        "notes": "Logged with initial UNVERIFIED verification state."
    }
    if duplicate_info:
        history_entry["notes"] += f" Flagged as potential duplicate of {duplicate_info['duplicateIncidentId']} ({duplicate_info['distanceMeters']}m away)."

    incident_record = {
        "incidentId": incident_id,
        "title": data["title"].strip(),
        "category": data["category"],
        "severity": data["severity"],
        "provisionalSeverityScore": provisional_score,
        "status": "active",
        "verificationStatus": "unverified", # Initial status strictly UNVERIFIED
        "confidenceScore": provisional_score,
        "description": data["description"].strip(),
        "location": data["location"],
        "latitude": str(lat_f),
        "longitude": str(lng_f),
        "imageKey": image_key,
        "imageUrl": image_url or data.get("imageUrl"),
        "occurredAt": data.get("occurredAt") or now_iso,
        "createdAt": now_iso,
        "updatedAt": now_iso,
        "reportedBy": reported_by,
        "reporterContact": data.get("reporterContact"),
        "reportCount": 1,
        "supportingReportsCount": 1,
        "affectedRadiusMeters": affected_radius,
        "waterDepthEstimate": f"~{int(provisional_score * 0.9)} cm (Provisional)",
        "isDemonstrationData": False,
        "isPotentialDuplicate": bool(duplicate_info),
        "duplicateDetails": duplicate_info,
        "history": [history_entry]
    }

    try:
        inserted = insert_incident(incident_record)
        logger.info(f"Successfully created incident: {incident_id}", extra={"requestId": request_id, "incidentId": incident_id})
        return build_response(201, inserted)
    except ValueError as e:
        logger.warning(f"Duplicate incident ID detected: {str(e)}", extra={"requestId": request_id})
        return error_response(409, str(e), "DUPLICATE_INCIDENT_ID")
    except Exception as e:
        logger.error(f"Failed to insert incident to DynamoDB: {str(e)}", extra={"requestId": request_id})
        return error_response(500, "Failed to persist incident in database.", "DATABASE_ERROR")
