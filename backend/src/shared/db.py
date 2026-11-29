import os
import boto3
from datetime import datetime, timezone, timedelta
from decimal import Decimal
from typing import Any, Dict, List, Optional, Tuple
from botocore.exceptions import ClientError
from boto3.dynamodb.conditions import Key, Attr

dynamodb = boto3.resource("dynamodb")
TABLE_NAME = os.environ.get("TABLE_NAME", "DrishtiIncidents-dev")
table = dynamodb.Table(TABLE_NAME)

def convert_floats_to_decimals(obj: Any) -> Any:
    """Converts Python floats to Decimals for DynamoDB persistence."""
    if isinstance(obj, float):
        return Decimal(str(obj))
    if isinstance(obj, dict):
        return {k: convert_floats_to_decimals(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [convert_floats_to_decimals(x) for x in obj]
    return obj

def get_incident_by_id(incident_id: str) -> Optional[Dict[str, Any]]:
    """Fetches a single incident from DynamoDB by Partition Key."""
    response = table.get_item(Key={"incidentId": incident_id})
    return response.get("Item")

def insert_incident(item: Dict[str, Any]) -> Dict[str, Any]:
    """
    Inserts a new incident with condition check to prevent accidental overwrites or duplicate IDs.
    """
    db_item = convert_floats_to_decimals(item)
    try:
        table.put_item(
            Item=db_item,
            ConditionExpression="attribute_not_exists(incidentId)"
        )
        return item
    except ClientError as e:
        if e.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
            raise ValueError(f"Incident with ID '{item.get('incidentId')}' already exists.")
        raise

def find_potential_duplicate(
    category: str,
    lat: float,
    lng: float,
    radius_meters: float = 250.0,
    window_minutes: int = 30
) -> Optional[Dict[str, Any]]:
    """
    Queries DynamoDB CategoryCreatedAtIndex GSI to detect duplicate reports within time & distance windows.
    Avoids full table scans by using the category GSI partition.
    """
    from shared.validation import calculate_haversine_distance_meters

    cutoff_iso = (datetime.now(timezone.utc) - timedelta(minutes=window_minutes)).isoformat()
    try:
        response = table.query(
            IndexName="CategoryCreatedAtIndex",
            KeyConditionExpression=Key("category").eq(category) & Key("createdAt").gte(cutoff_iso),
            Limit=25
        )
        items = response.get("Items", [])
        for item in items:
            loc = item.get("location") or {}
            item_lat = float(loc.get("lat", 0))
            item_lng = float(loc.get("lng", 0))
            if item_lat and item_lng:
                dist = calculate_haversine_distance_meters(lat, lng, item_lat, item_lng)
                if dist <= radius_meters:
                    return {
                        "duplicateIncidentId": item.get("incidentId"),
                        "distanceMeters": round(dist, 1),
                        "existingCreatedAt": item.get("createdAt")
                    }
    except Exception:
        # Fallback gracefully if index is provisioning or in local mock
        pass
    return None

def update_incident_status_record(
    incident_id: str,
    new_status: Optional[str],
    new_verification_status: Optional[str],
    audit_entry: Dict[str, Any],
    updated_at: str
) -> Dict[str, Any]:
    """
    Updates operational and verification status while appending to history list.
    """
    update_expr_parts = ["#updatedAt = :updatedAt", "#history = list_append(if_not_exists(#history, :emptyList), :auditEntry)"]
    expr_attr_names = {
        "#updatedAt": "updatedAt",
        "#history": "history"
    }
    expr_attr_values = {
        ":updatedAt": updated_at,
        ":auditEntry": [convert_floats_to_decimals(audit_entry)],
        ":emptyList": []
    }

    if new_status:
        update_expr_parts.append("#status = :newStatus")
        expr_attr_names["#status"] = "status"
        expr_attr_values[":newStatus"] = new_status

    if new_verification_status:
        update_expr_parts.append("#verificationStatus = :newVerificationStatus")
        expr_attr_names["#verificationStatus"] = "verificationStatus"
        expr_attr_values[":newVerificationStatus"] = new_verification_status

    update_expression = "SET " + ", ".join(update_expr_parts)

    response = table.update_item(
        Key={"incidentId": incident_id},
        UpdateExpression=update_expression,
        ExpressionAttributeNames=expr_attr_names,
        ExpressionAttributeValues=expr_attr_values,
        ConditionExpression="attribute_exists(incidentId)",
        ReturnValues="ALL_NEW"
    )
    return response.get("Attributes", {})
