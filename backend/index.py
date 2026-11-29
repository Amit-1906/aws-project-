"""
DRISHTI Backend - Vercel Python WSGI Entrypoint
Dispatches HTTP requests to AWS Lambda handlers while preserving
100% compatibility with AWS SAM / API Gateway event specifications.
"""
import os
import sys
import re
import json
import urllib.parse
from typing import Any, Dict, List, Tuple

# Set default region for AWS SDK if not set in environment
os.environ.setdefault("AWS_REGION", "ap-south-1")
os.environ.setdefault("AWS_DEFAULT_REGION", "ap-south-1")

# Ensure src is on sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE_DIR, "src")
if SRC_DIR not in sys.path:
    sys.path.insert(0, SRC_DIR)

from health.app import lambda_handler as health_handler
from list_incidents.app import lambda_handler as list_incidents_handler
from get_incident.app import lambda_handler as get_incident_handler
from create_incident.app import lambda_handler as create_incident_handler
from update_incident.app import lambda_handler as update_incident_handler
from generate_upload_url.app import lambda_handler as generate_upload_url_handler
from alerts.app import lambda_handler as alerts_handler
from analyze_route.app import lambda_handler as analyze_route_handler


def parse_wsgi_headers(environ: Dict[str, Any]) -> Dict[str, str]:
    headers = {}
    content_type = environ.get("CONTENT_TYPE")
    if content_type:
        headers["content-type"] = content_type
        headers["Content-Type"] = content_type
    content_length = environ.get("CONTENT_LENGTH")
    if content_length:
        headers["content-length"] = content_length

    for key, value in environ.items():
        if key.startswith("HTTP_"):
            header_name = key[5:].replace("_", "-").title()
            headers[header_name] = value
            headers[header_name.lower()] = value
    return headers


def parse_query_params(query_string: str) -> Dict[str, str]:
    if not query_string:
        return {}
    parsed = urllib.parse.parse_qs(query_string, keep_blank_values=True)
    return {k: v[0] if len(v) == 1 else ",".join(v) for k, v in parsed.items()}


def app(environ: Dict[str, Any], start_response: Any):
    """WSGI callable loaded by Vercel's Python runtime."""
    http_method = environ.get("REQUEST_METHOD", "GET").upper()
    path = environ.get("PATH_INFO", "/")

    # Normalize path: strip leading /api prefix if present
    norm_path = path
    if norm_path.startswith("/api/"):
        norm_path = norm_path[4:]
    elif norm_path == "/api":
        norm_path = "/"

    # Strip trailing slash (except root)
    if len(norm_path) > 1 and norm_path.endswith("/"):
        norm_path = norm_path[:-1]

    # Handle CORS preflight
    if http_method == "OPTIONS":
        allowed_origin = os.environ.get("ALLOWED_ORIGIN", "*")
        status = "200 OK"
        response_headers = [
            ("Content-Type", "application/json"),
            ("Access-Control-Allow-Origin", allowed_origin),
            ("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,OPTIONS"),
            ("Access-Control-Allow-Headers", "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token,X-Drishti-Challenge-Token,X-Mock-Role"),
            ("Access-Control-Max-Age", "86400")
        ]
        start_response(status, response_headers)
        return [b""]

    # Read body
    body_str = None
    try:
        content_length = int(environ.get("CONTENT_LENGTH") or 0)
    except (ValueError, TypeError):
        content_length = 0

    if content_length > 0 and "wsgi.input" in environ:
        body_bytes = environ["wsgi.input"].read(content_length)
        body_str = body_bytes.decode("utf-8", errors="replace")

    headers = parse_wsgi_headers(environ)
    query_params = parse_query_params(environ.get("QUERY_STRING", ""))

    # Construct standard AWS Lambda Proxy event
    event = {
        "httpMethod": http_method,
        "path": norm_path,
        "headers": headers,
        "queryStringParameters": query_params if query_params else None,
        "pathParameters": None,
        "body": body_str,
        "isBase64Encoded": False,
        "requestContext": {
            "httpMethod": http_method,
            "path": norm_path,
            "requestId": environ.get("HTTP_X_VERCEL_ID", "local-vercel"),
            "identity": {
                "sourceIp": environ.get("REMOTE_ADDR", "127.0.0.1")
            }
        }
    }

    # Route dispatch
    response_dict = None

    if norm_path == "/health" or norm_path == "":
        response_dict = health_handler(event, None)

    elif norm_path == "/incidents/upload-url" and http_method == "POST":
        response_dict = generate_upload_url_handler(event, None)

    elif norm_path == "/incidents":
        if http_method == "GET":
            response_dict = list_incidents_handler(event, None)
        elif http_method == "POST":
            response_dict = create_incident_handler(event, None)
        else:
            response_dict = {
                "statusCode": 405,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"error": "Method Not Allowed"})
            }

    elif norm_path.startswith("/incidents/"):
        incident_id = norm_path[len("/incidents/"):]
        event["pathParameters"] = {"id": incident_id}
        if http_method == "GET":
            response_dict = get_incident_handler(event, None)
        elif http_method == "PATCH":
            response_dict = update_incident_handler(event, None)
        else:
            response_dict = {
                "statusCode": 405,
                "headers": {"Content-Type": "application/json"},
                "body": json.dumps({"error": "Method Not Allowed"})
            }

    elif norm_path == "/alerts" or norm_path.startswith("/alerts/"):
        alert_sub = norm_path[len("/alerts"):]
        if alert_sub.startswith("/"):
            alert_id_match = re.match(r"^/([^/]+)(?:/acknowledge)?$", alert_sub)
            if alert_id_match and alert_sub != "/nearby":
                event["pathParameters"] = {"alertId": alert_id_match.group(1)}
        response_dict = alerts_handler(event, None)

    elif norm_path == "/routes/analyze" and http_method == "POST":
        response_dict = analyze_route_handler(event, None)

    else:
        response_dict = {
            "statusCode": 404,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({"error": f"Resource not found: {norm_path}"})
        }

    # Format WSGI response
    status_code = response_dict.get("statusCode", 200)
    status_text = f"{status_code} OK" if status_code == 200 else f"{status_code} Status"
    
    res_headers = []
    for k, v in response_dict.get("headers", {}).items():
        res_headers.append((k, str(v)))

    start_response(status_text, res_headers)
    body_data = response_dict.get("body", "")
    if isinstance(body_data, str):
        return [body_data.encode("utf-8")]
    elif isinstance(body_data, bytes):
        return [body_data]
    else:
        return [json.dumps(body_data).encode("utf-8")]

# Vercel entrypoint alias
handler = app
