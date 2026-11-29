import { awsApiClient } from './apiClient';
import { SafeRouteOption } from '../../types/route';

export class AwsRouteService {
  async analyzeRoute(
    pathCoordinates: [number, number][],
    transportMode: string = 'car',
    roadClosures?: any[]
  ): Promise<any> {
    const res = await awsApiClient.post<{ success: boolean; evaluation: any }>('/routes/analyze', {
      pathCoordinates,
      transportMode,
      roadClosures: roadClosures || []
    });
    return res.evaluation;
  }
}

export const awsRouteService = new AwsRouteService();
