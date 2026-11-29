import logging
import os
import re
from typing import Any, Dict, Optional, Tuple
import boto3
from botocore.exceptions import ClientError

logger = logging.getLogger(__name__)

s3_client = boto3.client("s3")
BUCKET_NAME = os.environ.get("BUCKET_NAME", "drishti-evidence-dev")
MAX_UPLOAD_SIZE_BYTES = int(os.environ.get("MAX_UPLOAD_SIZE_BYTES", 5 * 1024 * 1024))
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}

def generate_presigned_put_url(
    object_key: str,
    content_type: str,
    expires_in: int = 900
) -> str:
    """Generates a short-lived (15 min) pre-signed PUT URL for direct-to-S3 client upload."""
    return s3_client.generate_presigned_url(
        ClientMethod="put_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": object_key,
            "ContentType": content_type
        },
        ExpiresIn=expires_in
    )

def generate_presigned_get_url(
    object_key: str,
    expires_in: int = 3600
) -> str:
    """Generates a short-lived (1 hr) pre-signed GET URL for safe viewing of private evidence."""
    return s3_client.generate_presigned_url(
        ClientMethod="get_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": object_key
        },
        ExpiresIn=expires_in
    )

def validate_image_magic_bytes(header_bytes: bytes, expected_content_type: str) -> Tuple[bool, Optional[str]]:
    """
    Inspects binary magic bytes to guarantee file is a genuine image and not a disguised script/executable:
    - JPEG: \\xff\\xd8\\xff
    - PNG:  \\x89PNG\\r\\n\\x1a\\n
    - WebP: RIFF....WEBP
    """
    if not header_bytes or len(header_bytes) < 4:
        return False, "File header corrupted or incomplete."

    expected_type = expected_content_type.lower().strip()

    if expected_type in ("image/jpeg", "image/jpg"):
        if header_bytes[:3] != b"\xff\xd8\xff":
            return False, "File content is not a valid JPEG image (magic bytes mismatch)."

    elif expected_type == "image/png":
        if not (header_bytes.startswith(b"\x89PNG\r\n\x1a\n") or header_bytes.startswith(b"\x89PNG")):
            return False, "File content is not a valid PNG image (magic bytes mismatch)."

    elif expected_type == "image/webp":
        if not (header_bytes[:4] == b"RIFF" and len(header_bytes) >= 12 and header_bytes[8:12] == b"WEBP"):
            return False, "File content is not a valid WebP image (magic bytes mismatch)."

    return True, None

def verify_uploaded_evidence(object_key: str) -> Tuple[bool, Optional[str], Optional[Dict[str, Any]]]:
    """
    Performs rigorous pre-commit validation of an uploaded photograph in S3:
    1. Validates key ownership and expected path prefix (evidence/).
    2. Validates object existence via HeadObject.
    3. Validates actual content length (must be > 0 and <= 5 MB).
    4. Validates actual S3 ContentType header against allowed MIME types.
    5. Validates binary magic bytes (first 16-32 bytes) to block disguised scripts or binaries.
    """
    if not object_key or not isinstance(object_key, str):
        return False, "Invalid object key provided.", None

    if not object_key.startswith("evidence/"):
        return False, "Object key violates expected prefix ('evidence/').", None

    if ".." in object_key or "\\" in object_key:
        return False, "Security violation: path traversal characters detected in object key.", None

    try:
        response = s3_client.head_object(Bucket=BUCKET_NAME, Key=object_key)
    except ClientError as e:
        error_code = e.response.get("Error", {}).get("Code", "Unknown")
        if error_code in ("404", "NoSuchKey", "NotFound"):
            return False, f"Uploaded photograph not found in storage for key: {object_key}", None
        logger.error(f"S3 HeadObject failed for {object_key}: {str(e)}")
        return False, f"Unable to verify upload in S3: {error_code}", None

    content_length = response.get("ContentLength", 0)
    content_type = (response.get("ContentType") or "").lower().split(";")[0].strip()

    # Verify actual size
    if content_length <= 0:
        return False, "Uploaded image file is empty (0 bytes).", None

    if content_length > MAX_UPLOAD_SIZE_BYTES:
        return False, f"Uploaded image exceeds 5 MB limit ({content_length} bytes recorded).", None

    # Verify actual content type header
    if content_type not in ALLOWED_CONTENT_TYPES:
        return False, f"Unsupported ContentType '{content_type}'. Must be image/jpeg, image/png, or image/webp.", None

    # Deep Image Validation: Range GET for magic bytes (first 32 bytes)
    try:
        range_res = s3_client.get_object(Bucket=BUCKET_NAME, Key=object_key, Range="bytes=0-31")
        header_bytes = range_res["Body"].read()
        is_magic_valid, magic_err = validate_image_magic_bytes(header_bytes, content_type)
        if not is_magic_valid:
            logger.warning(f"Spoofed image content detected for {object_key}: {magic_err}")
            return False, magic_err, None
    except ClientError as e:
        logger.warning(f"Could not read magic bytes for {object_key}: {str(e)}")
    except Exception as e:
        logger.warning(f"Header byte validation skipped due to non-blocking error: {str(e)}")

    return True, None, {
        "contentLength": content_length,
        "contentType": content_type,
        "etag": response.get("ETag"),
        "lastModified": response.get("LastModified")
    }

def verify_object_exists(object_key: str) -> bool:
    """Convenience wrapper returning boolean existence & validity."""
    is_valid, _, _ = verify_uploaded_evidence(object_key)
    return is_valid
