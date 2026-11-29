import json
import logging
import os
import re
import sys
import uuid
from datetime import datetime, timezone

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from shared.response import build_response, error_response
from shared.validation import validate_upload_url_request
from shared.s3 import generate_presigned_put_url

logger = logging.getLogger()
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

def lambda_handler(event, context):
    """
    POST /incidents/upload-url
    Validates requested image metadata and returns a short-lived pre-signed S3 PUT URL.
    """
    request_id = getattr(context, "aws_request_id", str(uuid.uuid4()))
    logger.info("Processing upload URL generation request", extra={"requestId": request_id})

    # Parse body
    body_str = event.get("body")
    if not body_str:
        return error_response(400, "Request body is required.", "MISSING_BODY")

    try:
        data = json.loads(body_str) if isinstance(body_str, str) else body_str
    except json.JSONDecodeError:
        return error_response(400, "Invalid JSON in request body.", "INVALID_JSON")

    # Validate file type and size parameters
    is_valid, err_msg = validate_upload_url_request(data)
    if not is_valid:
        logger.warning(f"Upload validation failed: {err_msg}", extra={"requestId": request_id})
        return error_response(400, err_msg, "VALIDATION_ERROR")

    filename = data["filename"]
    content_type = data["contentType"].lower()
    
    # Server generates clean key: evidence/YYYY-MM-DD/{uuid}-{clean_filename}
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    clean_filename = re.sub(r"[^a-zA-Z0-9.-]", "_", filename)
    unique_key = f"evidence/{today_str}/{uuid.uuid4().hex[:12]}-{clean_filename}"

    try:
        upload_url = generate_presigned_put_url(
            object_key=unique_key,
            content_type=content_type,
            expires_in=900 # 15 minutes
        )

        logger.info(f"Generated pre-signed upload URL for key: {unique_key}", extra={"requestId": request_id, "imageKey": unique_key})

        return build_response(200, {
            "uploadUrl": upload_url,
            "imageKey": unique_key,
            "contentType": content_type,
            "maxSizeBytes": 5 * 1024 * 1024,
            "expiresInSeconds": 900
        })
    except Exception as e:
        logger.error(f"Failed to generate pre-signed URL: {str(e)}", extra={"requestId": request_id})
        return error_response(500, "Unable to generate upload URL. Please retry later.", "INTERNAL_ERROR")
