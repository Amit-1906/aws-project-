import json
import logging
import os
import sys
import uuid
from datetime import datetime, timezone

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from shared.response import build_response, error_response
from shared.db import get_incident_by_id, update_incident_status_record
from shared.auth import require_responder_authorization
from shared.validation import VALID_STATUSES, VALID_VERIFICATIONS

logger = logging.getLogger()
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

def lambda_handler(event, context):
    """
    PATCH /incidents/{incidentId}/status
    Updates operational status and verification.
    STRICT SECURITY: Requires membership in Cognito Responders group.
    """
    request_id = getattr(context, "aws_request_id", str(uuid.uuid4()))

    # 1. Server-side Authorization Check
    is_authorized, auth_err, identity = require_responder_authorization(event)
    if not is_authorized:
        logger.warning(f"Unauthorized status update attempt: {auth_err}", extra={"requestId": request_id})
        return error_response(403, auth_err, "FORBIDDEN")

    path_params = event.get("pathParameters") or {}
    incident_id = path_params.get("incidentId")
    if not incident_id:
        return error_response(400, "Missing required 'incidentId' path parameter.", "MISSING_ID")

    body_str = event.get("body")
    if not body_str:
        return error_response(400, "Request body is required.", "MISSING_BODY")

    try:
        data = json.loads(body_str) if isinstance(body_str, str) else body_str
    except json.JSONDecodeError:
        return error_response(400, "Invalid JSON in request body.", "INVALID_JSON")

    new_status = data.get("status")
    new_verification = data.get("verificationStatus")
    notes = data.get("notes") or ""

    if not new_status and not new_verification:
        return error_response(400, "Must provide at least 'status' or 'verificationStatus' to update.", "VALIDATION_ERROR")

    if new_status and new_status not in VALID_STATUSES:
        return error_response(400, f"Invalid 'status'. Allowed: {', '.join(VALID_STATUSES)}.", "VALIDATION_ERROR")

    if new_verification and new_verification not in VALID_VERIFICATIONS:
        return error_response(400, f"Invalid 'verificationStatus'. Allowed: {', '.join(VALID_VERIFICATIONS)}.", "VALIDATION_ERROR")

    # 2. Check incident exists
    existing = get_incident_by_id(incident_id)
    if not existing:
        return error_response(404, f"Incident '{incident_id}' not found.", "NOT_FOUND")

    now_iso = datetime.now(timezone.utc).isoformat()
    audit_entry = {
        "id": f"hist-{uuid.uuid4().hex[:8]}",
        "timestamp": now_iso,
        "action": f"Status Updated to {new_status.upper() if new_status else existing.get('status')}",
        "actor": identity["name"] or identity["email"],
        "role": "responder",
        "previousStatus": existing.get("status"),
        "newStatus": new_status or existing.get("status"),
        "notes": notes.strip() or f"Updated via responder console by {identity['email']}"
    }

    try:
        updated_item = update_incident_status_record(
            incident_id=incident_id,
            new_status=new_status,
            new_verification_status=new_verification,
            audit_entry=audit_entry,
            updated_at=now_iso
        )
        logger.info(f"Incident {incident_id} successfully updated by responder {identity['email']}", extra={"requestId": request_id, "incidentId": incident_id})
        return build_response(200, updated_item)
    except Exception as e:
        logger.error(f"Failed to update incident {incident_id}: {str(e)}", extra={"requestId": request_id})
        return error_response(500, "Database update operation failed.", "DATABASE_ERROR")
