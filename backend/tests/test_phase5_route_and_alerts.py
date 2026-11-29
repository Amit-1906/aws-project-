import json
import os
import sys

# Ensure default region and credentials for local testing without AWS configured
os.environ["AWS_DEFAULT_REGION"] = "ap-south-1"
os.environ["AWS_REGION"] = "ap-south-1"
os.environ["AWS_ACCESS_KEY_ID"] = "mock-testing-key"
os.environ["AWS_SECRET_ACCESS_KEY"] = "mock-testing-secret"
os.environ["TABLE_NAME"] = "DrishtiIncidents-dev"
os.environ["ALERTS_TABLE_NAME"] = "DrishtiAlerts-dev"

import unittest
from datetime import datetime, timezone, timedelta
from unittest.mock import MagicMock, patch

# Ensure backend/src is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from shared.route_risk import (
    haversine_distance_meters,
    distance_point_to_segment_meters,
    min_distance_point_to_polyline_meters,
    evaluate_route_risk,
    calculate_data_freshness_multiplier
)
from alerts.app import lambda_handler as alerts_handler
from analyze_route.app import lambda_handler as analyze_route_handler

class TestPhase5RouteIntelligence(unittest.TestCase):
    """Test suite for Route Risk Calculation and Intelligence Engine."""

    def setUp(self):
        # Sample trajectory: Powai (19.1256, 72.9158) to Dadar (19.0182, 72.8436) via Kurla (19.0688, 72.8797)
        self.direct_trajectory = [
            [19.1256, 72.9158],
            [19.0950, 72.8900],
            [19.0688, 72.8797], # Kurla Subway area
            [19.0378, 72.8606], # Sion Circle area
            [19.0182, 72.8436]
        ]

        # Alternative elevated highway trajectory (Eastern Express Highway)
        self.elevated_trajectory = [
            [19.1256, 72.9158],
            [19.1280, 72.9300],
            [19.1150, 72.9370],
            [19.0880, 72.9250],
            [19.0620, 72.9050],
            [19.0290, 72.8650],
            [19.0182, 72.8436]
        ]

    def test_haversine_distance(self):
        # Distance between Gateway of India and Marine Drive ~2.5 km
        dist = haversine_distance_meters(18.9220, 72.8347, 18.9438, 72.8232)
        self.assertGreater(dist, 2000)
        self.assertLess(dist, 3000)

    def test_low_risk_route_calculation(self):
        # Empty hazards -> must return 'low' risk with specific safety caveat
        eval_result = evaluate_route_risk(self.elevated_trajectory, [])
        self.assertEqual(eval_result["riskLevel"], "low")
        self.assertEqual(eval_result["riskScore"], 0.0)
        self.assertTrue(eval_result["isAlternativeRecommended"])
        self.assertIn("Lower-risk route based on available information", eval_result["safetyCaveat"])
        self.assertNotIn("100% safe", eval_result["safetyCaveat"])

    def test_high_risk_and_impassable_on_critical_flood(self):
        # Hazard directly on Kurla subway (19.0688, 72.8797)
        critical_hazard = [{
            "incidentId": "inc-kurla-subway",
            "title": "Kurla Subway 4ft Submersion",
            "severity": "critical",
            "category": "subway_submerged",
            "verificationStatus": "verified",
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "location": {"lat": 19.0688, "lng": 72.8797, "label": "Kurla Subway Underpass"},
            "waterDepthInches": 48
        }]

        eval_result = evaluate_route_risk(self.direct_trajectory, critical_hazard)
        self.assertIn(eval_result["riskLevel"], ("impassable", "high"))
        self.assertFalse(eval_result["isAlternativeRecommended"])
        self.assertGreater(eval_result["riskScore"], 40.0)
        self.assertEqual(len(eval_result["intersectingHazards"]), 1)
        self.assertIn("Kurla Subway", eval_result["intersectingHazards"][0]["title"])
        self.assertIn("WARNING: High hazard corridor", eval_result["safetyCaveat"])

    def test_road_closure_triggers_impassable(self):
        # Road closure explicitly blocking corridor
        closure = [{
            "closureId": "close-sion",
            "roadName": "Sion Circle Flyover Slip Road",
            "lat": 19.0378,
            "lng": 72.8606,
            "radiusMeters": 200.0
        }]

        eval_result = evaluate_route_risk(self.direct_trajectory, [], road_closures=closure)
        self.assertEqual(eval_result["riskLevel"], "impassable")
        self.assertFalse(eval_result["isAlternativeRecommended"])
        self.assertGreaterEqual(eval_result["riskScore"], 100.0)
        self.assertIn("ROAD CLOSURE", eval_result["intersectingHazards"][0]["title"])

    def test_moderate_risk_route_with_peripheral_hazard(self):
        # Hazard 140m off the route (within 200m buffer for high, or 120m for medium)
        peripheral_hazard = [{
            "incidentId": "inc-waterlogging",
            "title": "Minor Waterlogging at Ghatkopar",
            "severity": "medium",
            "category": "waterlogging",
            "verificationStatus": "community_confirmed",
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "location": {"lat": 19.0955, "lng": 72.8905, "label": "Ghatkopar Arterial"},
            "waterDepthInches": 8
        }]

        eval_result = evaluate_route_risk(self.direct_trajectory, peripheral_hazard)
        self.assertEqual(eval_result["riskLevel"], "moderate")
        self.assertIn("CAUTION", eval_result["safetyCaveat"])

    def test_stale_incident_data_never_assumes_road_is_safe(self):
        # Stale incident (10 hours ago)
        stale_time = (datetime.now(timezone.utc) - timedelta(hours=10)).isoformat()
        stale_hazard = [{
            "incidentId": "inc-stale",
            "title": "Stale Inundation",
            "severity": "high",
            "category": "waterlogging",
            "verificationStatus": "verified",
            "createdAt": stale_time,
            "location": {"lat": 19.0688, "lng": 72.8797, "label": "Kurla"}
        }]

        freshness_mult, is_stale = calculate_data_freshness_multiplier(stale_time)
        self.assertTrue(is_stale)
        self.assertGreater(freshness_mult, 0.0) # Not zero

        eval_result = evaluate_route_risk(self.direct_trajectory, stale_hazard)
        self.assertTrue(eval_result["hasStaleDataWarning"])
        # Still registers as intersecting hazard
        self.assertEqual(len(eval_result["intersectingHazards"]), 1)

    def test_alternative_route_comparison(self):
        # When comparing direct submerged route vs elevated bypass:
        hazard = [{
            "incidentId": "inc-kurla",
            "title": "Kurla Flooding",
            "severity": "critical",
            "category": "subway_submerged",
            "verificationStatus": "verified",
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "location": {"lat": 19.0688, "lng": 72.8797, "label": "Kurla Subway"}
        }]

        direct_eval = evaluate_route_risk(self.direct_trajectory, hazard)
        elevated_eval = evaluate_route_risk(self.elevated_trajectory, hazard)

        self.assertIn(direct_eval["riskLevel"], ("impassable", "high"))
        self.assertEqual(elevated_eval["riskLevel"], "low")
        self.assertTrue(elevated_eval["isAlternativeRecommended"])
        self.assertFalse(direct_eval["isAlternativeRecommended"])


