import { Incident } from '../../types/incident';
import { SafeRouteOption, RouteHazardImpact, RoadClosureImpact } from '../../types/route';
import { EmergencyFacility } from '../../types/alert';
import { MOCK_EMERGENCY_FACILITIES } from '../mock/mockFacilities';

export function haversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const r = 6371000; // Earth radius in meters
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return r * c;
}

export function distancePointToSegmentMeters(
  pLat: number,
  pLng: number,
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): number {
  if (aLat === bLat && aLng === bLng) {
    return haversineDistanceMeters(pLat, pLng, aLat, aLng);
  }

  const midLatRad = ((aLat + bLat) / 2) * (Math.PI / 180);
  const cosLat = Math.cos(midLatRad);
  const mPerDegLat = 111132.954;
  const mPerDegLng = 111412.84 * cosLat;

  const ax = aLng * mPerDegLng;
  const ay = aLat * mPerDegLat;
  const bx = bLng * mPerDegLng;
  const by = bLat * mPerDegLat;
  const px = pLng * mPerDegLng;
  const py = pLat * mPerDegLat;

  const dx = bx - ax;
  const dy = by - ay;
  const segLenSq = dx * dx + dy * dy;

  if (segLenSq === 0) {
    return haversineDistanceMeters(pLat, pLng, aLat, aLng);
  }

  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / segLenSq));
  const closestX = ax + t * dx;
  const closestY = ay + t * dy;

  return Math.sqrt((px - closestX) ** 2 + (py - closestY) ** 2);
}

export function minDistancePointToPolylineMeters(
  lat: number,
  lng: number,
  polyline: [number, number][]
): number {
  if (!polyline || polyline.length === 0) return Infinity;
  if (polyline.length === 1) {
    return haversineDistanceMeters(lat, lng, polyline[0][0], polyline[0][1]);
  }

  let minDist = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const a = polyline[i];
    const b = polyline[i + 1];
    const dist = distancePointToSegmentMeters(lat, lng, a[0], a[1], b[0], b[1]);
    if (dist < minDist) {
      minDist = dist;
    }
  }
  return minDist;
}

