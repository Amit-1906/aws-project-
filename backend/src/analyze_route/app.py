import json
import logging
from typing import Any, Dict
from shared.response import build_response, error_response
from shared.route_risk import evaluate_route_risk
from shared.db import table
from boto3.dynamodb.conditions import Key

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    POST /routes/analyze
    Analyzes a given polyline navigation trajectory against active DynamoDB flood hazards and road closures.
    """
    http_method = event.get("httpMethod")

    if http_method == "OPTIONS":
        return build_response(200, {})

    try:
        body = event.get("body")
        if not body:
            return error_response(400, "Missing request body.", "INVALID_PAYLOAD")

        if isinstance(body, str):
            payload = json.loads(body)
        else:
            payload = body

        path_coords = payload.get("pathCoordinates")
        if not path_coords or not isinstance(path_coords, list) or len(path_coords) < 2:
            return error_response(400, "Field 'pathCoordinates' must be an array of at least two [lat, lng] pairs.", "INVALID_COORDINATES")

        # Validate coordinate format
        for pt in path_coords:
            if not isinstance(pt, (list, tuple)) or len(pt) < 2:
                return error_response(400, "Each coordinate must be a [lat, lng] pair.", "INVALID_COORDINATES")

        # Fetch active incidents from DynamoDB
        active_incidents = []
        try:
            db_res = table.query(
                IndexName="StatusCreatedAtIndex",
                KeyConditionExpression=Key("status").eq("active"),
                Limit=100
            )
            raw_items = db_res.get("Items", [])
            for item in raw_items:
                loc = item.get("location") or {}
                active_incidents.append({
                    "incidentId": item.get("incidentId"),
                    "title": item.get("title"),
                    "severity": item.get("severity"),
                    "category": item.get("category"),
                    "verificationStatus": item.get("verificationStatus"),
                    "createdAt": item.get("createdAt"),
                    "location": {
                        "lat": float(loc.get("lat", 0)),
                        "lng": float(loc.get("lng", 0)),
                        "address": loc.get("address") or loc.get("label")
                    },
                    "waterDepthInches": float(item.get("waterDepthInches", 0)) if item.get("waterDepthInches") else None
                })
        except Exception as e:
            logger.warning(f"Could not query DynamoDB active incidents: {e}. Proceeding with payload-provided hazards if any.")
            active_incidents = payload.get("hazards", [])

        road_closures = payload.get("roadClosures", [])

        # Evaluate risk
        evaluation = evaluate_route_risk(
            path_coordinates=path_coords,
            active_incidents=active_incidents,
            road_closures=road_closures
        )

        return build_response(200, {
            "success": True,
            "evaluation": evaluation,
            "evaluatedAgainstIncidentsCount": len(active_incidents)
        })

    except json.JSONDecodeError:
        return error_response(400, "Invalid JSON in request body.", "INVALID_JSON")
    except Exception as e:
        logger.error(f"Error analyzing route risk: {e}", exc_info=True)
        return error_response(500, "Internal server error analyzing route.", "SERVER_ERROR")
