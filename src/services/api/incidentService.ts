import { IncidentService } from './types';
import { Incident, NewIncidentSubmission, IncidentStatus, VerificationStatus } from '../../types/incident';
import { MOCK_INCIDENTS } from '../mock/mockIncidents';
import { imageUploadService } from './imageUploadService';
import { bedrockService } from './bedrockService';
import { duplicateDetectionService } from './duplicateDetectionService';
import { validationService } from './validationService';

const STORAGE_KEY = 'drishti_incidents_v2';
const RESPONDER_MODE_KEY = 'drishti_responder_mode';

export class PersistentIncidentService implements IncidentService {
  private incidents: Incident[] = [];

  constructor() {
    this.initStorage();
  }

  private initStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.incidents = parsed;
          return;
        }
      }
    } catch (e) {
      console.warn('localStorage read error, falling back to mock dataset:', e);
    }
    // Initialize with mock incidents
    this.incidents = MOCK_INCIDENTS.map(inc => ({
      ...inc,
      provisionalSeverityScore: inc.severity === 'critical' ? 95 : inc.severity === 'high' ? 75 : inc.severity === 'medium' ? 50 : 25,
      occurredAt: inc.reportedAt
    }));
    this.saveToStorage();
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.incidents));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
  }

  /**
   * Responder authorization simulation mode
   */
  public isAuthorizedResponder(): boolean {
    try {
      return localStorage.getItem(RESPONDER_MODE_KEY) === 'true';
    } catch {
      return true;
    }
  }

  public setAuthorizedResponder(enabled: boolean): void {
    try {
      localStorage.setItem(RESPONDER_MODE_KEY, enabled ? 'true' : 'false');
    } catch {
      // ignore
    }
  }

  async getIncidents(): Promise<Incident[]> {
    await new Promise(r => setTimeout(r, 80));
    return [...this.incidents];
  }

  async getIncidentById(id: string): Promise<Incident | null> {
    await new Promise(r => setTimeout(r, 50));
    const found = this.incidents.find(i => i.id === id);
    return found ? { ...found } : null;
  }

  /**
   * Calculate Initial Provisional Severity Score (0 to 100)
   * Evaluates severity weights, category danger factors, and description severity markers.
   */
  public calculateProvisionalSeverityScore(submission: Partial<NewIncidentSubmission>): number {
    let score = 30; // base

    // Severity base
    switch (submission.severity) {
      case 'critical':
        score += 45;
        break;
      case 'high':
        score += 30;
        break;
      case 'medium':
        score += 15;
        break;
      case 'low':
        score += 5;
        break;
      default:
        score += 15;
    }

    // Category danger multiplier
    switch (submission.category) {
      case 'subway_submerged':
        score += 20;
        break;
      case 'waterlogging':
        score += 12;
        break;
      case 'drainage_overflow':
        score += 10;
        break;
      case 'traffic_disruption':
        score += 8;
        break;
      case 'tree_fallen':
        score += 6;
        break;
      case 'culvert_blocked':
        score += 4;
        break;
    }

    // Keyword sentiment indicators in description
    const desc = (submission.description || '').toLowerCase();
    if (desc.includes('submerged') || desc.includes('floating') || desc.includes('trapped')) {
      score += 8;
    }
    if (desc.includes('waist deep') || desc.includes('chest deep') || desc.includes('4 feet') || desc.includes('3 feet')) {
      score += 10;
    }
    if (desc.includes('impassable') || desc.includes('blocked completely') || desc.includes('stranded')) {
      score += 5;
    }

    return Math.min(99, Math.max(10, score));
  }

  /**
   * Process and save a new emergency incident report
   */
  async createIncident(submission: Partial<NewIncidentSubmission> & { imageFile?: File | null }): Promise<Incident> {
    // 1. Strict validation of every required field
    const validation = validationService.validateIncidentSubmission(submission as NewIncidentSubmission);
    if (!validation.isValid) {
      const errorMsg = Object.values(validation.errors).join(' ');
      throw new Error(`Validation failed: ${errorMsg}`);
    }

    const now = new Date().toISOString();
    const currentYear = new Date().getFullYear();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const incidentId = `INC-MUM-${currentYear}-${randomSuffix}`;

    // 2. Handle image upload (local base64/objectUrl + mock S3 key)
    let imageUrl: string | undefined = undefined;
    let thumbnailUrl: string | undefined = undefined;

    if (submission.imageFile) {
      try {
        const uploadRes = await imageUploadService.uploadImage(submission.imageFile);
        imageUrl = uploadRes.publicUrl;
        thumbnailUrl = uploadRes.thumbnailUrl;
      } catch (err) {
        console.warn('Image upload error:', err);
      }
    } else if (submission.imagePreviewUrl) {
      imageUrl = submission.imagePreviewUrl;
      thumbnailUrl = submission.imagePreviewUrl;
    } else {
      // Default disaster evidence placeholder
      imageUrl = 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1200&q=80';
      thumbnailUrl = imageUrl;
    }

    // 3. Duplicate Detection across existing active reports
    const duplicateCheck = duplicateDetectionService.checkForDuplicates(
      submission,
      this.incidents.filter(i => i.status !== 'resolved')
    );

    // 4. Calculate provisional severity score
    const provisionalScore = this.calculateProvisionalSeverityScore(submission);

    // 5. Automated AI Vision Assessment simulation (Bedrock Claude 3.5)
    let aiAssessment = undefined;
    try {
      aiAssessment = await bedrockService.analyzeHazardImage(
        imageUrl || '',
        submission.description || '',
        submission.severity || 'medium'
      );
    } catch (e) {
      console.warn('AI Assessment fallback:', e);
    }

    const affectedRadius = 
      submission.severity === 'critical' ? 450 :
      submission.severity === 'high' ? 300 :
      submission.severity === 'medium' ? 180 : 100;

    // 6. Assemble complete incident entity with UNVERIFIED status
    const newIncident: Incident = {
      id: incidentId,
      title: submission.title!.trim(),
      category: submission.category!,
      severity: submission.severity!,
      provisionalSeverityScore: provisionalScore,
      status: 'active',
      description: submission.description!.trim(),
      location: submission.location!,
      imageUrl,
      imageThumbnailUrl: thumbnailUrl,
      occurredAt: submission.occurredAt || now,
      reportedAt: now,
      updatedAt: now,
      verificationStatus: 'unverified' as VerificationStatus, // Initial status strictly UNVERIFIED
      confidenceScore: aiAssessment?.confidenceScore || Math.min(85, provisionalScore),
      supportingReportsCount: 1,
      isDemonstrationData: true,
      affectedRadiusMeters: affectedRadius,
      waterDepthEstimate: aiAssessment?.waterDepthCmEstimated 
        ? `${aiAssessment.waterDepthCmEstimated} cm (Provisional)`
        : '25 - 45 cm (Estimated)',
      reportedBy: submission.reporterContact?.name || submission.reportedBy || 'Citizen Contributor',
      reporterContact: submission.reporterContact,
      aiAssessment,
      isPotentialDuplicate: duplicateCheck.isPotentialDuplicate,
      potentialDuplicates: duplicateCheck.matches,
      history: [
        {
          id: `hist-${Date.now()}-1`,
          timestamp: now,
          action: 'Incident Created via Emergency Reporting Engine',
          actor: submission.reporterContact?.name || 'Citizen Reporter',
          role: 'citizen',
          notes: duplicateCheck.isPotentialDuplicate
            ? `Report logged. Flagged for review: near ${duplicateCheck.matches[0].incidentId} (${duplicateCheck.matches[0].distanceMeters}m).`
            : 'Initial incident report received and logged as UNVERIFIED.'
        },
        {
          id: `hist-${Date.now()}-2`,
          timestamp: now,
          action: 'Provisional Severity & Confidence Evaluation',
          actor: 'DRISHTI Rules & AI Vision Engine',
          role: 'system_ai',
          notes: `Provisional Severity Score: ${provisionalScore}/100. Verification Status: UNVERIFIED.`
        }
      ]
    };

    // Prepend new incident to state and persist
    this.incidents = [newIncident, ...this.incidents];
    this.saveToStorage();

    return newIncident;
  }

  /**
   * Update operational status (Acknowledged, Under Review, In Progress, Resolved)
   */
  async updateIncidentStatus(
    id: string, 
    status: IncidentStatus, 
    notes?: string,
    actorName: string = 'Disaster Cell Warden'
  ): Promise<Incident> {
    const idx = this.incidents.findIndex(i => i.id === id);
    if (idx === -1) {
      throw new Error(`Incident with ID ${id} not found.`);
    }

    const prev = this.incidents[idx];
    const now = new Date().toISOString();

    const auditEntry = {
      id: `hist-${Date.now()}`,
      timestamp: now,
      action: `Operational Status Changed to ${status.toUpperCase()}`,
      actor: actorName,
      role: 'responder' as const,
      previousStatus: prev.status,
      newStatus: status,
      notes: notes || `Incident updated to status: ${status.replace('_', ' ')}`
    };

    const updated: Incident = {
      ...prev,
      status,
      updatedAt: now,
      history: [auditEntry, ...prev.history]
    };

    this.incidents[idx] = updated;
    this.saveToStorage();
    return updated;
  }

  /**
   * Update verification status (Unverified, Under Review, Verified)
   */
  async updateVerificationStatus(
    id: string,
    verificationStatus: VerificationStatus,
    notes?: string,
    actorName: string = 'Field Response Supervisor'
  ): Promise<Incident> {
    const idx = this.incidents.findIndex(i => i.id === id);
    if (idx === -1) {
      throw new Error(`Incident with ID ${id} not found.`);
    }

    const prev = this.incidents[idx];
    const now = new Date().toISOString();

    const scoreBoost = verificationStatus === 'verified' ? 15 : verificationStatus === 'under_review' ? 5 : 0;
    const newConf = Math.min(99, prev.confidenceScore + scoreBoost);

    const auditEntry = {
      id: `hist-${Date.now()}`,
      timestamp: now,
      action: `Verification Status Updated to ${verificationStatus.toUpperCase()}`,
      actor: actorName,
      role: 'responder' as const,
      previousStatus: prev.verificationStatus,
      newStatus: verificationStatus,
      notes: notes || `Hazard verification updated to ${verificationStatus}.`
    };

    const updated: Incident = {
      ...prev,
      verificationStatus,
      confidenceScore: newConf,
      supportingReportsCount: verificationStatus === 'verified' ? prev.supportingReportsCount + 1 : prev.supportingReportsCount,
      updatedAt: now,
      history: [auditEntry, ...prev.history]
    };

    this.incidents[idx] = updated;
    this.saveToStorage();
    return updated;
  }

  async verifyIncident(id: string, notes?: string): Promise<Incident> {
    return this.updateVerificationStatus(id, 'verified', notes);
  }

  /**
   * Reset demonstration records to pristine defaults
   */
  public resetToDefaultDemonstration(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    this.initStorage();
  }
}

export const incidentService = new PersistentIncidentService();
