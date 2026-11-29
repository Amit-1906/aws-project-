import { EmergencyAlert, AlertSeverity } from '../../types/alert';
import { MOCK_EMERGENCY_ALERTS } from '../mock/mockAlerts';
import { awsAlertService } from '../aws/alertService';
import { haversineDistanceMeters } from './routeRiskService';

function checkAwsBackend(): boolean {
  try {
    const sw = localStorage.getItem('drishti_use_aws_backend');
    if (sw !== null) return sw === 'true';
  } catch {}
  return import.meta.env.VITE_USE_AWS_BACKEND === 'true';
}

export interface AlertService {
  getAlerts(status?: string, severity?: AlertSeverity): Promise<EmergencyAlert[]>;
  getNearbyAlerts(lat: number, lng: number, radiusKm?: number): Promise<EmergencyAlert[]>;
  publishAlert(alertData: Partial<EmergencyAlert>): Promise<EmergencyAlert>;
  acknowledgeAlert(alertId: string): Promise<void>;
}

export class MockAlertService implements AlertService {
  private alerts: EmergencyAlert[] = [...MOCK_EMERGENCY_ALERTS];

  async getAlerts(status: string = 'active', severity?: AlertSeverity): Promise<EmergencyAlert[]> {
    await new Promise(r => setTimeout(r, 200));
    return this.alerts.filter(a => {
      if (status !== 'all' && a.status !== status) return false;
      if (severity && a.severity !== severity) return false;
      return true;
    });
  }

  async getNearbyAlerts(lat: number, lng: number, radiusKm: number = 5.0): Promise<EmergencyAlert[]> {
    await new Promise(r => setTimeout(r, 250));
    const radiusMeters = radiusKm * 1000;
    const nearby: EmergencyAlert[] = [];

    for (const a of this.alerts) {
      if (a.status !== 'active') continue;
      const dist = haversineDistanceMeters(lat, lng, a.affectedLocation.lat, a.affectedLocation.lng);
      if (dist <= radiusMeters + a.affectedLocation.radiusMeters) {
        nearby.push({
          ...a,
          distanceFromUserMeters: Math.round(dist)
        });
      }
    }
    nearby.sort((x, y) => (x.distanceFromUserMeters || 0) - (y.distanceFromUserMeters || 0));
    return nearby;
  }

  async publishAlert(alertData: Partial<EmergencyAlert>): Promise<EmergencyAlert> {
    await new Promise(r => setTimeout(r, 400));
    const newAlert: EmergencyAlert = {
      alertId: `alert-local-${Date.now().toString(36)}`,
      type: alertData.type || 'flood_warning',
      title: alertData.title || 'Official Emergency Flood Advisory',
      description: alertData.description || 'Precautionary warning issued by emergency cell.',
      severity: alertData.severity || 'high',
      affectedLocation: alertData.affectedLocation || {
        name: 'Mumbai Metropolitan Area',
        lat: 19.0760,
        lng: 72.8777,
        radiusMeters: 1500,
        ward: 'All Wards'
      },
      recommendedAction: alertData.recommendedAction || 'Follow official police and disaster cell transit directives.',
      source: alertData.source || 'MCGM Disaster Operations Command',
      verificationStatus: 'official_verified',
      publishedBy: 'disaster.controller@mcgm.gov.in',
      createdAt: new Date().toISOString(),
      expiresAt: Math.floor((Date.now() + 8 * 3600 * 1000) / 1000),
      status: 'active',
      isAcknowledged: false
    };

    this.alerts.unshift(newAlert);
    return newAlert;
  }

  async acknowledgeAlert(alertId: string): Promise<void> {
    await new Promise(r => setTimeout(r, 150));
    const target = this.alerts.find(a => a.alertId === alertId);
    if (target) {
      target.isAcknowledged = true;
    }
  }
}

class DualModeAlertService implements AlertService {
  private mockService = new MockAlertService();

  async getAlerts(status?: string, severity?: AlertSeverity): Promise<EmergencyAlert[]> {
    if (checkAwsBackend()) {
      try {
        return await awsAlertService.getAlerts(status, severity);
      } catch (err) {
        console.warn('AWS Alerts fetch failed, falling back to local demo alert layer:', err);
        return this.mockService.getAlerts(status, severity);
      }
    }
    return this.mockService.getAlerts(status, severity);
  }

  async getNearbyAlerts(lat: number, lng: number, radiusKm?: number): Promise<EmergencyAlert[]> {
    if (checkAwsBackend()) {
      try {
        return await awsAlertService.getNearbyAlerts(lat, lng, radiusKm);
      } catch (err) {
        console.warn('AWS Nearby Alerts fetch failed, falling back to local demo alert layer:', err);
        return this.mockService.getNearbyAlerts(lat, lng, radiusKm);
      }
    }
    return this.mockService.getNearbyAlerts(lat, lng, radiusKm);
  }

  async publishAlert(alertData: Partial<EmergencyAlert>): Promise<EmergencyAlert> {
    if (checkAwsBackend()) {
      return await awsAlertService.publishAlert(alertData);
    }
    return this.mockService.publishAlert(alertData);
  }

  async acknowledgeAlert(alertId: string): Promise<void> {
    if (checkAwsBackend()) {
      try {
        await awsAlertService.acknowledgeAlert(alertId);
        return;
      } catch (err) {
        console.warn('AWS Acknowledge Alert failed, falling back to local:', err);
      }
    }
    return this.mockService.acknowledgeAlert(alertId);
  }
}

export const alertService: AlertService = new DualModeAlertService();
