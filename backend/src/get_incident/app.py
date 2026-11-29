import json
import logging
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from shared.response import build_response, error_response
from shared.db import get_incident_by_id
from shared.s3 import generate_presigned_get_url

logger = logging.getLogger()
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

def lambda_handler(event, context):
    """
    GET /incidents/{incidentId}
    Retrieves full incident record by ID including optical evidence and history trail.
    """
    path_params = event.get("pathParameters") or {}
    incident_id = path_params.get("incidentId")

    if not incident_id:
        return error_response(400, "Missing required 'incidentId' path parameter.", "MISSING_ID")

    try:
        item = get_incident_by_id(incident_id)
        if not item:
            return error_response(404, f"Incident with ID '{incident_id}' not found.", "NOT_FOUND")

        # Refresh image URL if imageKey exists
        image_key = item.get("imageKey")
        if image_key:
            try:
                item["imageUrl"] = generate_presigned_get_url(image_key, expires_in=7200)
            except Exception:
                pass

        return build_response(200, item)
    except Exception as e:
        logger.error(f"Error fetching incident {incident_id}: {str(e)}")
        return error_response(500, "Failed to retrieve incident details.", "DATABASE_ERROR")
