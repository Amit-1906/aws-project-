export interface RainfallObservation {
  stationId: string;
  stationName: string;
  ward: string;
  rainLast1HourMm: number;
  rainLast24HoursMm: number;
  recordedAt: string;
  source: string;
  status: 'normal' | 'heavy' | 'very_heavy' | 'extremely_heavy';
  isOfficialSource: boolean;
  disclaimer: string;
}

export interface WeatherSummary {
  city: string;
  currentCondition: string;
  avgRainfall1HrMm: number;
  maxRainfall1HrMm: number;
  highRiskWardsCount: number;
  lastUpdated: string;
  sourceAttribution: string;
  stations: RainfallObservation[];
}
