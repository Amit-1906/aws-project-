import { WeatherSummary } from '../../types/weather';

export const MOCK_WEATHER_DATA: WeatherSummary = {
  city: 'Mumbai Metropolitan Region',
  currentCondition: 'Heavy Continuous Monsoon Downpour with Squally Winds',
  avgRainfall1HrMm: 36.4,
  maxRainfall1HrMm: 58.2,
  highRiskWardsCount: 5,
  lastUpdated: '2026-11-28T21:45:00+05:30',
  sourceAttribution: 'IMD Automated Weather Stations & Municipal Real-time Rain Gauges (Simulated Demonstration Feed)',
  stations: [
    {
      stationId: 'AWS-MUM-01',
      stationName: 'Santacruz Regional Met Centre',
      ward: 'H/East (Santacruz)',
      rainLast1HourMm: 58.2,
      rainLast24HoursMm: 184.6,
      recordedAt: '2026-11-28T21:45:00+05:30',
      source: 'India Meteorological Department (AWS-01)',
      status: 'extremely_heavy',
      isOfficialSource: true,
      disclaimer: 'Demonstration telemetry calibrated against historical monsoon storm profiles.'
    },
    {
      stationId: 'AWS-MUM-02',
      stationName: 'Colaba Coastal Observatory',
      ward: 'A Ward (Colaba)',
      rainLast1HourMm: 28.5,
      rainLast24HoursMm: 112.4,
      recordedAt: '2026-11-28T21:45:00+05:30',
      source: 'India Meteorological Department (AWS-02)',
      status: 'heavy',
      isOfficialSource: true,
      disclaimer: 'Demonstration telemetry calibrated against historical monsoon storm profiles.'
    },
    {
      stationId: 'AWS-MUM-03',
      stationName: 'Kurla Stormwater Sump Station',
      ward: 'L Ward (Kurla)',
      rainLast1HourMm: 46.8,
      rainLast24HoursMm: 168.0,
      recordedAt: '2026-11-28T21:40:00+05:30',
      source: 'MCGM SWD Telemetry Network',
      status: 'very_heavy',
      isOfficialSource: true,
      disclaimer: 'Demonstration telemetry calibrated against historical monsoon storm profiles.'
    },
    {
      stationId: 'AWS-MUM-04',
      stationName: 'Dadar F/South Rain Gauge',
      ward: 'F/South (Parel/Dadar)',
      rainLast1HourMm: 42.0,
      rainLast24HoursMm: 154.2,
      recordedAt: '2026-11-28T21:42:00+05:30',
      source: 'MCGM Ward Control Station',
      status: 'very_heavy',
      isOfficialSource: true,
      disclaimer: 'Demonstration telemetry calibrated against historical monsoon storm profiles.'
    },
    {
      stationId: 'AWS-MUM-05',
      stationName: 'Powai IITB Meteorological Mast',
      ward: 'S Ward (Powai)',
      rainLast1HourMm: 31.4,
      rainLast24HoursMm: 135.8,
      recordedAt: '2026-11-28T21:45:00+05:30',
      source: 'IIT Bombay Environmental Engineering Weather Station',
      status: 'heavy',
      isOfficialSource: true,
      disclaimer: 'Demonstration telemetry calibrated against historical monsoon storm profiles.'
    },
    {
      stationId: 'AWS-MUM-06',
      stationName: 'Andheri West Link Road Station',
      ward: 'K/West (Andheri)',
      rainLast1HourMm: 52.6,
      rainLast24HoursMm: 176.4,
      recordedAt: '2026-11-28T21:44:00+05:30',
      source: 'MCGM Disaster Management Cell AWS',
      status: 'extremely_heavy',
      isOfficialSource: true,
      disclaimer: 'Demonstration telemetry calibrated against historical monsoon storm profiles.'
    }
  ]
};
