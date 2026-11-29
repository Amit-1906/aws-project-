import { EmergencyAlert } from '../../types/alert';

const NOW = Date.now();
const HOUR = 3600 * 1000;

export const MOCK_EMERGENCY_ALERTS: EmergencyAlert[] = [
  {
    alertId: 'alert-mum-01',
    type: 'severe_flood',
    title: 'RED ALERT: Kurla Subway Inundated & Completely Impassable',
    description: 'Submerged under 4.2 feet of standing water following heavy cloudburst catchment drainage overflow. Vehicle transit completely halted.',
    severity: 'critical',
    affectedLocation: {
      name: 'Kurla Station Underpass (LBS Marg connector)',
      lat: 19.0688,
      lng: 72.8797,
      radiusMeters: 450,
      ward: 'L Ward (Kurla)'
    },
    recommendedAction: 'Divert immediately via Eastern Express Highway elevated flyover. Do not attempt vehicular crossing.',
    source: 'MCGM Disaster Operations Command & Mumbai Traffic Police',
    verificationStatus: 'official_verified',
    publishedBy: 'disaster.controller@mcgm.gov.in',
    createdAt: new Date(NOW - 25 * 60 * 1000).toISOString(),
    expiresAt: Math.floor((NOW + 8 * HOUR) / 1000),
    status: 'active',
    isAcknowledged: false
  },
  {
    alertId: 'alert-mum-02',
    type: 'road_closure',
    title: 'ROAD CLOSURE: Milan Subway (Santacruz) Barricaded',
    description: 'Automatic flood barrier gates engaged by municipal engineers. Pumping stations operating at full capacity. Both carriageways closed.',
    severity: 'high',
    affectedLocation: {
      name: 'Milan Subway & S.V. Road Approach',
      lat: 19.0886,
      lng: 72.8427,
      radiusMeters: 300,
      ward: 'H-East Ward (Santacruz)'
    },
    recommendedAction: 'Use Western Express Highway flyover or Gokhale Bridge connector.',
    source: 'Mumbai Traffic Police Disaster Relay',
    verificationStatus: 'official_verified',
    publishedBy: 'traffic.control@mumbaipolice.gov.in',
    createdAt: new Date(NOW - 45 * 60 * 1000).toISOString(),
    expiresAt: Math.floor((NOW + 5 * HOUR) / 1000),
    status: 'active',
    isAcknowledged: false
  },
  {
    alertId: 'alert-mum-03',
    type: 'flood_warning',
    title: 'High Tide Warning: Mithi River Catchment Spill Expected',
    description: 'Astronomical high tide of 4.68 meters forecast at 14:15 IST coinciding with heavy localized rainfall in Powai-Vihar catchment.',
    severity: 'high',
    affectedLocation: {
      name: 'Mithi River Corridor (BKC - Sion - Kurla Belt)',
      lat: 19.0600,
      lng: 72.8680,
      radiusMeters: 1800,
      ward: 'G-North / L Wards'
    },
    recommendedAction: 'Low-lying residential clusters in Kranti Nagar and Bail Bazar advised to move essentials to upper floors.',
    source: 'India Meteorological Department (IMD) & MCGM Hydro Cell',
    verificationStatus: 'official_verified',
    publishedBy: 'imd.regional@imd.gov.in',
    createdAt: new Date(NOW - 90 * 60 * 1000).toISOString(),
    expiresAt: Math.floor((NOW + 6 * HOUR) / 1000),
    status: 'active',
    isAcknowledged: false
  },
  {
    alertId: 'alert-mum-04',
    type: 'shelter_notification',
    title: 'Emergency Relief Shelters Activated in Powai and Dadar',
    description: 'Municipal disaster shelters operational with emergency drinking water, dry rations, first-aid paramedics, and power backup.',
    severity: 'info',
    affectedLocation: {
      name: 'Powai and Dadar Municipal Transit Camps',
      lat: 19.1190,
      lng: 72.9120,
      radiusMeters: 3000,
      ward: 'S Ward & F-South Ward'
    },
    recommendedAction: 'Citizens displaced by local waterlogging may check into designated relief shelters without fee.',
    source: 'MCGM Relief & Rehabilitation Directorate',
    verificationStatus: 'official_verified',
    publishedBy: 'relief.commissioner@mcgm.gov.in',
    createdAt: new Date(NOW - 3 * HOUR).toISOString(),
    expiresAt: Math.floor((NOW + 24 * HOUR) / 1000),
    status: 'active',
    isAcknowledged: false
  },
  {
    alertId: 'alert-mum-05',
    type: 'evacuation_advisory',
    title: 'EVACUATION ADVISORY: Low-lying Slopes of Kranti Nagar',
    description: 'National Disaster Response Force (NDRF) Team 4 deployed along Mithi River bank for precautionary evacuations.',
    severity: 'critical',
    affectedLocation: {
      name: 'Kranti Nagar Riverbank Settlements, Kurla',
      lat: 19.0720,
      lng: 72.8830,
      radiusMeters: 600,
      ward: 'L Ward'
    },
    recommendedAction: 'Cooperate with ward officers and NDRF personnel. Muster at Kurla West Municipal Evacuation Center.',
    source: 'NDRF Mumbai Task Force & Disaster Operations',
    verificationStatus: 'official_verified',
    publishedBy: 'ndrf.mumbai@gov.in',
    createdAt: new Date(NOW - 40 * 60 * 1000).toISOString(),
    expiresAt: Math.floor((NOW + 4 * HOUR) / 1000),
    status: 'active',
    isAcknowledged: false
  }
];
