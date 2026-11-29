import { BedrockAIAssessment, Incident, IncidentSeverity, IncidentStatus, VerificationStatus, NewIncidentSubmission } from '../../types/incident';

export interface StorageService {
  uploadIncidentEvidence(file: File): Promise<{
    s3Key: string;
    s3Url: string;
    thumbnailUrl: string;
  }>;
}

export interface BedrockService {
  analyzeHazardImage(
    imageUrl: string,
    description: string,
    userReportedSeverity: IncidentSeverity
  ): Promise<BedrockAIAssessment>;
}

export interface IncidentService {
  getIncidents(): Promise<Incident[]>;
  getIncidentById(id: string): Promise<Incident | null>;
  createIncident(submission: Partial<NewIncidentSubmission> & { imageFile?: File | null }): Promise<Incident>;
  updateIncidentStatus(id: string, status: IncidentStatus, notes?: string, actorName?: string): Promise<Incident>;
  updateVerificationStatus(id: string, verificationStatus: VerificationStatus, notes?: string, actorName?: string): Promise<Incident>;
  verifyIncident(id: string, notes?: string): Promise<Incident>;
}

export interface RouteService {
  evaluateSafeRoutes(
    origin: { lat: number; lng: number; label: string },
    destination: { lat: number; lng: number; label: string },
    mode: 'car' | 'two_wheeler' | 'emergency_vehicle' | 'pedestrian'
  ): Promise<import('../../types/route').SafeRouteOption[]>;
}

export interface WeatherService {
  getWeatherSummary(): Promise<import('../../types/weather').WeatherSummary>;
}

export interface AnalyticsService {
  getOverviewMetrics(): Promise<{
    wardStats: import('../../types/analytics').WardIncidentStat[];
    severityMetrics: import('../../types/analytics').SeverityMetric[];
    categoryMetrics: import('../../types/analytics').CategoryMetric[];
    hourlyTrends: import('../../types/analytics').HourlyIncidentTrend[];
    responseStats: import('../../types/analytics').ResponseStats;
  }>;
}
