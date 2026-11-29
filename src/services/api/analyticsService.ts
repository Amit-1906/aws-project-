import { AnalyticsService } from './types';
import { 
  MOCK_WARD_STATS, 
  MOCK_SEVERITY_METRICS, 
  MOCK_CATEGORY_METRICS, 
  MOCK_HOURLY_TRENDS, 
  MOCK_RESPONSE_STATS 
} from '../mock/mockAnalytics';

export class MockAnalyticsService implements AnalyticsService {
  async getOverviewMetrics() {
    await new Promise(r => setTimeout(r, 250));
    return {
      wardStats: MOCK_WARD_STATS,
      severityMetrics: MOCK_SEVERITY_METRICS,
      categoryMetrics: MOCK_CATEGORY_METRICS,
      hourlyTrends: MOCK_HOURLY_TRENDS,
      responseStats: MOCK_RESPONSE_STATS
    };
  }
}

export const analyticsService: AnalyticsService = new MockAnalyticsService();
