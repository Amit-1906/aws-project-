export type AlertType = 
  | 'flood_warning'
  | 'severe_flood'
  | 'road_closure'
  | 'nearby_emergency'
  | 'evacuation_advisory'
  | 'shelter_notification';

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface AlertLocation {
  name: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  ward?: string;
}

export interface EmergencyAlert {
  alertId: string;
  type: AlertType;
  title: string;
  description: string;
  severity: AlertSeverity;
  affectedLocation: AlertLocation;
  recommendedAction: string;
  source: string;
  verificationStatus: 'official_verified' | 'corroborated' | 'preliminary';
  publishedBy?: string;
  createdAt: string;
  expiresAt: number; // Unix epoch timestamp
  status: 'active' | 'acknowledged' | 'expired' | 'cancelled';
  isAcknowledged?: boolean;
  distanceFromUserMeters?: number;
}

export interface LocationAlertPreferences {
  enableLocationAlerts: boolean;
  alertRadiusKm: number; // e.g. 3, 5, 10 km
  minSeverity: AlertSeverity;
  enableSoundAlerts: boolean;
  subscribedWards: string[];
}

export type FacilityType = 'shelter' | 'hospital' | 'evacuation_centre';

export interface EmergencyFacility {
  id: string;
  name: string;
  type: FacilityType;
  address: string;
  lat: number;
  lng: number;
  capacity?: number;
  currentOccupancy?: number;
  contactNumber: string;
  isAccessible: boolean;
  distanceFromRouteMeters?: number;
}
