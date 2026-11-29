import json
import logging
import uuid
import time
from datetime import datetime, timezone
from typing import Any, Dict
from shared.response import build_response, error_response
from shared.auth import require_responder_authorization
from shared.alerts_db import (
    insert_alert,
    list_active_alerts,
    get_nearby_alerts,
    acknowledge_alert,
    get_alert_by_id
)

logger = logging.getLogger()
logger.setLevel(logging.INFO)

VALID_ALERT_TYPES = {
    "flood_warning",
    "severe_flood",
    "road_closure",
    "nearby_emergency",
    "evacuation_advisory",
    "shelter_notification"
}

VALID_SEVERITIES = {"critical", "high", "medium", "low", "info"}

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Handles Emergency Alert API operations:
      - GET /alerts
      - GET /alerts/nearby
      - POST /alerts (Responder Only)
      - PATCH /alerts/{alertId}/acknowledge
    """
    http_method = event.get("httpMethod")
    resource = event.get("resource", "")
    path = event.get("path", "")

    if http_method == "OPTIONS":
        return build_response(200, {})

    try:
        # Route 1: GET /alerts/nearby
        if http_method == "GET" and (resource == "/alerts/nearby" or path.endswith("/alerts/nearby")):
            params = event.get("queryStringParameters") or {}
            lat_str = params.get("lat")
            lng_str = params.get("lng")
            radius_str = params.get("radiusKm", "5.0")

            if not lat_str or not lng_str:
                return error_response(400, "Missing required query parameters 'lat' and 'lng'.", "MISSING_COORDINATES")

            try:
                lat = float(lat_str)
                lng = float(lng_str)
                radius_km = float(radius_str)
            except ValueError:
                return error_response(400, "Parameters 'lat', 'lng', and 'radiusKm' must be numeric.", "INVALID_COORDINATES")

            nearby = get_nearby_alerts(lat, lng, radius_km)
            return build_response(200, {
                "success": True,
                "count": len(nearby),
                "alerts": nearby,
                "searchRadiusKm": radius_km
            })

        # Route 2: GET /alerts
        elif http_method == "GET" and (resource == "/alerts" or path == "/alerts"):
            params = event.get("queryStringParameters") or {}
            status = params.get("status", "active")
            severity = params.get("severity")
            alerts = list_active_alerts(status=status, severity=severity)
            return build_response(200, {
                "success": True,
                "count": len(alerts),
                "alerts": alerts
            })

        # Route 3: POST /alerts (Responder Only)
        elif http_method == "POST" and (resource == "/alerts" or path == "/alerts"):
            is_authorized, auth_err, identity = require_responder_authorization(event)
            if not is_authorized:
                return error_response(403, f"Forbidden: {auth_err}", "FORBIDDEN")

            body = event.get("body")
            if not body:
                return error_response(400, "Missing request body.", "INVALID_PAYLOAD")

            data = json.loads(body) if isinstance(body, str) else body

            alert_type = data.get("type")
            title = data.get("title")
            description = data.get("description")
            severity = data.get("severity", "medium").lower()
            location = data.get("affectedLocation") or {}
            recommended_action = data.get("recommendedAction", "Exercise extreme caution and follow local police/disaster cell advisories.")
            source = data.get("source") or "MCGM Disaster Management Cell"
            ttl_hours = float(data.get("durationHours", 12.0))

            if not alert_type or alert_type not in VALID_ALERT_TYPES:
                return error_response(400, f"Invalid 'type'. Must be one of: {', '.join(sorted(VALID_ALERT_TYPES))}.", "INVALID_ALERT_TYPE")

            if not title or len(title.strip()) < 5:
                return error_response(400, "Field 'title' is required (minimum 5 characters).", "INVALID_TITLE")

            if not description or len(description.strip()) < 10:
                return error_response(400, "Field 'description' is required (minimum 10 characters).", "INVALID_DESCRIPTION")

            if severity not in VALID_SEVERITIES:
                return error_response(400, f"Invalid 'severity'. Must be one of: {', '.join(sorted(VALID_SEVERITIES))}.", "INVALID_SEVERITY")

            now_iso = datetime.now(timezone.utc).isoformat()
            now_epoch = int(time.time())
            expires_epoch = now_epoch + int(ttl_hours * 3600)

            alert_id = f"alert-{uuid.uuid4().hex[:10]}"
            new_alert = {
                "alertId": alert_id,
                "type": alert_type,
                "title": title.strip(),
                "description": description.strip(),
                "severity": severity,
                "affectedLocation": {
                    "name": location.get("name") or location.get("address") or "Mumbai Metropolitan Corridor",
                    "lat": float(location.get("lat", 19.0760)),
                    "lng": float(location.get("lng", 72.8777)),
                    "radiusMeters": float(location.get("radiusMeters", 1500.0)),
                    "ward": location.get("ward", "All")
                },
                "recommendedAction": recommended_action.strip(),
                "source": source,
                "verificationStatus": "official_verified",
                "publishedBy": identity.get("email", "disaster.officer@mcgm.gov.in"),
                "createdAt": now_iso,
                "expiresAt": expires_epoch,
                "status": "active",
                "isAcknowledged": False
            }

            created = insert_alert(new_alert)
            return build_response(201, {
                "success": True,
                "message": "Emergency alert published successfully.",
                "alert": created
            })

        # Route 4: PATCH /alerts/{alertId}/acknowledge
        elif http_method == "PATCH" and "acknowledge" in path:
            path_params = event.get("pathParameters") or {}
            alert_id = path_params.get("alertId")
            if not alert_id:
                parts = path.strip("/").split("/")
                if len(parts) >= 2 and parts[0] == "alerts":
                    alert_id = parts[1]

            if not alert_id:
                return error_response(400, "Missing 'alertId' in path parameter.", "MISSING_ALERT_ID")

            updated = acknowledge_alert(alert_id)
            if not updated:
                return error_response(404, f"Alert '{alert_id}' not found.", "NOT_FOUND")

            return build_response(200, {
                "success": True,
                "message": "Alert acknowledged.",
                "alertId": alert_id
            })

        else:
            return error_response(404, f"Endpoint not found for {http_method} {path}.", "NOT_FOUND")

    except json.JSONDecodeError:
        return error_response(400, "Malformed JSON in request body.", "INVALID_JSON")
    except Exception as e:
        logger.error(f"Error handling alerts request: {e}", exc_info=True)
        return error_response(500, "Internal server error processing alert.", "SERVER_ERROR")
