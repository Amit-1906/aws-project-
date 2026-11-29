import { SafeRouteOption } from '../../types/route';
import { MOCK_EMERGENCY_FACILITIES } from './mockFacilities';

export const MOCK_ROUTE_OPTIONS: SafeRouteOption[] = [
  {
    id: 'route-danger-1',
    name: 'Primary Route via Kurla & LBS Marg (Direct Arterial)',
    summary: 'Direct arterial route via LBS Marg and Kurla Station Junction.',
    distanceKm: 14.2,
    durationMinutes: 62,
    isAlternativeRecommended: false,
    estimatedRiskLevel: 'impassable',
    riskScore: 84.5,
    safetyCaveat: 'WARNING: High hazard corridor. Intersects confirmed critical flood zones at Kurla Subway and LBS Marg. Severe risk of vehicle submersion, impassable underpasses, and total gridlock.',
    pathCoordinates: [
      [19.1256, 72.9158], // Powai IITB
      [19.1120, 72.9050],
      [19.0950, 72.8900],
      [19.0800, 72.8830],
      [19.0688, 72.8797], // Kurla Subway (Critical hazard intersection)
      [19.0550, 72.8680],
      [19.0378, 72.8606], // Sion Circle (High hazard intersection)
      [19.0182, 72.8436]  // Dadar / Hindmata area
    ],
    intersectingHazards: [
      {
        incidentId: 'inc-001',
        title: 'Severe Waterlogging at Kurla Subway',
        severity: 'critical',
        distanceFromRouteMeters: 15,
        riskImpactDescription: 'Route passes directly through submerged underpass (4ft water depth reported).'
      },
      {
        incidentId: 'inc-004',
        title: 'Water Stagnation at Sion Circle',
        severity: 'high',
        distanceFromRouteMeters: 45,
        riskImpactDescription: 'Route intersects Sion Circle low-lying stagnation zone (2ft water depth).'
      }
    ],
    affectedRoadSegments: [
      'Kurla West Station Underpass (CRITICAL, 15m away)',
      'Sion Circle Low-lying Basin (HIGH, 45m away)'
    ],
    roadClosureImpacts: [
      {
        closureId: 'close-kurla-subway',
        roadName: 'Kurla Station Underpass',
        distanceFromRouteMeters: 15,
        reason: 'Barricaded by Mumbai Traffic Police due to 4ft standing water'
      }
    ],
    nearbyFacilities: [
      MOCK_EMERGENCY_FACILITIES[1], // Sion Hospital
      MOCK_EMERGENCY_FACILITIES[5]  // Kurla Evacuation Centre
    ]
  },
  {
    id: 'route-safe-2',
    name: 'DRISHTI Recommended Safe Route (Eastern Express Highway Elevated Bypass)',
    summary: 'Elevated highway bypass using JVLR east ramp to Eastern Express Highway (EEH) elevated flyover sections.',
    distanceKm: 17.8,
    durationMinutes: 38,
    isAlternativeRecommended: true,
    estimatedRiskLevel: 'low',
    riskScore: 4.2,
    safetyCaveat: 'Lower-risk route based on available information. 3.6 km longer, but bypasses all low-lying railway underpasses and known Mithi river catchment overflow corridors. Road safety is estimated from available citizen and municipal reports.',
    pathCoordinates: [
      [19.1256, 72.9158], // Powai IITB
      [19.1280, 72.9300], // JVLR towards EEH
      [19.1150, 72.9370], // EEH Flyover Vikhroli
      [19.0880, 72.9250], // EEH Ghatkopar Elevated Corridor
      [19.0620, 72.9050], // Chembur bypass
      [19.0430, 72.8880], // Chunabhatti-BKC connector interchange
      [19.0290, 72.8650], // Wadala Elevated Link
      [19.0182, 72.8436]  // Dadar arrival via elevated connector
    ],
    intersectingHazards: [],
    affectedRoadSegments: [],
    nearbyFacilities: [
      MOCK_EMERGENCY_FACILITIES[3], // Powai Relief Shelter
      MOCK_EMERGENCY_FACILITIES[4]  // Dadar East Relief Shelter
    ]
  },
  {
    id: 'route-moderate-3',
    name: 'Western Arterial Route via S.V. Road & Gokhale Bridge',
    summary: 'Western corridor crossing through Andheri Gokhale Bridge then south on Western Express Highway.',
    distanceKm: 18.5,
    durationMinutes: 52,
    isAlternativeRecommended: false,
    estimatedRiskLevel: 'moderate',
    riskScore: 28.0,
    safetyCaveat: 'CAUTION: Moderate hazard corridor. Passes near Santacruz Milan Subway buffer zone (within 280m). Heavy crawling traffic reported on Western Express Highway southbound.',
    pathCoordinates: [
      [19.1256, 72.9158], // Powai IITB
      [19.1200, 72.8750], // Andheri-Kurla Rd
      [19.1180, 72.8520], // Gokhale Bridge (Bypassing Andheri Subway)
      [19.0980, 72.8530], // Vile Parle WEH
      [19.0886, 72.8427], // Milan subway nearby
      [19.0600, 72.8420], // Bandra
      [19.0182, 72.8436]  // Dadar
    ],
    intersectingHazards: [
      {
        incidentId: 'inc-006',
        title: 'Waterlogging at Milan Subway Approach',
        severity: 'high',
        distanceFromRouteMeters: 190,
        riskImpactDescription: 'Route passes within 200m of Milan subway overflow zone.'
      }
    ],
    affectedRoadSegments: [
      'Milan Subway Santacruz Buffer Zone (HIGH, 190m away)'
    ],
    nearbyFacilities: [
      MOCK_EMERGENCY_FACILITIES[2] // Lilavati Hospital
    ]
  }
];
