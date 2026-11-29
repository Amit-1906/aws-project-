import { NewIncidentSubmission } from '../../types/incident';

export interface ValidationErrorMap {
  [field: string]: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrorMap;
}

export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
}

export class ValidationService {
  private static readonly ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/heic'
  ];

  private static readonly MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

  /**
   * Validate entire emergency incident report submission
   */
  public validateIncidentSubmission(data: Partial<NewIncidentSubmission>): ValidationResult {
    const errors: ValidationErrorMap = {};

    // 1. Title validation
    if (!data.title || !data.title.trim()) {
      errors.title = 'Incident title is required.';
    } else if (data.title.trim().length < 5) {
      errors.title = 'Incident title must be at least 5 characters long.';
    } else if (data.title.trim().length > 120) {
      errors.title = 'Incident title cannot exceed 120 characters.';
    }

    // 2. Category validation
    const validCategories = [
      'waterlogging',
      'subway_submerged',
      'drainage_overflow',
      'tree_fallen',
      'traffic_disruption',
      'culvert_blocked'
    ];
    if (!data.category || !validCategories.includes(data.category)) {
      errors.category = 'Please select a valid incident category.';
    }

    // 3. Severity validation
    const validSeverities = ['critical', 'high', 'medium', 'low'];
    if (!data.severity || !validSeverities.includes(data.severity)) {
      errors.severity = 'Please specify incident severity.';
    }

    // 4. Description validation
    if (!data.description || !data.description.trim()) {
      errors.description = 'Detailed description is required.';
    } else if (data.description.trim().length < 15) {
      errors.description = 'Please provide more details (at least 15 characters describing water depth, obstruction, or risks).';
    } else if (data.description.trim().length > 2500) {
      errors.description = 'Description cannot exceed 2500 characters.';
    }

    // 5. Geolocation Coordinates validation
    if (!data.location) {
      errors.location = 'Incident location coordinates are required.';
    } else {
      const { lat, lng } = data.location;
      if (typeof lat !== 'number' || isNaN(lat) || lat < -90 || lat > 90) {
        errors.lat = 'Valid latitude (-90 to +90) is required.';
      }
      if (typeof lng !== 'number' || isNaN(lng) || lng < -180 || lng > 180) {
        errors.lng = 'Valid longitude (-180 to +180) is required.';
      }

      // Address or landmark required
      const address = data.location.address?.trim() || '';
      const landmark = data.location.landmark?.trim() || '';
      if (!address && !landmark) {
        errors.address = 'Please provide a location address, landmark, or street name.';
      }
    }

    // 6. Occurrence time validation
    if (!data.occurredAt) {
      errors.occurredAt = 'Incident occurrence time is required.';
    } else {
      const occurrenceDate = new Date(data.occurredAt);
      if (isNaN(occurrenceDate.getTime())) {
        errors.occurredAt = 'Please select a valid date and time.';
      } else {
        const now = new Date();
        const tenMinutesInFuture = new Date(now.getTime() + 10 * 60 * 1000);
        if (occurrenceDate > tenMinutesInFuture) {
          errors.occurredAt = 'Incident occurrence time cannot be in the future.';
        }
      }
    }

    // 7. Optional Reporter contact validation
    if (data.reporterContact) {
      const { phone, email } = data.reporterContact;
      if (phone && phone.trim()) {
        const cleanPhone = phone.replace(/[\s-]/g, '');
        // Allow Indian phone (10 digits, +91, 0...) or international standard
        const phoneRegex = /^(\+?\d{1,4})?[0-9]{10}$/;
        if (!phoneRegex.test(cleanPhone)) {
          errors.phone = 'Please enter a valid 10-digit phone number.';
        }
      }

      if (email && email.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
          errors.email = 'Please enter a valid email address.';
        }
      }
    }

    // 8. Optional Image validation
    if (data.imageFile) {
      const imgRes = this.validateImageFile(data.imageFile);
      if (!imgRes.isValid && imgRes.error) {
        errors.image = imgRes.error;
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * Validate uploaded photograph file type and size limits
   */
  public validateImageFile(file: File): ImageValidationResult {
    if (!file) {
      return { isValid: false, error: 'No image file provided.' };
    }

    const fileType = file.type.toLowerCase();
    if (!ValidationService.ALLOWED_IMAGE_TYPES.includes(fileType)) {
      return {
        isValid: false,
        error: `Unsupported file format (${file.type || 'unknown'}). Allowed: JPG, PNG, WebP, HEIC.`
      };
    }

    if (file.size > ValidationService.MAX_IMAGE_SIZE_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
      return {
        isValid: false,
        error: `File size too large (${sizeMB} MB). Maximum allowed size is 10 MB.`
      };
    }

    return { isValid: true };
  }
}

export const validationService = new ValidationService();
