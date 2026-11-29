export type IncidentSeverity = 'critical' | 'high' | 'medium' | 'low';

export type IncidentCategory = 
  | 'waterlogging'
  | 'subway_submerged'
  | 'drainage_overflow'
  | 'tree_fallen'
  | 'traffic_disruption'
  | 'culvert_blocked';

export type VerificationStatus = 
  | 'unverified'
  | 'under_review'
  | 'ai_preliminary' 
  | 'community_confirmed'
  | 'verified';

export type IncidentStatus = 
  | 'active'
  | 'acknowledged'
  | 'under_review'
  | 'in_progress'
  | 'resolved'
  | 'investigating';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  address?: string;
  landmark?: string;
  ward?: string;
  zone?: string;
  city: string;
}

export interface VerificationAuditLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  role?: 'citizen' | 'responder' | 'dispatcher' | 'system_ai';
  notes?: string;
  previousStatus?: IncidentStatus | VerificationStatus;
  newStatus?: IncidentStatus | VerificationStatus;
}

export interface BedrockAIAssessment {
  waterDepthCmEstimated?: number;
  submersionRiskPercent: number;
  confidenceScore: number; // 0 to 100
  confidenceRationale: string;
  detectedFeatures: string[];
  disclaimer: string;
}

export interface PotentialDuplicateMatch {
  incidentId: string;
  incidentTitle: string;
  distanceMeters: number;
  timeDiffMinutes: number;
  matchReasons: string[];
}

export interface ReporterContact {
  name?: string;
  phone?: string;
  email?: string;
  isAnonymous?: boolean;
}

export interface Incident {
  id: string;
  title: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  provisionalSeverityScore?: number; // 0 to 100
  status: IncidentStatus;
  description: string;
  location: LocationCoordinates;
  imageUrl?: string;
  imageThumbnailUrl?: string;
  occurredAt?: string;
  reportedAt: string;
  createdAt?: string;
  updatedAt: string;
  verificationStatus: VerificationStatus;
  confidenceScore: number; // 0 to 100%
  supportingReportsCount: number;
  isDemonstrationData: boolean;
  affectedRadiusMeters: number;
  aiAssessment?: BedrockAIAssessment;
  history: VerificationAuditLog[];
  waterDepthEstimate?: string;
  waterDepthInches?: number;
  reportedBy?: string;
  reporterContact?: ReporterContact;
  isPotentialDuplicate?: boolean;
  potentialDuplicates?: PotentialDuplicateMatch[];
}

export interface IncidentFilterOptions {
  searchQuery: string;
  severity?: IncidentSeverity | 'all';
  category?: IncidentCategory | 'all';
  status?: IncidentStatus | 'all';
  verificationStatus?: VerificationStatus | 'all';
  ward?: string | 'all';
}

export interface NewIncidentSubmission {
  title: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  description: string;
  location: LocationCoordinates;
  occurredAt: string;
  imageFile?: File | null;
  imagePreviewUrl?: string;
  reporterContact?: ReporterContact;
  reportedBy?: string;
  flaggedAsDuplicateOf?: string;
}
