import { Incident } from './incident';
import { EmergencyFacility } from './alert';

export interface RouteWaypoint {
  lat: number;
  lng: number;
  name?: string;
}

export interface RouteHazardImpact {
  incidentId: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  distanceFromRouteMeters: number;
  riskImpactDescription: string;
  isStale?: boolean;
}

export interface RoadClosureImpact {
  closureId: string;
  roadName: string;
  distanceFromRouteMeters: number;
  reason: string;
}

export interface SafeRouteOption {
  id: string;
  name: string;
  summary: string;
  distanceKm: number;
  durationMinutes: number;
  isAlternativeRecommended: boolean;
  estimatedRiskLevel: 'low' | 'moderate' | 'high' | 'impassable';
  riskScore: number;
  pathCoordinates: [number, number][]; // [lat, lng] array
  intersectingHazards: RouteHazardImpact[];
  affectedRoadSegments: string[];
  safetyCaveat: string;
  hasStaleDataWarning?: boolean;
  roadClosureImpacts?: RoadClosureImpact[];
  nearbyFacilities?: EmergencyFacility[];
}

export interface RouteQuery {
  origin: {
    lat: number;
    lng: number;
    label: string;
  };
  destination: {
    lat: number;
    lng: number;
    label: string;
  };
  transportMode: 'car' | 'two_wheeler' | 'emergency_vehicle' | 'pedestrian';
}
