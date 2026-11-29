import { IncidentSeverity, IncidentCategory } from './incident';

export interface WardIncidentStat {
  ward: string;
  zone: string;
  totalIncidents: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  activeCount: number;
  riskScore: number; // 0 - 100
}

export interface SeverityMetric {
  severity: IncidentSeverity;
  label: string;
  count: number;
  color: string;
  percentage: number;
}

export interface CategoryMetric {
  category: IncidentCategory;
  label: string;
  count: number;
  color: string;
}

export interface HourlyIncidentTrend {
  timeLabel: string;
  hour: number;
  reportedCount: number;
  resolvedCount: number;
  rainfallMm: number;
}

export interface ResponseStats {
  averageResponseTimeMinutes: number;
  resolutionRatePercent: number;
  activeResponseUnits: number;
  totalVerifiedHazards: number;
  alertsDispatchedCount: number;
}
