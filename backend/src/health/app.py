import json
import logging
import os
import sys
from datetime import datetime, timezone

# Add shared directory to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from shared.response import build_response

logger = logging.getLogger()
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

def lambda_handler(event, context):
    """Health check endpoint for API Gateway monitoring."""
    logger.info("Health check ping received", extra={"requestId": getattr(context, "aws_request_id", "local")})
    
    return build_response(200, {
        "status": "healthy",
        "service": "DRISHTI Urban Flood Intelligence API",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "region": os.environ.get("AWS_REGION", "ap-south-1"),
        "version": "1.0.0"
    })
