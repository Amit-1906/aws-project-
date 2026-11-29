import { LocationCoordinates } from '../../types/incident';

export interface GeolocationState {
  isRequesting: boolean;
  isPermissionGranted: boolean;
  isPermissionDenied: boolean;
  errorMessage: string | null;
  coords: { lat: number; lng: number } | null;
}

export interface ReverseGeocodeResult {
  address: string;
  landmark?: string;
  ward?: string;
  zone?: string;
  city: string;
}

export class GeolocationService {
  /**
   * Calculate Haversine distance between two coordinates in meters
   */
  public calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  /**
   * Request user's current GPS location via Browser Geolocation API.
   * Only called on explicit user button click!
   */
  public requestCurrentPosition(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          let msg = 'Unable to retrieve location.';
          if (error.code === error.PERMISSION_DENIED) {
            msg = 'GPS permission was denied by the user. Please select location manually on the map.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = 'Location information is currently unavailable.';
          } else if (error.code === error.TIMEOUT) {
            msg = 'Location request timed out. Please retry or click on the map.';
          }
          reject(new Error(msg));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000
        }
      );
    });
  }

  /**
   * Reverse geocode coordinates to street address and municipal ward using OpenStreetMap Nominatim
   * with guaranteed local fallback for offline/sandboxed environments.
   */
  public async reverseGeocode(lat: number, lng: number): Promise<ReverseGeocodeResult> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const road = addr.road || addr.street || addr.pedestrian || addr.suburb || '';
        const neighbourhood = addr.neighbourhood || addr.residential || addr.suburb || addr.city_district || '';
        const city = addr.city || addr.state_district || 'Mumbai';
        const displayName = data.display_name || `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;

        const detectedWard = this.inferMumbaiWard(lat, lng, neighbourhood);

        return {
          address: road ? `${road}, ${neighbourhood || city}` : displayName.split(',').slice(0, 3).join(','),
          landmark: neighbourhood || road || `Coordinates ${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`,
          ward: detectedWard.ward,
          zone: detectedWard.zone,
          city: city
        };
      }
    } catch {
      // Graceful fallback to local Mumbai spatial heuristics
    }

    const localInfo = this.inferMumbaiWard(lat, lng, '');
    return {
      address: `Pinned Location near ${localInfo.landmark} (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E)`,
      landmark: localInfo.landmark,
      ward: localInfo.ward,
      zone: localInfo.zone,
      city: 'Mumbai'
    };
  }

  /**
   * Infer municipal ward and landmark for coordinates in Mumbai
   */
  public inferMumbaiWard(lat: number, lng: number, hint: string): { ward: string; zone: string; landmark: string } {
    const hintLower = hint.toLowerCase();

    if (hintLower.includes('kurla')) return { ward: 'L Ward (Kurla)', zone: 'Zone 5', landmark: 'Kurla Station Area' };
    if (hintLower.includes('andheri')) return { ward: 'K/West (Andheri)', zone: 'Zone 4', landmark: 'Andheri West Corridor' };
    if (hintLower.includes('dadar') || hintLower.includes('parel')) return { ward: 'F/South (Parel/Dadar)', zone: 'Zone 2', landmark: 'Dadar / Hindmata' };
    if (hintLower.includes('powai') || hintLower.includes('iit')) return { ward: 'S Ward (Powai/Bhandup)', zone: 'Zone 6', landmark: 'Powai / IIT Bombay' };
    if (hintLower.includes('santacruz')) return { ward: 'H/East (Santacruz)', zone: 'Zone 3', landmark: 'Santacruz Milan Subway' };
    if (hintLower.includes('sion') || hintLower.includes('matunga')) return { ward: 'F/North (Sion/Matunga)', zone: 'Zone 2', landmark: 'Sion Circle' };
    if (hintLower.includes('chembur')) return { ward: 'M/West (Chembur)', zone: 'Zone 5', landmark: 'Chembur Naka' };
    if (hintLower.includes('bandra')) return { ward: 'H/West (Bandra)', zone: 'Zone 3', landmark: 'Bandra S.V. Road' };

    // Coordinate heuristics for Mumbai
    if (lat > 19.11 && lng > 72.89) return { ward: 'S Ward (Powai/Bhandup)', zone: 'Zone 6', landmark: 'Powai / JVLR' };
    if (lat > 19.10 && lng <= 72.86) return { ward: 'K/West (Andheri)', zone: 'Zone 4', landmark: 'Andheri West' };
    if (lat >= 19.06 && lat <= 19.09 && lng > 72.86) return { ward: 'L Ward (Kurla)', zone: 'Zone 5', landmark: 'Kurla Junction' };
    if (lat >= 19.07 && lat <= 19.10 && lng <= 72.86) return { ward: 'H/East (Santacruz)', zone: 'Zone 3', landmark: 'Santacruz East' };
    if (lat >= 19.03 && lat < 19.06) return { ward: 'F/North (Sion/Matunga)', zone: 'Zone 2', landmark: 'Sion Area' };
    if (lat < 19.03) return { ward: 'F/South (Parel/Dadar)', zone: 'Zone 2', landmark: 'Dadar / Parel' };

    return { ward: 'L Ward (Kurla)', zone: 'Zone 5', landmark: 'Central Transit Corridor' };
  }
}

export const geolocationService = new GeolocationService();
