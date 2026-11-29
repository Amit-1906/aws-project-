import { awsApiClient, AwsApiError } from './apiClient';
import { validationService } from '../api/validationService';

export interface PreSignedUploadUrlResponse {
  uploadUrl: string;
  imageKey: string;
  contentType: string;
  maxSizeBytes: number;
  expiresInSeconds: number;
}

export interface DirectUploadResult {
  s3Key: string;
  publicUrl: string;
  thumbnailUrl: string;
  fileName: string;
  fileSizeBytes: number;
}

export interface UploadProgressCallback {
  (percentage: number, statusText: string): void;
}

export class AwsS3DirectUploadService {
  /**
   * Complete Direct-to-S3 Upload Workflow:
   * 1. Validates file locally (type, size <= 5MB).
   * 2. Requests pre-signed PUT URL from API Gateway (POST /incidents/upload-url).
   * 3. Streams bytes directly to Amazon S3 via PUT request.
   * 4. Returns confirmed S3 object key.
   */
  public async uploadImage(
    file: File,
    onProgress?: UploadProgressCallback
  ): Promise<DirectUploadResult> {
    // 1. Client-side preliminary check
    const validation = validationService.validateImageFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid photograph selected.');
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error(`File size ${(file.size / (1024 * 1024)).toFixed(1)} MB exceeds the 5 MB S3 upload limit.`);
    }

    // 2. Request short-lived pre-signed PUT URL
    if (onProgress) onProgress(15, 'Requesting short-lived S3 pre-signed upload URL from API Gateway...');
    
    let presignedData: PreSignedUploadUrlResponse;
    try {
      presignedData = await awsApiClient.post<PreSignedUploadUrlResponse>('/incidents/upload-url', {
        filename: file.name,
        contentType: file.type || 'image/jpeg',
        fileSize: file.size
      });
    } catch (err: any) {
      throw new AwsApiError(
        err.statusCode || 500,
        `Failed to generate S3 upload authorization: ${err.message}`,
        'S3_PRESIGN_ERROR'
      );
    }

    // 3. Direct upload to Amazon S3
    if (onProgress) onProgress(45, 'Transmitting photograph directly to secure Amazon S3 bucket...');

    try {
      const s3UploadResponse = await fetch(presignedData.uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': presignedData.contentType
        },
        body: file
      });

      if (!s3UploadResponse.ok) {
        throw new Error(`Amazon S3 PUT failed with status ${s3UploadResponse.status}: ${s3UploadResponse.statusText}`);
      }
    } catch (uploadError: any) {
      throw new AwsApiError(
        500,
        `Direct S3 upload failed: ${uploadError.message}. Verify bucket CORS configuration.`,
        'S3_DIRECT_PUT_ERROR'
      );
    }

    if (onProgress) onProgress(100, 'Image verified in Amazon S3.');

    // In direct S3, generate clean preview reference
    const objectUrl = URL.createObjectURL(file);

    return {
      s3Key: presignedData.imageKey,
      publicUrl: objectUrl,
      thumbnailUrl: objectUrl,
      fileName: file.name,
      fileSizeBytes: file.size
    };
  }
}

export const awsUploadService = new AwsS3DirectUploadService();
