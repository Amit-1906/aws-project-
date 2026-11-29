import { 
  WardIncidentStat, 
  SeverityMetric, 
  CategoryMetric, 
  HourlyIncidentTrend, 
  ResponseStats 
} from '../../types/analytics';

export const MOCK_WARD_STATS: WardIncidentStat[] = [
  { ward: 'L Ward (Kurla)', zone: 'Zone 5', totalIncidents: 14, critical: 4, high: 5, medium: 3, low: 2, activeCount: 9, riskScore: 92 },
  { ward: 'K/West (Andheri)', zone: 'Zone 4', totalIncidents: 12, critical: 3, high: 4, medium: 3, low: 2, activeCount: 8, riskScore: 88 },
  { ward: 'F/South (Parel/Dadar)', zone: 'Zone 2', totalIncidents: 10, critical: 2, high: 4, medium: 3, low: 1, activeCount: 7, riskScore: 84 },
  { ward: 'H/East (Santacruz)', zone: 'Zone 3', totalIncidents: 8, critical: 2, high: 3, medium: 2, low: 1, activeCount: 5, riskScore: 78 },
  { ward: 'S Ward (Bhandup/Powai)', zone: 'Zone 6', totalIncidents: 7, critical: 1, high: 2, medium: 3, low: 1, activeCount: 4, riskScore: 65 },
  { ward: 'F/North (Sion/Matunga)', zone: 'Zone 2', totalIncidents: 9, critical: 2, high: 3, medium: 3, low: 1, activeCount: 6, riskScore: 81 },
  { ward: 'M/West (Chembur)', zone: 'Zone 5', totalIncidents: 6, critical: 1, high: 2, medium: 2, low: 1, activeCount: 3, riskScore: 59 },
  { ward: 'G/South (Worli)', zone: 'Zone 2', totalIncidents: 5, critical: 0, high: 2, medium: 2, low: 1, activeCount: 3, riskScore: 52 },
];

export const MOCK_SEVERITY_METRICS: SeverityMetric[] = [
  { severity: 'critical', label: 'Critical Severity', count: 15, color: '#EF4444', percentage: 21 },
  { severity: 'high', label: 'High Severity', count: 25, color: '#F97316', percentage: 35 },
  { severity: 'medium', label: 'Medium Severity', count: 21, color: '#F59E0B', percentage: 30 },
  { severity: 'low', label: 'Low Severity', count: 10, color: '#06B6D4', percentage: 14 },
];

export const MOCK_CATEGORY_METRICS: CategoryMetric[] = [
  { category: 'waterlogging', label: 'Street Waterlogging', count: 28, color: '#0284C7' },
  { category: 'subway_submerged', label: 'Submerged Subways', count: 16, color: '#EF4444' },
  { category: 'drainage_overflow', label: 'Drainage Overflows', count: 12, color: '#F97316' },
  { category: 'traffic_disruption', label: 'Traffic Gridlock / Grid Disruption', count: 8, color: '#8B5CF6' },
  { category: 'tree_fallen', label: 'Fallen Trees & Roadblocks', count: 4, color: '#10B981' },
  { category: 'culvert_blocked', label: 'Blocked Culverts', count: 3, color: '#64748B' },
];

export const MOCK_HOURLY_TRENDS: HourlyIncidentTrend[] = [
  { timeLabel: '16:00', hour: 16, reportedCount: 3, resolvedCount: 1, rainfallMm: 12.0 },
  { timeLabel: '17:00', hour: 17, reportedCount: 5, resolvedCount: 2, rainfallMm: 18.5 },
  { timeLabel: '18:00', hour: 18, reportedCount: 9, resolvedCount: 3, rainfallMm: 29.2 },
  { timeLabel: '19:00', hour: 19, reportedCount: 16, resolvedCount: 4, rainfallMm: 44.0 },
  { timeLabel: '20:00', hour: 20, reportedCount: 22, resolvedCount: 5, rainfallMm: 58.2 },
  { timeLabel: '21:00', hour: 21, reportedCount: 18, resolvedCount: 8, rainfallMm: 41.5 },
  { timeLabel: '22:00', hour: 22, reportedCount: 12, resolvedCount: 6, rainfallMm: 34.0 },
];

export const MOCK_RESPONSE_STATS: ResponseStats = {
  averageResponseTimeMinutes: 18.5,
  resolutionRatePercent: 71.4,
  activeResponseUnits: 34,
  totalVerifiedHazards: 56,
  alertsDispatchedCount: 14200
};
