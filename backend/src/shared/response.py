import json
import os
from decimal import Decimal
from typing import Any, Dict, Optional

ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")

class DecimalEncoder(json.JSONEncoder):
    """Encodes DynamoDB Decimal types to standard JSON float/int."""
    def default(self, obj):
        if isinstance(obj, Decimal):
            if obj % 1 == 0:
                return int(obj)
            return float(obj)
        return super().default(obj)

def build_response(
    status_code: int,
    body: Any,
    headers: Optional[Dict[str, str]] = None
) -> Dict[str, Any]:
    """Builds API Gateway proxy integration response with CORS headers restricted to configured origin."""
    default_headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token,X-Drishti-Challenge-Token,X-Requested-With",
        "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,OPTIONS",
        "Cache-Control": "no-store, max-age=0"
    }
    if headers:
        default_headers.update(headers)

    return {
        "statusCode": status_code,
        "headers": default_headers,
        "body": json.dumps(body, cls=DecimalEncoder)
    }

def error_response(
    status_code: int,
    message: str,
    error_code: str = "BAD_REQUEST",
    details: Optional[Any] = None
) -> Dict[str, Any]:
    """Generates a standardized error response body."""
    payload = {
        "error": {
            "code": error_code,
            "message": message,
            "statusCode": status_code
        }
    }
    if details:
        payload["error"]["details"] = details
    return build_response(status_code, payload)
