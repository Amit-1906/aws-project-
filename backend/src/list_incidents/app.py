import base64
import json
import logging
import os
import sys
from decimal import Decimal
from boto3.dynamodb.conditions import Attr, Key

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from shared.response import build_response, error_response
from shared.db import table
from shared.s3 import generate_presigned_get_url

logger = logging.getLogger()
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super(DecimalEncoder, self).default(obj)

def serialize_cursor(last_evaluated_key: dict) -> str:
    """Encodes LastEvaluatedKey to URL-safe base64 string."""
    json_str = json.dumps(last_evaluated_key, cls=DecimalEncoder)
    return base64.urlsafe_b64encode(json_str.encode("utf-8")).decode("utf-8")

def deserialize_cursor(token: str) -> dict:
    """Decodes URL-safe base64 string to LastEvaluatedKey dict."""
    decoded = base64.urlsafe_b64decode(token.encode("utf-8")).decode("utf-8")
    return json.loads(decoded)

def lambda_handler(event, context):
    """
    GET /incidents
    Lists incidents using DynamoDB GSIs when possible to avoid expensive full table scans.
    Uses StatusCreatedAtIndex when status is specified.
    Uses CategoryCreatedAtIndex when category is specified.
    Falls back to bounded scan for complex multi-attribute queries.
    """
    params = event.get("queryStringParameters") or {}
    severity = params.get("severity")
    category = params.get("category")
    status = params.get("status")
    start_date = params.get("startDate")
    end_date = params.get("endDate")
    next_token = params.get("nextToken")

    try:
        limit = min(int(params.get("limit", 50)), 100)
    except ValueError:
        limit = 50

    exclusive_start_key = None
    if next_token:
        try:
            exclusive_start_key = deserialize_cursor(next_token)
        except Exception:
            return error_response(400, "Invalid 'nextToken' pagination cursor format.", "INVALID_TOKEN")

    # Determine whether we can use GSI Query instead of full Scan
    use_status_gsi = bool(status and status != "all")
    use_category_gsi = bool(not use_status_gsi and category and category != "all")

    query_kwargs = {
        "Limit": limit,
        "ScanIndexForward": False # Chronological descending by createdAt
    }
    if exclusive_start_key:
        query_kwargs["ExclusiveStartKey"] = exclusive_start_key

    # Additional filter expressions
    filter_conditions = []
    if severity and severity != "all":
        filter_conditions.append(Attr("severity").eq(severity))

    try:
        if use_status_gsi:
            query_kwargs["IndexName"] = "StatusCreatedAtIndex"
            key_expr = Key("status").eq(status)
            if start_date and end_date:
                key_expr = key_expr & Key("createdAt").between(start_date, end_date)
            elif start_date:
                key_expr = key_expr & Key("createdAt").gte(start_date)
            elif end_date:
                key_expr = key_expr & Key("createdAt").lte(end_date)
            query_kwargs["KeyConditionExpression"] = key_expr

            if category and category != "all":
                filter_conditions.append(Attr("category").eq(category))

            if filter_conditions:
                combined = filter_conditions[0]
                for cond in filter_conditions[1:]:
                    combined = combined & cond
                query_kwargs["FilterExpression"] = combined

            response = table.query(**query_kwargs)

        elif use_category_gsi:
            query_kwargs["IndexName"] = "CategoryCreatedAtIndex"
            key_expr = Key("category").eq(category)
            if start_date and end_date:
                key_expr = key_expr & Key("createdAt").between(start_date, end_date)
            elif start_date:
                key_expr = key_expr & Key("createdAt").gte(start_date)
            elif end_date:
                key_expr = key_expr & Key("createdAt").lte(end_date)
            query_kwargs["KeyConditionExpression"] = key_expr

            if filter_conditions:
                combined = filter_conditions[0]
                for cond in filter_conditions[1:]:
                    combined = combined & cond
                query_kwargs["FilterExpression"] = combined

            response = table.query(**query_kwargs)

        else:
            # Table scan with filter expressions
            scan_kwargs = {"Limit": limit}
            if exclusive_start_key:
                scan_kwargs["ExclusiveStartKey"] = exclusive_start_key

            scan_filters = []
            if severity and severity != "all":
                scan_filters.append(Attr("severity").eq(severity))
            if category and category != "all":
                scan_filters.append(Attr("category").eq(category))
            if status and status != "all":
                scan_filters.append(Attr("status").eq(status))
            if start_date:
                scan_filters.append(Attr("createdAt").gte(start_date))
            if end_date:
                scan_filters.append(Attr("createdAt").lte(end_date))

            if scan_filters:
                combined = scan_filters[0]
                for cond in scan_filters[1:]:
                    combined = combined & cond
                scan_kwargs["FilterExpression"] = combined

            response = table.scan(**scan_kwargs)

        items = response.get("Items", [])

        # Refresh pre-signed URLs for any private images without active URLs
        for item in items:
            image_key = item.get("imageKey")
            if image_key and not item.get("imageUrl"):
                try:
                    item["imageUrl"] = generate_presigned_get_url(image_key, expires_in=7200)
                except Exception:
                    pass

        # Sort descending if scan was used (queries already return ordered by createdAt DESC)
        if not (use_status_gsi or use_category_gsi):
            items.sort(key=lambda x: x.get("createdAt", ""), reverse=True)

        new_next_token = None
        if "LastEvaluatedKey" in response:
            new_next_token = serialize_cursor(response["LastEvaluatedKey"])

        return build_response(200, {
            "items": items,
            "count": len(items),
            "nextToken": new_next_token
        })

    except Exception as e:
        logger.error(f"Error querying incidents from DynamoDB: {str(e)}")
        return error_response(500, "Failed to retrieve incident records.", "DATABASE_ERROR")