export function evaluateRouteRiskClient(
  route: Omit<SafeRouteOption, 'intersectingHazards' | 'riskScore' | 'affectedRoadSegments' | 'estimatedRiskLevel' | 'safetyCaveat' | 'isAlternativeRecommended' | 'roadClosureImpacts' | 'nearbyFacilities'>,
  activeIncidents: Incident[],
  roadClosures?: { closureId: string; roadName: string; lat: number; lng: number; radiusMeters?: number }[],
  facilities: EmergencyFacility[] = MOCK_EMERGENCY_FACILITIES
): SafeRouteOption {
  const intersectingHazards: RouteHazardImpact[] = [];
  const roadClosureImpacts: RoadClosureImpact[] = [];
  const affectedRoadSegments: string[] = [];
  let totalPenalty = 0;
  let hasCritical = false;
  let hasConfirmedClosure = false;
  let hasStaleDataWarning = false;

  const polyline = route.pathCoordinates;

  // 1. Check Road Closures
  if (roadClosures) {
    for (const closure of roadClosures) {
      const dist = minDistancePointToPolylineMeters(closure.lat, closure.lng, polyline);
      const rad = closure.radiusMeters || 150;
      if (dist <= rad) {
        hasConfirmedClosure = true;
        totalPenalty += 100;
        roadClosureImpacts.push({
          closureId: closure.closureId,
          roadName: closure.roadName,
          distanceFromRouteMeters: Math.round(dist),
          reason: 'Barricaded by municipal disaster authorities due to hazard'
        });
        affectedRoadSegments.push(`ROAD CLOSED: ${closure.roadName} (${Math.round(dist)}m away)`);
      }
    }
  }

  // 2. Check Flood Incidents
  const bufferConfig: Record<string, { bufferMeters: number; penalty: number }> = {
    critical: { bufferMeters: 300, penalty: 50 },
    high: { bufferMeters: 200, penalty: 30 },
    medium: { bufferMeters: 120, penalty: 15 },
    low: { bufferMeters: 60, penalty: 5 }
  };

  const confidenceWeight: Record<string, number> = {
    verified: 1.0,
    community_confirmed: 0.85,
    ai_preliminary: 0.65,
    under_review: 0.5,
    unverified: 0.4
  };

  for (const inc of activeIncidents) {
    if (inc.status === 'resolved') continue;

    const dist = minDistancePointToPolylineMeters(inc.location.lat, inc.location.lng, polyline);
    const sev = inc.severity || 'medium';
    const cfg = bufferConfig[sev] || bufferConfig.medium;

    if (dist <= cfg.bufferMeters) {
      const conf = confidenceWeight[inc.verificationStatus] || 0.4;

      // Staleness check
      const dateStr = inc.createdAt || inc.reportedAt || new Date().toISOString();
      const ageHours = (Date.now() - new Date(dateStr).getTime()) / (3600 * 1000);
      const isStale = ageHours > 6;
      if (isStale) hasStaleDataWarning = true;
      const freshnessMultiplier = isStale ? 0.6 : ageHours > 2 ? 0.8 : 1.0;

      const proximityFactor = Math.max(0.3, 1.0 - (dist / cfg.bufferMeters) * 0.7);
      const penalty = cfg.penalty * conf * freshnessMultiplier * proximityFactor;
      totalPenalty += penalty;

      if (sev === 'critical' && dist <= 120) {
        hasCritical = true;
      }

      if (['subway_submerged', 'traffic_disruption'].includes(inc.category) && dist <= 80) {
        hasConfirmedClosure = true;
        totalPenalty += 40;
      }

      const addressLabel = inc.location.address || inc.title;
      affectedRoadSegments.push(`${addressLabel} (${sev.toUpperCase()}, ${Math.round(dist)}m away)`);

      const depthInfo = inc.waterDepthInches 
        ? ` (Depth: ${inc.waterDepthInches} in)` 
        : inc.waterDepthEstimate 
          ? ` (Est: ${inc.waterDepthEstimate})` 
          : '';

      intersectingHazards.push({
        incidentId: inc.id,
        title: inc.title,
        severity: inc.severity,
        distanceFromRouteMeters: Math.round(dist),
        riskImpactDescription: `Passes within ${Math.round(dist)}m of ${sev.toUpperCase()} flood hazard at ${addressLabel}${depthInfo}.`,
        isStale
      });
    }
  }

  // 3. Find Nearby Emergency Facilities along the route (within 2 km)
  const nearbyFacilities: EmergencyFacility[] = [];
  for (const fac of facilities) {
    const dist = minDistancePointToPolylineMeters(fac.lat, fac.lng, polyline);
    if (dist <= 2000) {
      nearbyFacilities.push({
        ...fac,
        distanceFromRouteMeters: Math.round(dist)
      });
    }
  }
  nearbyFacilities.sort((a, b) => (a.distanceFromRouteMeters || 0) - (b.distanceFromRouteMeters || 0));

  // 4. Classify Risk Level
  let estimatedRiskLevel: 'low' | 'moderate' | 'high' | 'impassable';
  let isAlternativeRecommended: boolean;
  let safetyCaveat: string;

  if (hasConfirmedClosure || (hasCritical && totalPenalty >= 45)) {
    estimatedRiskLevel = 'impassable';
    isAlternativeRecommended = false;
    safetyCaveat = `WARNING: High hazard corridor. Intersects ${intersectingHazards.length} confirmed submerged zones or closed underpasses. High risk of vehicle submersion and gridlock. Strongly avoid this route.`;
  } else if (totalPenalty >= 20 || intersectingHazards.length > 0) {
    estimatedRiskLevel = 'moderate';
    isAlternativeRecommended = false;
    safetyCaveat = `CAUTION: Moderate risk corridor. Intersects ${intersectingHazards.length} nearby flood zones or peripheral waterlogging reports. Passage subject to heavy crawling traffic.`;
  } else {
    estimatedRiskLevel = 'low';
    isAlternativeRecommended = true;
    safetyCaveat = `Lower-risk route based on available information. Bypasses all known critical inundation and submerged subway corridors${hasStaleDataWarning ? ' (Note: some reports are older than 6 hours)' : ''}. Urban flash floods evolve rapidly; never enter flowing water.`;
  }

  return {
    ...route,
    estimatedRiskLevel,
    riskScore: Math.round(totalPenalty * 10) / 10,
    intersectingHazards,
    affectedRoadSegments,
    safetyCaveat,
    isAlternativeRecommended,
    hasStaleDataWarning,
    roadClosureImpacts,
    nearbyFacilities
  };
}
