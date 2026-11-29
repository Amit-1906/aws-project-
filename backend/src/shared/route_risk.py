import math
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

SEVERITY_CONFIG = {
    "critical": {"buffer_meters": 300.0, "base_penalty": 50.0},
    "high": {"buffer_meters": 200.0, "base_penalty": 30.0},
    "medium": {"buffer_meters": 120.0, "base_penalty": 15.0},
    "low": {"buffer_meters": 60.0, "base_penalty": 5.0},
}

VERIFICATION_CONFIDENCE = {
    "verified": 1.0,
    "community_confirmed": 0.85,
    "ai_preliminary": 0.65,
    "under_review": 0.50,
    "unverified": 0.40,
}

def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates great-circle distance between two GPS coordinates in meters."""
    r = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2.0) ** 2) + math.cos(phi1) * math.cos(phi2) * (math.sin(delta_lambda / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return r * c

def distance_point_to_segment_meters(
    p_lat: float, p_lng: float,
    a_lat: float, a_lng: float,
    b_lat: float, b_lng: float
) -> float:
    """
    Computes shortest distance from point P to line segment A-B in meters.
    Projects P onto segment A-B using equirectangular projection approximation for local Euclidean distances.
    """
    # If endpoints are identical
    if a_lat == b_lat and a_lng == b_lng:
        return haversine_distance_meters(p_lat, p_lng, a_lat, a_lng)

    # Equirectangular approximation for coordinate projection
    mid_lat_rad = math.radians((a_lat + b_lat) / 2.0)
    cos_lat = math.cos(mid_lat_rad)
    m_per_deg_lat = 111132.954
    m_per_deg_lng = 111412.84 * cos_lat

    ax = a_lng * m_per_deg_lng
    ay = a_lat * m_per_deg_lat
    bx = b_lng * m_per_deg_lng
    by = b_lat * m_per_deg_lat
    px = p_lng * m_per_deg_lng
    py = p_lat * m_per_deg_lat

    dx = bx - ax
    dy = by - ay
    seg_len_sq = dx * dx + dy * dy

    if seg_len_sq == 0:
        return haversine_distance_meters(p_lat, p_lng, a_lat, a_lng)

    # Parameter t of the closest point on segment
    t = ((px - ax) * dx + (py - ay) * dy) / seg_len_sq
    t = max(0.0, min(1.0, t))

    closest_x = ax + t * dx
    closest_y = ay + t * dy

    dist_sq = (px - closest_x) ** 2 + (py - closest_y) ** 2
    return math.sqrt(dist_sq)

def min_distance_point_to_polyline_meters(p_lat: float, p_lng: float, polyline: List[List[float]]) -> float:
    """Calculates minimum distance from a point to any segment in a polyline."""
    if not polyline:
        return float("inf")
    if len(polyline) == 1:
        return haversine_distance_meters(p_lat, p_lng, polyline[0][0], polyline[0][1])

    min_dist = float("inf")
    for i in range(len(polyline) - 1):
        a = polyline[i]
        b = polyline[i + 1]
        dist = distance_point_to_segment_meters(p_lat, p_lng, a[0], a[1], b[0], b[1])
        if dist < min_dist:
            min_dist = dist
    return min_dist

def calculate_data_freshness_multiplier(created_at_iso: Optional[str]) -> Tuple[float, bool]:
    """
    Returns (freshness_multiplier, is_stale).
    Stale data discounts penalty slightly, but never down to zero (never assume road is safe).
    """
    if not created_at_iso:
        return 0.60, True

    try:
        dt = datetime.fromisoformat(created_at_iso.replace("Z", "+00:00"))
        age_hours = (datetime.now(timezone.utc) - dt).total_seconds() / 3600.0
        if age_hours <= 2.0:
            return 1.0, False
        elif age_hours <= 6.0:
            return 0.80, False
        else:
            return 0.60, True
    except Exception:
        return 0.60, True

def evaluate_route_risk(
    path_coordinates: List[List[float]],
    active_incidents: List[Dict[str, Any]],
    road_closures: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Evaluates flood and blockage risk for a navigation trajectory against active incidents.
    Returns:
      - riskLevel: 'low' | 'moderate' | 'high' | 'impassable'
      - riskScore: numeric penalty (0 to 100+)
      - intersectingHazards: list of hazard impacts with distances and descriptions
      - safetyCaveat: mandatory caution wording
      - isAlternativeRecommended: bool
      - affectedRoadSegments: list of descriptions of impacted corridors
      - hasStaleDataWarning: bool
    """
    if not path_coordinates or len(path_coordinates) < 2:
        return {
            "riskLevel": "low",
            "riskScore": 0.0,
            "intersectingHazards": [],
            "safetyCaveat": "Lower-risk route based on available information. Trajectory has insufficient coordinates for detailed hazard analysis.",
            "isAlternativeRecommended": True,
            "affectedRoadSegments": [],
            "hasStaleDataWarning": False
        }

    road_closures = road_closures or []
    intersecting_hazards = []
    affected_segments = []
    total_penalty = 0.0
    has_critical = False
    has_confirmed_closure = False
    has_stale_data = False

    # 1. Check explicit road closures
    for closure in road_closures:
        c_lat = closure.get("lat")
        c_lng = closure.get("lng")
        if c_lat is not None and c_lng is not None:
            dist = min_distance_point_to_polyline_meters(float(c_lat), float(c_lng), path_coordinates)
            closure_radius = float(closure.get("radiusMeters", 150.0))
            if dist <= closure_radius:
                has_confirmed_closure = True
                total_penalty += 100.0
                road_name = closure.get("roadName", "Corridor Segment")
                affected_segments.append(f"Road Closure: {road_name} (within {round(dist)}m)")
                intersecting_hazards.append({
                    "incidentId": closure.get("closureId", "closure"),
                    "title": f"CONFIRMED ROAD CLOSURE: {road_name}",
                    "severity": "critical",
                    "distanceFromRouteMeters": round(dist, 1),
                    "riskImpactDescription": f"Route directly intersects confirmed impassable road closure at {road_name}."
                })

    # 2. Check active flood incidents
    for inc in active_incidents:
        loc = inc.get("location") or {}
        lat = loc.get("lat")
        lng = loc.get("lng")
        if lat is None or lng is None:
            continue

        lat = float(lat)
        lng = float(lng)
        dist = min_distance_point_to_polyline_meters(lat, lng, path_coordinates)

        severity = str(inc.get("severity", "medium")).lower()
        config = SEVERITY_CONFIG.get(severity, SEVERITY_CONFIG["medium"])
        buffer_radius = config["buffer_meters"]

        # Only evaluate incidents within the relevant buffer zone
        if dist <= buffer_radius:
            verification = str(inc.get("verificationStatus", "unverified")).lower()
            conf_weight = VERIFICATION_CONFIDENCE.get(verification, 0.40)
            freshness_weight, is_stale = calculate_data_freshness_multiplier(inc.get("createdAt"))
            if is_stale:
                has_stale_data = True

            # Distance proximity factor: closer to route = higher impact (1.0 at 0m down to 0.3 at buffer edge)
            proximity_factor = max(0.3, 1.0 - (dist / buffer_radius) * 0.7)
            incident_penalty = config["base_penalty"] * conf_weight * freshness_weight * proximity_factor
            total_penalty += incident_penalty

            title = inc.get("title", "Active Flood Hazard")
            loc_label = loc.get("address") or loc.get("label") or "Reported Location"
            water_depth = inc.get("waterDepthInches")

            depth_desc = f", reported water depth: {water_depth} in" if water_depth else ""
            impact_desc = (
                f"Passes within {round(dist)}m of {severity.upper()} flood hazard at {loc_label} "
                f"({verification.replace('_', ' ').capitalize()}{depth_desc})."
            )

            if severity == "critical" and dist <= 120.0:
                has_critical = True

            # Check if incident is effectively a road blockage
            cat = str(inc.get("category", "")).lower()
            if cat in ("subway_submerged", "traffic_disruption") and dist <= 80.0:
                has_confirmed_closure = True
                total_penalty += 40.0

            affected_segments.append(f"{loc_label} ({severity.capitalize()}, {round(dist)}m away)")
            intersecting_hazards.append({
                "incidentId": inc.get("incidentId") or inc.get("id"),
                "title": title,
                "severity": severity,
                "distanceFromRouteMeters": round(dist, 1),
                "riskImpactDescription": impact_desc,
                "isStale": is_stale
            })

    # 3. Determine Risk Classification
    # Priority: Confirmed Closure / Critical Submersion -> Impassable / High
    if has_confirmed_closure or (has_critical and total_penalty >= 45.0):
        risk_level = "impassable"
        is_alternative_recommended = False
        safety_caveat = (
            f"WARNING: High hazard corridor. Intersects {len(intersecting_hazards)} confirmed or severe flood zones. "
            "High risk of vehicle submersion, impassable underpasses, or total gridlock. Detour strongly advised."
        )
    elif total_penalty >= 20.0 or len(intersecting_hazards) > 0:
        risk_level = "moderate"
        is_alternative_recommended = False
        safety_caveat = (
            f"CAUTION: Moderate hazard corridor. Intersects {len(intersecting_hazards)} nearby flood zones or waterlogging reports. "
            "Passage may be subject to crawling traffic or peripheral standing water."
        )
    else:
        risk_level = "low"
        is_alternative_recommended = True
        stale_note = " (Note: some municipal reports are over 6 hours old; maintain vigilance)." if has_stale_data else ""
        safety_caveat = (
            f"Lower-risk route based on available information. Bypasses all known critical inundation and submerged subway corridors{stale_note}. "
            "Urban flash flooding can evolve rapidly; never enter flowing water."
        )

    return {
        "riskLevel": risk_level,
        "riskScore": round(total_penalty, 1),
        "intersectingHazards": intersecting_hazards,
        "safetyCaveat": safety_caveat,
        "isAlternativeRecommended": is_alternative_recommended,
        "affectedRoadSegments": affected_segments,
        "hasStaleDataWarning": has_stale_data
    }
