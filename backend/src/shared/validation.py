import math
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024 # 5 MB

VALID_CATEGORIES = {
    "waterlogging",
    "subway_submerged",
    "drainage_overflow",
    "tree_fallen",
    "traffic_disruption",
    "culvert_blocked"
}

VALID_SEVERITIES = {"critical", "high", "medium", "low"}
VALID_STATUSES = {"active", "acknowledged", "under_review", "in_progress", "resolved", "investigating"}
VALID_VERIFICATIONS = {"unverified", "under_review", "ai_preliminary", "community_confirmed", "verified"}

# Allowed S3 Key pattern: strictly evidence/YYYY-MM-DD/<hex>-<clean_filename>
KEY_PATTERN = re.compile(r"^evidence/\d{4}-\d{2}-\d{2}/[a-f0-9]{12}-[\w.-]+\.(jpe?g|png|webp)$", re.IGNORECASE)

def validate_upload_url_request(data: Dict[str, Any]) -> Tuple[bool, Optional[str]]:
    """Validates filename, content type, and file size for pre-signed URL generation."""
    filename = data.get("filename")
    content_type = data.get("contentType")
    file_size = data.get("fileSize")

    if not filename or not isinstance(filename, str) or not filename.strip():
        return False, "Missing or invalid 'filename' parameter."

    # Prevent path traversal in requested filename
    if ".." in filename or "/" in filename or "\\" in filename:
        return False, "Invalid characters in filename. Path separators are not allowed."

    # Validate file extension against allowed types
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ("jpg", "jpeg", "png", "webp"):
        return False, f"Unsupported file extension '.{ext}'. Supported extensions: .jpg, .jpeg, .png, .webp."

    if not content_type or content_type.lower() not in ALLOWED_IMAGE_TYPES:
        return False, f"Invalid 'contentType'. Supported types: {', '.join(sorted(ALLOWED_IMAGE_TYPES))}."

    if file_size is not None:
        try:
            size_int = int(file_size)
            if size_int <= 0:
                return False, "File size must be greater than 0 bytes."
            if size_int > MAX_FILE_SIZE_BYTES:
                return False, f"File size exceeds limit of 5 MB ({size_int} bytes provided)."
        except (ValueError, TypeError):
            return False, "Invalid 'fileSize' format."

    return True, None

def validate_incident_payload(data: Dict[str, Any]) -> Tuple[bool, Optional[str]]:
    """Strictly validates all required fields of an emergency flood report, including abuse protection."""
    # 1. Anti-Automation Honeypot Check (Bots typically fill all inputs)
    if data.get("website") or data.get("hp_field") or data.get("botField"):
        return False, "Submission rejected by anti-automation shield."

    title = data.get("title")
    category = data.get("category")
    severity = data.get("severity")
    description = data.get("description")
    location = data.get("location")

    if not title or not isinstance(title, str) or len(title.strip()) < 5:
        return False, "Field 'title' is required and must be at least 5 characters long."
    if len(title.strip()) > 120:
        return False, "Field 'title' cannot exceed 120 characters."

    if not category or category not in VALID_CATEGORIES:
        return False, f"Invalid 'category'. Must be one of: {', '.join(sorted(VALID_CATEGORIES))}."

    if not severity or severity not in VALID_SEVERITIES:
        return False, f"Invalid 'severity'. Must be one of: {', '.join(sorted(VALID_SEVERITIES))}."

    if not description or not isinstance(description, str) or len(description.strip()) < 15:
        return False, "Field 'description' is required and must be at least 15 characters long."
    if len(description.strip()) > 2000:
        return False, "Field 'description' cannot exceed 2000 characters."

    if not location or not isinstance(location, dict):
        return False, "Field 'location' is required as a JSON object."

    lat = location.get("lat")
    lng = location.get("lng")
    if lat is None or lng is None:
        return False, "Location must contain valid 'lat' and 'lng' numeric coordinates."

    try:
        lat_f = float(lat)
        lng_f = float(lng)
        if not (-90.0 <= lat_f <= 90.0) or not (-180.0 <= lng_f <= 180.0):
            return False, "Coordinates out of geographic range."
    except (ValueError, TypeError):
        return False, "'lat' and 'lng' must be valid numbers."

    address = location.get("address") or location.get("landmark")
    if not address or not str(address).strip():
        return False, "Location requires a valid 'address' or 'landmark' string."

    # Validate imageKey structure if provided
    image_key = data.get("imageKey")
    if image_key:
        if not isinstance(image_key, str) or not KEY_PATTERN.match(image_key):
            return False, "Invalid 'imageKey' format or unexpected path pattern."

    return True, None

def calculate_haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two geographic coordinates in meters."""
    R = 6371000  # Radius of Earth in meters
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)

    a = math.sin(dphi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c

def calculate_server_provisional_score(severity: str, category: str, description: str) -> int:
    """Calculates server-side provisional severity score (never trusts client score)."""
    score = 25
    if severity == "critical":
        score += 45
    elif severity == "high":
        score += 30
    elif severity == "medium":
        score += 15
    else:
        score += 5

    if category == "subway_submerged":
        score += 20
    elif category == "waterlogging":
        score += 12
    elif category == "drainage_overflow":
        score += 10
    else:
        score += 5

    desc_lower = description.lower()
    if any(k in desc_lower for k in ("submerged", "trapped", "waist deep", "chest deep", "feet")):
        score += 10

    return min(99, max(10, score))