class TestPhase5AlertsSuite(unittest.TestCase):
    """Test suite for Emergency Alert APIs and Proximity Workflows."""

    @patch("alerts.app.get_nearby_alerts")
    def test_get_alerts_nearby_success(self, mock_nearby):
        mock_nearby.return_value = [
            {
                "alertId": "alert-1",
                "type": "flood_warning",
                "title": "Mithi River High Tide Spill Warning",
                "severity": "high",
                "distanceFromUserMeters": 420.5
            }
        ]

        event = {
            "httpMethod": "GET",
            "resource": "/alerts/nearby",
            "queryStringParameters": {
                "lat": "19.0688",
                "lng": "72.8797",
                "radiusKm": "3.0"
            }
        }
        res = alerts_handler(event, None)
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertTrue(body["success"])
        self.assertEqual(body["count"], 1)
        self.assertEqual(body["alerts"][0]["alertId"], "alert-1")

    def test_get_alerts_nearby_missing_coordinates(self):
        event = {
            "httpMethod": "GET",
            "resource": "/alerts/nearby",
            "queryStringParameters": {"radiusKm": "5.0"}
        }
        res = alerts_handler(event, None)
        self.assertEqual(res["statusCode"], 400)
        body = json.loads(res["body"])
        self.assertIn("Missing required query parameters", body["error"]["message"])

    @patch("alerts.app.list_active_alerts")
    def test_get_all_alerts(self, mock_list):
        mock_list.return_value = [
            {"alertId": "alert-1", "title": "Heavy Rain Alert", "severity": "medium"}
        ]
        event = {
            "httpMethod": "GET",
            "resource": "/alerts",
            "queryStringParameters": None
        }
        res = alerts_handler(event, None)
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertEqual(body["count"], 1)

    def test_post_alert_unauthorized_for_public(self):
        # Public caller without Cognito Responders group
        event = {
            "httpMethod": "POST",
            "resource": "/alerts",
            "headers": {},
            "requestContext": {
                "authorizer": {
                    "claims": {"email": "citizen@gmail.com"} # Not in Responders group
                }
            },
            "body": json.dumps({
                "type": "flood_warning",
                "title": "Unauthorized Alert Attempt",
                "description": "Attempting to send alert without responder authorization."
            })
        }
        res = alerts_handler(event, None)
        self.assertEqual(res["statusCode"], 403)
        body = json.loads(res["body"])
        self.assertIn("Forbidden", body["error"]["message"])

    @patch("alerts.app.insert_alert")
    def test_post_alert_authorized_responder(self, mock_insert):
        mock_insert.side_effect = lambda x: x

        event = {
            "httpMethod": "POST",
            "resource": "/alerts",
            "headers": {},
            "requestContext": {
                "authorizer": {
                    "claims": {
                        "email": "disaster.officer@mcgm.gov.in",
                        "cognito:groups": "Responders"
                    }
                }
            },
            "body": json.dumps({
                "type": "severe_flood",
                "title": "Severe Inundation at Hindmata Junction",
                "description": "Hindmata flyover approaches submerged. Divert traffic via Ambedkar Road.",
                "severity": "critical",
                "affectedLocation": {
                    "name": "Hindmata Junction Dadar",
                    "lat": 19.0182,
                    "lng": 72.8436,
                    "radiusMeters": 1000.0,
                    "ward": "F-South Ward"
                },
                "recommendedAction": "Do not attempt transit through Hindmata. Seek elevated routes.",
                "durationHours": 6
            })
        }
        res = alerts_handler(event, None)
        self.assertEqual(res["statusCode"], 201)
        body = json.loads(res["body"])
        self.assertTrue(body["success"])
        self.assertEqual(body["alert"]["severity"], "critical")
        self.assertEqual(body["alert"]["type"], "severe_flood")
        self.assertIn("Hindmata", body["alert"]["title"])

    @patch("alerts.app.acknowledge_alert")
    def test_patch_alert_acknowledge(self, mock_ack):
        mock_ack.return_value = {"alertId": "alert-123", "isAcknowledged": True}
        event = {
            "httpMethod": "PATCH",
            "path": "/alerts/alert-123/acknowledge",
            "pathParameters": {"alertId": "alert-123"}
        }
        res = alerts_handler(event, None)
        self.assertEqual(res["statusCode"], 200)
        body = json.loads(res["body"])
        self.assertTrue(body["success"])
        self.assertEqual(body["alertId"], "alert-123")


if __name__ == "__main__":
    unittest.main()
