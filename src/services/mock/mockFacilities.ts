import { EmergencyFacility } from '../../types/alert';

export const MOCK_EMERGENCY_FACILITIES: EmergencyFacility[] = [
  {
    id: 'fac-hosp-1',
    name: 'KEM Hospital & Disaster Medical Center',
    type: 'hospital',
    address: 'Acharya Donde Marg, Parel, Mumbai',
    lat: 19.0028,
    lng: 72.8423,
    capacity: 450,
    currentOccupancy: 380,
    contactNumber: '+91-22-2410-7000',
    isAccessible: true
  },
  {
    id: 'fac-hosp-2',
    name: 'Lokmanya Tilak Municipal General Hospital (Sion)',
    type: 'hospital',
    address: 'Sion West, Mumbai',
    lat: 19.0372,
    lng: 72.8611,
    capacity: 350,
    currentOccupancy: 310,
    contactNumber: '+91-22-2407-6381',
    isAccessible: true
  },
  {
    id: 'fac-hosp-3',
    name: 'Lilavati Hospital & Research Centre',
    type: 'hospital',
    address: 'A-791, Bandra Reclamation, Bandra West, Mumbai',
    lat: 19.0514,
    lng: 72.8290,
    capacity: 280,
    currentOccupancy: 210,
    contactNumber: '+91-22-2675-1000',
    isAccessible: true
  },
  {
    id: 'fac-shelter-1',
    name: 'Powai Municipal Emergency Relief Shelter',
    type: 'shelter',
    address: 'Near Hiranandani Hospital, Powai, Mumbai',
    lat: 19.1190,
    lng: 72.9120,
    capacity: 500,
    currentOccupancy: 120,
    contactNumber: '+91-22-2570-4210',
    isAccessible: true
  },
  {
    id: 'fac-shelter-2',
    name: 'Dadar East Disaster Relief Transit Camp',
    type: 'shelter',
    address: 'Swami Gyan Jivandas Marg, Dadar East, Mumbai',
    lat: 19.0195,
    lng: 72.8455,
    capacity: 650,
    currentOccupancy: 240,
    contactNumber: '+91-22-2414-8833',
    isAccessible: true
  },
  {
    id: 'fac-evac-1',
    name: 'Kurla West Municipal Evacuation Center',
    type: 'evacuation_centre',
    address: 'LBS Marg, Near Kurla Bus Depot, Mumbai',
    lat: 19.0660,
    lng: 72.8750,
    capacity: 400,
    currentOccupancy: 310,
    contactNumber: '+91-22-2650-1122',
    isAccessible: false // Affected by peripheral waterlogging
  }
];
