import { IncidentService, StorageService } from './types';
import { incidentService as localIncidentService } from './incidentService';
import { imageUploadService as localUploadService, ImageUploadService } from './imageUploadService';
import { awsIncidentService } from '../aws/incidentService';
import { awsUploadService } from '../aws/uploadService';

export * from './types';
export * from './awsConfig';
export * from './storageService';
export * from './bedrockService';
export * from './routeService';
export * from './routeRiskService';
export * from './alertService';
export * from './weatherService';
export * from './analyticsService';
export * from './validationService';
export * from './geolocationService';
export * from './duplicateDetectionService';
export * from '../aws/apiClient';
export * from '../aws/authService';
export * from '../aws/uploadService';
export * from '../aws/incidentService';

export function isAwsBackendEnabled(): boolean {
  try {
    const runtimeSwitch = localStorage.getItem('drishti_use_aws_backend');
    if (runtimeSwitch !== null) {
      return runtimeSwitch === 'true';
    }
  } catch {
    // ignore
  }
  return import.meta.env.VITE_USE_AWS_BACKEND === 'true';
}

export function setAwsBackendEnabled(enabled: boolean): void {
  try {
    localStorage.setItem('drishti_use_aws_backend', enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

/**
 * Unified Delegating Incident Service:
 * Routes to Amazon API Gateway + DynamoDB when AWS mode is active.
 * Routes to Local persistent storage when local demonstration mode is active.
 * Never silently suppresses AWS API failures!
 */
class DelegatingIncidentService implements IncidentService {
  private getDelegate(): IncidentService {
    return isAwsBackendEnabled() ? awsIncidentService : localIncidentService;
  }

  async getIncidents(): Promise<any[]> {
    return this.getDelegate().getIncidents();
  }

  async getIncidentById(id: string): Promise<any> {
    return this.getDelegate().getIncidentById(id);
  }

  async createIncident(submission: any): Promise<any> {
    return this.getDelegate().createIncident(submission);
  }

  async updateIncidentStatus(id: string, status: any, notes?: string, actorName?: string): Promise<any> {
    return this.getDelegate().updateIncidentStatus(id, status, notes, actorName);
  }

  async updateVerificationStatus(id: string, verificationStatus: any, notes?: string, actorName?: string): Promise<any> {
    return this.getDelegate().updateVerificationStatus(id, verificationStatus, notes, actorName);
  }

  async verifyIncident(id: string, notes?: string): Promise<any> {
    return this.getDelegate().verifyIncident(id, notes);
  }
}

/**
 * Unified Delegating Image Upload Service:
 * Routes to direct-to-S3 pre-signed upload when AWS mode is active.
 * Routes to local storage when local demonstration mode is active.
 */
class DelegatingImageUploadService implements ImageUploadService {
  private getDelegate(): ImageUploadService {
    return isAwsBackendEnabled() ? (awsUploadService as any) : localUploadService;
  }

  async uploadImage(file: File, onProgress?: any): Promise<any> {
    return this.getDelegate().uploadImage(file, onProgress);
  }
}

export const incidentService = new DelegatingIncidentService();
export const imageUploadService = new DelegatingImageUploadService();
