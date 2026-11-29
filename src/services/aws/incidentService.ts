import { IncidentService } from '../api/types';
import { Incident, NewIncidentSubmission, IncidentStatus, VerificationStatus } from '../../types/incident';
import { awsApiClient, AwsApiError } from './apiClient';
import { awsUploadService } from './uploadService';

interface ListIncidentsResponse {
  items: Incident[];
  count: number;
  nextToken?: string;
}

export class AwsIncidentService implements IncidentService {
  /**
   * Retrieves live incident list from Amazon DynamoDB via API Gateway GET /incidents
   */
  async getIncidents(): Promise<Incident[]> {
    try {
      const response = await awsApiClient.get<ListIncidentsResponse>('/incidents');
      return response.items || [];
    } catch (error: any) {
      // Re-throw genuine AWS API error without silent mock fallback
      console.error('AWS IncidentService.getIncidents failed:', error);
      throw error;
    }
  }

  /**
   * Retrieves single incident details from Amazon DynamoDB via API Gateway GET /incidents/{id}
   */
  async getIncidentById(id: string): Promise<Incident | null> {
    try {
      return await awsApiClient.get<Incident>(`/incidents/${id}`);
    } catch (error: any) {
      if (error.statusCode === 404) {
        return null;
      }
      console.error(`AWS IncidentService.getIncidentById(${id}) failed:`, error);
      throw error;
    }
  }

  /**
   * Creates an incident by uploading image directly to S3 then calling POST /incidents
   */
  async createIncident(submission: Partial<NewIncidentSubmission> & { imageFile?: File | null }): Promise<Incident> {
    let s3Key: string | undefined = undefined;

    // 1. Direct-to-S3 Upload Workflow if photograph is attached
    if (submission.imageFile) {
      const uploadRes = await awsUploadService.uploadImage(submission.imageFile);
      s3Key = uploadRes.s3Key;
    }

    // 2. Transmit validated incident metadata to Amazon API Gateway
    const payload = {
      title: submission.title,
      category: submission.category,
      severity: submission.severity,
      description: submission.description,
      location: submission.location,
      occurredAt: submission.occurredAt,
      imageKey: s3Key,
      reporterContact: submission.reporterContact,
      reportedBy: submission.reportedBy
    };

    try {
      return await awsApiClient.post<Incident>('/incidents', payload);
    } catch (error: any) {
      console.error('AWS IncidentService.createIncident failed:', error);
      throw error;
    }
  }

  /**
   * Updates incident lifecycle status via PATCH /incidents/{id}/status (Cognito Authorized)
   */
  async updateIncidentStatus(
    id: string,
    status: IncidentStatus,
    notes?: string,
    actorName?: string
  ): Promise<Incident> {
    try {
      return await awsApiClient.patch<Incident>(
        `/incidents/${id}/status`,
        {
          status,
          notes: notes || `Operational status transitioned to ${status.toUpperCase()} via AWS API`
        },
        { requiresAuth: true }
      );
    } catch (error: any) {
      console.error(`AWS IncidentService.updateIncidentStatus(${id}) failed:`, error);
      throw error;
    }
  }

  /**
   * Updates verification status via PATCH /incidents/{id}/status (Cognito Authorized)
   */
  async updateVerificationStatus(
    id: string,
    verificationStatus: VerificationStatus,
    notes?: string,
    actorName?: string
  ): Promise<Incident> {
    try {
      return await awsApiClient.patch<Incident>(
        `/incidents/${id}/status`,
        {
          verificationStatus,
          notes: notes || `Verification status confirmed as ${verificationStatus.toUpperCase()}`
        },
        { requiresAuth: true }
      );
    } catch (error: any) {
      console.error(`AWS IncidentService.updateVerificationStatus(${id}) failed:`, error);
      throw error;
    }
  }

  async verifyIncident(id: string, notes?: string): Promise<Incident> {
    return this.updateVerificationStatus(id, 'verified', notes);
  }
}

export const awsIncidentService = new AwsIncidentService();
