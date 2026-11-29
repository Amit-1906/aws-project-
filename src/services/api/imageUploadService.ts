import { validationService } from './validationService';
import { AWS_CONFIG } from './awsConfig';

export interface ImageUploadProgressCallback {
  (percentage: number, statusText: string): void;
}

export interface UploadedImageResult {
  s3Key: string;
  publicUrl: string;
  thumbnailUrl: string;
  dataUrl?: string; // base64 for offline and persistent local display
  fileName: string;
  fileSizeBytes: number;
}

export interface ImageUploadService {
  uploadImage(
    file: File, 
    onProgress?: ImageUploadProgressCallback
  ): Promise<UploadedImageResult>;
}

/**
 * Modular Image Upload Service:
 * In local prototype, converts file to persistent Data URL with simulated progress
 * and generates structured S3 keys ready for Amazon S3 integration.
 */
export class LocalImageUploadService implements ImageUploadService {
  async uploadImage(
    file: File,
    onProgress?: ImageUploadProgressCallback
  ): Promise<UploadedImageResult> {
    // 1. Validate file
    const validation = validationService.validateImageFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error || 'Invalid image file.');
    }

    // 2. Simulate progressive upload increments
    const stages = [
      { pct: 15, msg: 'Preparing secure upload pipeline...' },
      { pct: 40, msg: 'Compressing and generating thumbnail...' },
      { pct: 75, msg: 'Simulating S3 pre-signed upload transmission...' },
      { pct: 100, msg: 'Image evidence stored successfully.' }
    ];

    for (const stage of stages) {
      if (onProgress) {
        onProgress(stage.pct, stage.msg);
      }
      await new Promise(r => setTimeout(r, 120));
    }

    // 3. Convert to Base64 Data URL for persistence in localStorage
    const dataUrl = await this.fileToDataUrl(file);

    // 4. Generate structured AWS S3 key
    const timestamp = Date.now();
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const todayDate = new Date().toISOString().slice(0, 10);
    const s3Key = `evidence/${todayDate}/${timestamp}-${cleanName}`;
    const mockS3Url = `https://${AWS_CONFIG.s3.evidenceBucket}.s3.${AWS_CONFIG.region}.amazonaws.com/${s3Key}`;

    return {
      s3Key,
      publicUrl: dataUrl || mockS3Url,
      thumbnailUrl: dataUrl || mockS3Url,
      dataUrl,
      fileName: file.name,
      fileSizeBytes: file.size
    };
  }

  private fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }
}

/**
 * Phase 3 Ready AWS S3 Upload Service
 */
export class ProductionS3UploadService implements ImageUploadService {
  async uploadImage(
    file: File,
    onProgress?: ImageUploadProgressCallback
  ): Promise<UploadedImageResult> {
    if (onProgress) onProgress(10, 'Requesting S3 pre-signed URL from API Gateway...');
    
    const presignRes = await fetch(`${AWS_CONFIG.apiGateway.baseUrl}/storage/presign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, contentType: file.type })
    });

    if (!presignRes.ok) {
      throw new Error('Failed to obtain AWS S3 pre-signed upload URL');
    }

    const { uploadUrl, s3Key, publicUrl } = await presignRes.json();
    if (onProgress) onProgress(50, 'Uploading image bytes directly to Amazon S3...');

    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file
    });

    if (!putRes.ok) {
      throw new Error('S3 direct PUT upload failed.');
    }

    if (onProgress) onProgress(100, 'Upload verified by S3.');

    return {
      s3Key,
      publicUrl,
      thumbnailUrl: publicUrl,
      fileName: file.name,
      fileSizeBytes: file.size
    };
  }
}

export const imageUploadService: ImageUploadService = AWS_CONFIG.useMockBackend
  ? new LocalImageUploadService()
  : new ProductionS3UploadService();
