import { Incident, NewIncidentSubmission, PotentialDuplicateMatch } from '../../types/incident';
import { geolocationService } from './geolocationService';

export interface DuplicateDetectionResult {
  isPotentialDuplicate: boolean;
  matches: PotentialDuplicateMatch[];
  warningMessage?: string;
}

export class DuplicateDetectionService {
  private static readonly MAX_DISTANCE_METERS = 500; // within 500m radius
  private static readonly MAX_TIME_WINDOW_MINUTES = 180; // within 3 hours

  /**
   * Inspect existing active and investigated incidents for potential duplicates.
   * Matches on:
   * 1. Nearby geographic coordinates (< 500m)
   * 2. Similar or identical hazard category
   * 3. Similar submission/occurrence time (< 3 hours)
   * 
   * NEVER silently merges or drops reports. Returns explicit review flags.
   */
  public checkForDuplicates(
    candidate: Partial<NewIncidentSubmission>,
    existingIncidents: Incident[]
  ): DuplicateDetectionResult {
    if (!candidate.location || typeof candidate.location.lat !== 'number' || typeof candidate.location.lng !== 'number') {
      return { isPotentialDuplicate: false, matches: [] };
    }

    const { lat, lng } = candidate.location;
    const candidateCategory = candidate.category;
    const candidateTime = candidate.occurredAt ? new Date(candidate.occurredAt).getTime() : Date.now();

    const matches: PotentialDuplicateMatch[] = [];

    for (const incident of existingIncidents) {
      // Calculate distance in meters
      const distance = geolocationService.calculateDistanceMeters(
        lat,
        lng,
        incident.location.lat,
        incident.location.lng
      );

      // Check distance threshold
      if (distance > DuplicateDetectionService.MAX_DISTANCE_METERS) {
        continue;
      }

      // Check time difference in minutes
      const incTime = new Date(incident.occurredAt || incident.reportedAt).getTime();
      const timeDiffMinutes = Math.round(Math.abs(candidateTime - incTime) / (60 * 1000));

      const matchReasons: string[] = [];

      // Proximity reason
      matchReasons.push(`Located ~${distance} meters from ${incident.id}`);

      // Category correlation
      const isExactCategory = candidateCategory && candidateCategory === incident.category;
      const isRelatedCategory = 
        (candidateCategory === 'subway_submerged' && incident.category === 'waterlogging') ||
        (candidateCategory === 'waterlogging' && incident.category === 'subway_submerged') ||
        (candidateCategory === 'drainage_overflow' && incident.category === 'waterlogging');

      if (isExactCategory) {
        matchReasons.push(`Identical hazard category: "${candidateCategory?.replace(/_/g, ' ')}"`);
      } else if (isRelatedCategory) {
        matchReasons.push(`Related water hazard category (${candidateCategory} vs ${incident.category})`);
      }

      // Time proximity reason
      if (timeDiffMinutes <= DuplicateDetectionService.MAX_TIME_WINDOW_MINUTES) {
        matchReasons.push(`Reported within ${timeDiffMinutes} minutes of each other`);
      }

      // If category matches or is related, and time is within window, flag as potential duplicate!
      if ((isExactCategory || isRelatedCategory) && timeDiffMinutes <= DuplicateDetectionService.MAX_TIME_WINDOW_MINUTES) {
        matches.push({
          incidentId: incident.id,
          incidentTitle: incident.title,
          distanceMeters: distance,
          timeDiffMinutes,
          matchReasons
        });
      }
    }

    // Sort matches by closest distance first
    matches.sort((a, b) => a.distanceMeters - b.distanceMeters);

    const isPotentialDuplicate = matches.length > 0;
    const warningMessage = isPotentialDuplicate
      ? `Potential duplicate hazard detected: Found ${matches.length} active report(s) within ${matches[0].distanceMeters}m (${matches[0].incidentId}). Your report will be preserved as an independent corroborating entry.`
      : undefined;

    return {
      isPotentialDuplicate,
      matches,
      warningMessage
    };
  }
}

export const duplicateDetectionService = new DuplicateDetectionService();
