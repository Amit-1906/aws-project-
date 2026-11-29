import { awsApiClient } from './apiClient';
import { EmergencyAlert, AlertSeverity } from '../../types/alert';

export class AwsAlertService {
  async getAlerts(status: string = 'active', severity?: AlertSeverity): Promise<EmergencyAlert[]> {
    const params = new URLSearchParams({ status });
    if (severity) params.append('severity', severity);
    const res = await awsApiClient.get<{ success: boolean; alerts: EmergencyAlert[] }>(`/alerts?${params.toString()}`);
    return res.alerts || [];
  }

  async getNearbyAlerts(lat: number, lng: number, radiusKm: number = 5.0): Promise<EmergencyAlert[]> {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
      radiusKm: radiusKm.toString()
    });
    const res = await awsApiClient.get<{ success: boolean; alerts: EmergencyAlert[] }>(`/alerts/nearby?${params.toString()}`);
    return res.alerts || [];
  }

  async publishAlert(alertData: Partial<EmergencyAlert>): Promise<EmergencyAlert> {
    const res = await awsApiClient.post<{ success: boolean; alert: EmergencyAlert }>('/alerts', alertData);
    return res.alert;
  }

  async acknowledgeAlert(alertId: string): Promise<void> {
    await awsApiClient.patch(`/alerts/${alertId}/acknowledge`, {});
  }
}

export const awsAlertService = new AwsAlertService();
