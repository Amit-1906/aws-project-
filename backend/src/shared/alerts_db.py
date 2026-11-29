import os
import boto3
import time
from datetime import datetime, timezone
from decimal import Decimal
from typing import Any, Dict, List, Optional
from botocore.exceptions import ClientError
from boto3.dynamodb.conditions import Key, Attr
from shared.db import convert_floats_to_decimals
from shared.route_risk import haversine_distance_meters

dynamodb = boto3.resource("dynamodb")
ALERTS_TABLE_NAME = os.environ.get("ALERTS_TABLE_NAME", "DrishtiAlerts-dev")
alerts_table = dynamodb.Table(ALERTS_TABLE_NAME)

def insert_alert(alert_item: Dict[str, Any]) -> Dict[str, Any]:
    """Inserts a new emergency alert into DynamoDB with TTL expiresAt."""
    db_item = convert_floats_to_decimals(alert_item)
    try:
        alerts_table.put_item(
            Item=db_item,
            ConditionExpression="attribute_not_exists(alertId)"
        )
        return alert_item
    except ClientError as e:
        if e.response.get("Error", {}).get("Code") == "ConditionalCheckFailedException":
            raise ValueError(f"Alert with ID '{alert_item.get('alertId')}' already exists.")
        raise

def get_alert_by_id(alert_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves an alert by ID."""
    res = alerts_table.get_item(Key={"alertId": alert_id})
    return res.get("Item")

def list_active_alerts(
    status: str = "active",
    limit: int = 50,
    severity: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Lists active emergency alerts using StatusCreatedAtIndex GSI.
    Filters out expired alerts based on current epoch time.
    """
    now_epoch = int(time.time())
    try:
        query_kwargs = {
            "IndexName": "StatusCreatedAtIndex",
            "KeyConditionExpression": Key("status").eq(status),
            "ScanIndexForward": False,
            "Limit": limit
        }
        res = alerts_table.query(**query_kwargs)
        items = res.get("Items", [])

        # Filter in-memory for TTL margin and optional severity
        valid_alerts = []
        for item in items:
            exp = item.get("expiresAt")
            if exp and int(exp) < now_epoch:
                continue
            if severity and str(item.get("severity", "")).lower() != severity.lower():
                continue
            valid_alerts.append(item)
        return valid_alerts
    except Exception:
        # Fallback to scan if GSI is indexing
        try:
            res = alerts_table.scan(
                FilterExpression=Attr("status").eq(status),
                Limit=limit
            )
            return [it for it in res.get("Items", []) if not it.get("expiresAt") or int(it["expiresAt"]) >= now_epoch]
        except Exception:
            return []

def get_nearby_alerts(lat: float, lng: float, radius_km: float = 5.0) -> List[Dict[str, Any]]:
    """
    Finds active emergency alerts whose affected zone intersects the user's location radius.
    """
    radius_meters = radius_km * 1000.0
    active_alerts = list_active_alerts(status="active", limit=100)
    nearby = []

    for alert in active_alerts:
        loc = alert.get("affectedLocation") or {}
        a_lat = loc.get("lat")
        a_lng = loc.get("lng")
        if a_lat is not None and a_lng is not None:
            dist = haversine_distance_meters(lat, lng, float(a_lat), float(a_lng))
            affected_radius = float(loc.get("radiusMeters", 1000.0))
            if dist <= (radius_meters + affected_radius):
                alert_copy = dict(alert)
                alert_copy["distanceFromUserMeters"] = round(dist, 1)
                nearby.append(alert_copy)

    # Sort by closest first
    nearby.sort(key=lambda x: x.get("distanceFromUserMeters", float("inf")))
    return nearby

def acknowledge_alert(alert_id: str) -> Optional[Dict[str, Any]]:
    """Updates an alert status or sets acknowledged flag."""
    try:
        res = alerts_table.update_item(
            Key={"alertId": alert_id},
            UpdateExpression="SET #ack = :ack, acknowledgedAt = :now",
            ExpressionAttributeNames={"#ack": "isAcknowledged"},
            ExpressionAttributeValues={
                ":ack": True,
                ":now": datetime.now(timezone.utc).isoformat()
            },
            ReturnValues="ALL_NEW"
        )
        return res.get("Attributes")
    except ClientError:
        return None
