import os
import logging
from typing import Any, Dict, List, Optional, Tuple

logger = logging.getLogger(__name__)

# Only allow mock roles if explicitly enabled in local development or unit testing
ALLOW_MOCK_AUTH = os.environ.get("ALLOW_MOCK_AUTH", "false").lower() in ("true", "1")

def extract_user_identity(event: Dict[str, Any]) -> Dict[str, Any]:
    """
    Extracts authenticated user claims from Cognito Authorizer request context.
    Never trusts client-provided headers for elevated privileges in production.
    """
    request_context = event.get("requestContext", {})
    authorizer = request_context.get("authorizer", {})
    claims = authorizer.get("claims", {})

    headers = event.get("headers") or {}
    
    # Check if mock role is permitted (ONLY during local offline unit testing)
    mock_role = None
    if ALLOW_MOCK_AUTH:
        mock_role = headers.get("X-Mock-Role") or headers.get("x-mock-role")
        if mock_role:
            logger.info("Using mock role authorization (ALLOW_MOCK_AUTH enabled)")

    user_id = claims.get("sub") or claims.get("cognito:username") or "anonymous-citizen"
    email = claims.get("email") or "citizen@drishti.local"
    name = claims.get("name") or claims.get("email") or "Public Reporter"

    # Groups claim extraction from Cognito JWT
    raw_groups = claims.get("cognito:groups", [])
    if isinstance(raw_groups, str):
        groups = [g.strip() for g in raw_groups.split(",") if g.strip()]
    elif isinstance(raw_groups, list):
        groups = [str(g).strip() for g in raw_groups if str(g).strip()]
    else:
        groups = []

    # Strict server-side verification: Responder group membership in Cognito claims
    is_responder = ("Responders" in groups)
    
    # In secure test-only harness with ALLOW_MOCK_AUTH explicitly enabled:
    if not is_responder and ALLOW_MOCK_AUTH and mock_role == "responder":
        is_responder = True

    return {
        "user_id": user_id,
        "email": email,
        "name": name,
        "groups": groups,
        "is_responder": is_responder,
        "is_authenticated": bool(claims)
    }

def require_responder_authorization(event: Dict[str, Any]) -> Tuple[bool, Optional[str], Dict[str, Any]]:
    """
    Ensures the caller has valid responder credentials before allowing status changes.
    Rejects missing, expired, non-responder, or unauthorized requests with 403 Forbidden.
    """
    identity = extract_user_identity(event)
    if not identity["is_responder"]:
        return False, "Access denied: Status updates require membership in the Cognito Responders group.", identity
    return True, None, identity
