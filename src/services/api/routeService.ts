import { RouteService } from './types';
import { SafeRouteOption } from '../../types/route';
import { MOCK_ROUTE_OPTIONS } from '../mock/mockRoutes';

export class MockRouteService implements RouteService {
  async evaluateSafeRoutes(
    _origin: { lat: number; lng: number; label: string },
    _destination: { lat: number; lng: number; label: string },
    _mode: 'car' | 'two_wheeler' | 'emergency_vehicle' | 'pedestrian'
  ): Promise<SafeRouteOption[]> {
    // Simulate AWS Lambda geospatial routing engine with DynamoDB hazard layer intersection
    await new Promise(r => setTimeout(r, 450));
    return MOCK_ROUTE_OPTIONS;
  }
}

export const routeService: RouteService = new MockRouteService();
