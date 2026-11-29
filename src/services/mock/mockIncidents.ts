import { Incident } from '../../types/incident';

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'INC-MUM-2026-081',
    title: 'Severe Waterlogging at Kurla Railway Station Subway',
    category: 'subway_submerged',
    severity: 'critical',
    status: 'active',
    description: 'Pedestrian and vehicular underpass completely submerged under approximately 3.5 to 4.2 feet of standing water. Mithi river overflow backflow reported. Traffic diverted to CST Road.',
    location: {
      lat: 19.0688,
      lng: 72.8797,
      address: 'Kurla West Station Road underpass, near Platform 1 exit',
      landmark: 'Kurla Railway Station West',
      ward: 'L Ward (Kurla)',
      zone: 'Zone 5',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T20:15:00+05:30',
    updatedAt: '2026-11-28T21:40:00+05:30',
    verificationStatus: 'verified',
    confidenceScore: 94,
    supportingReportsCount: 28,
    isDemonstrationData: true,
    affectedRadiusMeters: 450,
    waterDepthEstimate: '110 - 130 cm (~4 feet)',
    reportedBy: 'MCGM Emergency Field Unit #7',
    aiAssessment: {
      waterDepthCmEstimated: 120,
      submersionRiskPercent: 96,
      confidenceScore: 94,
      confidenceRationale: 'Cross-correlated 28 citizen geotagged photos, stationary bus tire submersion reference points, and automated stormwater sensor readings at L-Ward culvert #4.',
      detectedFeatures: [
        'Standing turbid water above vehicle hub levels',
        'Submerged road divider markings',
        'Stalled transport vehicles',
        'High turbidity stormwater'
      ],
      disclaimer: 'Calculated via computer vision on uploaded citizen and municipal imagery against street infrastructure markers. Not a hydrologic sensor measurement.'
    },
    history: [
      {
        id: 'hist-1',
        timestamp: '2026-11-28T20:15:00+05:30',
        action: 'Incident Created via Citizen Mobile Upload',
        actor: 'Citizen Reporter (A. Sharma)',
        notes: 'Initial photo flagged water above car bumper level.'
      },
      {
        id: 'hist-2',
        timestamp: '2026-11-28T20:22:00+05:30',
        action: 'Bedrock Multi-modal Vision Pipeline Executed',
        actor: 'DRISHTI AI Engine (Bedrock Claude 3.5 Sonnet)',
        notes: 'Estimated 94% hazard confidence, marked as Critical priority.'
      },
      {
        id: 'hist-3',
        timestamp: '2026-11-28T20:45:00+05:30',
        action: 'Field Inspection & Verification',
        actor: 'Disaster Cell Warden J. Patel',
        notes: 'Subway barricaded. De-watering high-capacity 500 GPM pump requested from Zone 5 Depot.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-082',
    title: 'Hindmata Flyover Junction Stormwater Inundation',
    category: 'waterlogging',
    severity: 'critical',
    status: 'active',
    description: 'Dr. Ambedkar Road at Hindmata cinema junction inundated with 2.5 feet of accumulated rain water. Southbound lanes moving at snail crawl. Low-chassis vehicles breaking down.',
    location: {
      lat: 19.0182,
      lng: 72.8436,
      address: 'Dr. Babasaheb Ambedkar Road, Hindmata Flyover base, Dadar East',
      landmark: 'Opposite Hindmata Cloth Market',
      ward: 'F/South Ward (Parel)',
      zone: 'Zone 2',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T20:40:00+05:30',
    updatedAt: '2026-11-28T21:30:00+05:30',
    verificationStatus: 'verified',
    confidenceScore: 91,
    supportingReportsCount: 19,
    isDemonstrationData: true,
    affectedRadiusMeters: 380,
    waterDepthEstimate: '75 - 90 cm (~2.8 feet)',
    reportedBy: 'Mumbai Traffic Police Control Room',
    aiAssessment: {
      waterDepthCmEstimated: 80,
      submersionRiskPercent: 88,
      confidenceScore: 91,
      confidenceRationale: 'Wheel rim submersion analysis on 12 independent traffic camera and citizen snapshots. Corroborated with IMD Dadar automatic rain gauge (42mm/hr).',
      detectedFeatures: [
        'Severe road flooding spanning across 4 lanes',
        'Stagnant brown water current',
        'Pedestrians wading waist deep',
        'Traffic bottleneck'
      ],
      disclaimer: 'AI estimated confidence level based on multi-source imagery. Road surface conditions remain dynamic.'
    },
    history: [
      {
        id: 'hist-4',
        timestamp: '2026-11-28T20:40:00+05:30',
        action: 'Incident Created via Traffic Sensor Feed',
        actor: 'Traffic Control Automated Integration',
        notes: 'Sudden deceleration detected across Dadar East corridor.'
      },
      {
        id: 'hist-5',
        timestamp: '2026-11-28T21:05:00+05:30',
        action: 'Community Cluster Confirmation',
        actor: 'DRISHTI Community Aggregator',
        notes: '19 corroborating citizen reports clustered within 250m radius in 20 minutes.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-083',
    title: 'Andheri Subway Flash Waterlogging',
    category: 'subway_submerged',
    severity: 'critical',
    status: 'active',
    description: 'Subway water levels reached 3.8 feet following torrential localized cloud burst. Closed for all vehicular and pedestrian traffic by Mumbai Traffic Police.',
    location: {
      lat: 19.1197,
      lng: 72.8464,
      address: 'Andheri Subway connecting S.V. Road and Western Express Highway',
      landmark: 'Near Andheri Railway Station West',
      ward: 'K/West Ward (Andheri)',
      zone: 'Zone 4',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1545641203-7d072a14e3b2?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1545641203-7d072a14e3b2?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T19:50:00+05:30',
    updatedAt: '2026-11-28T21:55:00+05:30',
    verificationStatus: 'verified',
    confidenceScore: 97,
    supportingReportsCount: 42,
    isDemonstrationData: true,
    affectedRadiusMeters: 500,
    waterDepthEstimate: '115 cm (~3.8 feet)',
    reportedBy: 'Ward K/W Disaster Response Unit',
    aiAssessment: {
      waterDepthCmEstimated: 115,
      submersionRiskPercent: 98,
      confidenceScore: 97,
      confidenceRationale: 'Subway depth gauge markers in surveillance cameras partially occluded by water level. Highest confidence multi-point visual verification.',
      detectedFeatures: [
        'Complete submersion of carriageway',
        'Official barrier barricades erected',
        'Water intake pump operating at capacity'
      ],
      disclaimer: 'Estimated metrics derived from visual and optical sensors. Physical closure confirmed by Traffic Police.'
    },
    history: [
      {
        id: 'hist-6',
        timestamp: '2026-11-28T19:50:00+05:30',
        action: 'Early Alert Triggered',
        actor: 'Andheri Sensor #02',
        notes: 'Water level crossed safety mark 45cm.'
      },
      {
        id: 'hist-7',
        timestamp: '2026-11-28T20:10:00+05:30',
        action: 'Full Closure Dispatched',
        actor: 'Traffic Police Inspector V. Rane',
        notes: 'Both East and West ramps barricaded. Commuters redirected to Gokhale Bridge.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-084',
    title: 'Sion Circle & Gandhi Market Water Stagnation',
    category: 'waterlogging',
    severity: 'high',
    status: 'active',
    description: 'Continuous heavy rainfall causing 1.5 - 2 feet water accumulation near King\'s Circle railway bridge and Gandhi Market. Buses operating on low gear, two-wheelers advised to take alternate routes.',
    location: {
      lat: 19.0378,
      lng: 72.8606,
      address: 'LBS Marg connecting Sion Circle and Matunga East',
      landmark: 'Gandhi Market, King\'s Circle',
      ward: 'F/North Ward (Matunga)',
      zone: 'Zone 2',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1508873696983-2df5703bc20d?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1508873696983-2df5703bc20d?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T21:10:00+05:30',
    updatedAt: '2026-11-28T21:50:00+05:30',
    verificationStatus: 'community_confirmed',
    confidenceScore: 86,
    supportingReportsCount: 14,
    isDemonstrationData: true,
    affectedRadiusMeters: 300,
    waterDepthEstimate: '50 - 65 cm (~2 feet)',
    reportedBy: 'BEST Bus Driver Dispatch Relay',
    aiAssessment: {
      waterDepthCmEstimated: 58,
      submersionRiskPercent: 74,
      confidenceScore: 86,
      confidenceRationale: 'Curbside landmark height benchmark analysis across 7 verified uploads. High alignment with rainfall rate of 38mm/hr in F/North ward.',
      detectedFeatures: [
        'Water above sidewalk kerb level',
        'Slow moving commercial traffic',
        'Two-wheeler engine stalls'
      ],
      disclaimer: 'Safety risk estimated from citizen crowd uploads. Road may be hazardous for low-clearance vehicles.'
    },
    history: [
      {
        id: 'hist-8',
        timestamp: '2026-11-28T21:10:00+05:30',
        action: 'Incident Created',
        actor: 'BEST Route Supervisor',
        notes: 'BEST buses diverted via Eastern Express Highway.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-085',
    title: 'JVLR Powai Lake Overflow Runoff near IIT Bombay Main Gate',
    category: 'drainage_overflow',
    severity: 'medium',
    status: 'in_progress',
    description: 'Excess stormwater drainage runoff overflowing across Jogeshwari-Vikhroli Link Road (JVLR) outside IIT Bombay main gate. Water depth approx 30cm on leftmost lane, traffic moving slowly.',
    location: {
      lat: 19.1256,
      lng: 72.9158,
      address: 'JVLR opposite IIT Bombay Main Gate, Powai',
      landmark: 'IIT Bombay Main Gate & Powai Lake Promenade',
      ward: 'S Ward (Bhandup/Powai)',
      zone: 'Zone 6',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1520690214124-2405c5217036?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1520690214124-2405c5217036?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T21:25:00+05:30',
    updatedAt: '2026-11-28T22:00:00+05:30',
    verificationStatus: 'verified',
    confidenceScore: 82,
    supportingReportsCount: 8,
    isDemonstrationData: true,
    affectedRadiusMeters: 220,
    waterDepthEstimate: '25 - 35 cm (~1 foot)',
    reportedBy: 'IIT Bombay Campus Security & Students Disaster Cell',
    aiAssessment: {
      waterDepthCmEstimated: 30,
      submersionRiskPercent: 48,
      confidenceScore: 82,
      confidenceRationale: 'Visual road edge detection indicates surface water sheet flow. Catch pit clearing crew already on-site.',
      detectedFeatures: [
        'Surface water sheet flow across left carriageway',
        'Visible road median',
        'High vehicular clearance maintaining safe transit'
      ],
      disclaimer: 'Preliminary assessment from security camera and mobile photo uploads.'
    },
    history: [
      {
        id: 'hist-9',
        timestamp: '2026-11-28T21:25:00+05:30',
        action: 'Incident Created',
        actor: 'IITB Security Control',
        notes: 'Reported water logging on main gate access ramp.'
      },
      {
        id: 'hist-10',
        timestamp: '2026-11-28T21:45:00+05:30',
        action: 'Municipal Drainage Squad Dispatched',
        actor: 'S-Ward Municipal Control',
        notes: 'Cleaning silt and fallen foliage from roadside catch pits.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-086',
    title: 'Milan Subway Water Accumulation (Santacruz)',
    category: 'subway_submerged',
    severity: 'high',
    status: 'active',
    description: 'Subway water levels reached 2.2 feet despite operating dewatering pumps. Light motor vehicles (LMVs) and autorickshaws prohibited from entering.',
    location: {
      lat: 19.0886,
      lng: 72.8427,
      address: 'Milan Subway, Santacruz West to East connector',
      landmark: 'Near Milan Mall / Western Railway tracks',
      ward: 'H/East Ward (Santacruz)',
      zone: 'Zone 3',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T20:30:00+05:30',
    updatedAt: '2026-11-28T21:40:00+05:30',
    verificationStatus: 'verified',
    confidenceScore: 89,
    supportingReportsCount: 16,
    isDemonstrationData: true,
    affectedRadiusMeters: 280,
    waterDepthEstimate: '65 - 75 cm (~2.3 feet)',
    reportedBy: 'H/East Ward Control Room',
    aiAssessment: {
      waterDepthCmEstimated: 70,
      submersionRiskPercent: 82,
      confidenceScore: 89,
      confidenceRationale: 'Pavement markers and subway wall water level calibration lines visible in multiple incident captures.',
      detectedFeatures: [
        'Waterlogged subway dip',
        'Flashing hazard signage active',
        'Police barrier placed at entrance'
      ],
      disclaimer: 'Estimation based on optical reference markers. Subway closed for safety.'
    },
    history: [
      {
        id: 'hist-11',
        timestamp: '2026-11-28T20:30:00+05:30',
        action: 'Water Level Alert Threshold Crossed',
        actor: 'Municipal Flood Sensor Node 12',
        notes: 'Water depth crossed 50cm mark.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-087',
    title: 'Fallen Banyan Tree Blocking S.V. Road near Bandra Station',
    category: 'tree_fallen',
    severity: 'medium',
    status: 'in_progress',
    description: 'Heavy rain accompanied by 45 km/h gusts caused large branches of heritage banyan tree to fall across both north and south lanes. Fire brigade chainsaw team in action.',
    location: {
      lat: 19.0544,
      lng: 72.8402,
      address: 'Swami Vivekanand Road near Bandra Talao',
      landmark: 'Bandra Talao & Bandra Post Office',
      ward: 'H/West Ward (Bandra)',
      zone: 'Zone 3',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T21:00:00+05:30',
    updatedAt: '2026-11-28T21:55:00+05:30',
    verificationStatus: 'verified',
    confidenceScore: 92,
    supportingReportsCount: 11,
    isDemonstrationData: true,
    affectedRadiusMeters: 180,
    waterDepthEstimate: '10 - 15 cm (Minor pooling)',
    reportedBy: 'Mumbai Fire Brigade Control Room',
    aiAssessment: {
      waterDepthCmEstimated: 12,
      submersionRiskPercent: 25,
      confidenceScore: 92,
      confidenceRationale: 'High confidence structural obstruction identification. Tree branches spanning 14 meters width across roadway.',
      detectedFeatures: [
        'Large tree trunk and heavy foliage obstruction',
        'Emergency response vehicle beacon',
        'Tangled secondary utility cable'
      ],
      disclaimer: 'Hazard identified via visual object classification model.'
    },
    history: [
      {
        id: 'hist-12',
        timestamp: '2026-11-28T21:00:00+05:30',
        action: 'Incident Created',
        actor: 'Local Traffic Patrol Officer',
        notes: 'Traffic redirected to Linking Road.'
      }
    ]
  },
  {
    id: 'INC-MUM-2026-088',
    title: 'Blocked Culvert & Gutter Overflow on Chembur Naka',
    category: 'culvert_blocked',
    severity: 'low',
    status: 'investigating',
    description: 'Plastic debris accumulation choking stormwater culvert inlet near Sion-Trombay road junction. Localized puddling on service lane.',
    location: {
      lat: 19.0622,
      lng: 72.8996,
      address: 'Sion-Trombay Road, near Chembur Naka bridge',
      landmark: 'Chembur Naka junction',
      ward: 'M/West Ward (Chembur)',
      zone: 'Zone 5',
      city: 'Mumbai'
    },
    imageUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=1200&q=80',
    imageThumbnailUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=400&q=80',
    reportedAt: '2026-11-28T21:35:00+05:30',
    updatedAt: '2026-11-28T21:50:00+05:30',
    verificationStatus: 'ai_preliminary',
    confidenceScore: 71,
    supportingReportsCount: 3,
    isDemonstrationData: true,
    affectedRadiusMeters: 90,
    waterDepthEstimate: '15 - 20 cm',
    reportedBy: 'Citizen Reporter via Mobile Web Portal',
    aiAssessment: {
      waterDepthCmEstimated: 18,
      submersionRiskPercent: 32,
      confidenceScore: 71,
      confidenceRationale: 'Single user upload with optical view of clogged grate and floating plastic debris. Corroborated with municipal drain maintenance schedule.',
      detectedFeatures: [
        'Trash obstruction over stormwater grate',
        'Local water pooling',
        'Pedestrian pathway narrowing'
      ],
      disclaimer: 'Preliminary AI analysis. Pending ward field confirmation.'
    },
    history: [
      {
        id: 'hist-13',
        timestamp: '2026-11-28T21:35:00+05:30',
        action: 'Incident Created via Portal',
        actor: 'Citizen Upload',
        notes: 'Auto-assigned to M/West maintenance cell.'
      }
    ]
  }
];
