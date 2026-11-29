import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Incident, 
  IncidentFilterOptions, 
  NewIncidentSubmission, 
  IncidentSeverity,
  IncidentStatus,
  VerificationStatus
} from '../types/incident';
import { EmergencyAlert, LocationAlertPreferences } from '../types/alert';
import { WeatherSummary } from '../types/weather';
import { 
  incidentService, 
  alertService,
  weatherService, 
  duplicateDetectionService,
  DuplicateDetectionResult,
  isAwsBackendEnabled,
  setAwsBackendEnabled,
  awsApiClient,
  cognitoAuthService,
  haversineDistanceMeters
} from '../services/api';

interface IncidentContextType {
  incidents: Incident[];
  isLoading: boolean;
  error: string | null;
  selectedIncident: Incident | null;
  setSelectedIncident: (incident: Incident | null) => void;
  filters: IncidentFilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<IncidentFilterOptions>>;
  filteredIncidents: Incident[];
  createIncidentReport: (submission: NewIncidentSubmission) => Promise<Incident>;
  updateIncidentStatus: (id: string, status: IncidentStatus, notes?: string) => Promise<void>;
  updateVerificationStatus: (id: string, status: VerificationStatus, notes?: string) => Promise<void>;
  verifyIncidentReport: (id: string, notes?: string) => Promise<void>;
  checkPotentialDuplicates: (candidate: Partial<NewIncidentSubmission>) => DuplicateDetectionResult;
  isAuthorizedResponder: boolean;
  setIsAuthorizedResponder: (enabled: boolean) => void;
  isAwsMode: boolean;
  setIsAwsMode: (enabled: boolean) => void;
  apiEndpoint: string;
  setApiEndpoint: (url: string) => void;
  refreshIncidents: () => Promise<void>;
  resetDemonstrationData: () => void;
  weather: WeatherSummary | null;
  isWeatherLoading: boolean;
  toast: { message: string; type: 'success' | 'info' | 'warning' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  clearToast: () => void;
  severityCounts: Record<IncidentSeverity, number>;
  activeCount: number;
  alerts: EmergencyAlert[];
  activeAlertsCount: number;
  nearbyAlerts: EmergencyAlert[];
  locationPreferences: LocationAlertPreferences;
  updateLocationPreferences: (prefs: Partial<LocationAlertPreferences>) => void;
  publishEmergencyAlert: (alertData: Partial<EmergencyAlert>) => Promise<EmergencyAlert>;
  acknowledgeEmergencyAlert: (alertId: string) => Promise<void>;
  refreshAlerts: () => Promise<void>;
  userLocation: { lat: number; lng: number } | null;
  setUserLocation: (loc: { lat: number; lng: number } | null) => void;
  roadClosures: { closureId: string; roadName: string; lat: number; lng: number; radiusMeters?: number }[];
  toggleRoadClosure: (closureId: string, roadName: string, lat: number, lng: number, isClosed: boolean) => void;
}

const defaultFilters: IncidentFilterOptions = {
  searchQuery: '',
  severity: 'all',
  category: 'all',
  status: 'all',
  verificationStatus: 'all',
  ward: 'all'
};

const IncidentContext = createContext<IncidentContextType | undefined>(undefined);

export const IncidentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [filters, setFilters] = useState<IncidentFilterOptions>(defaultFilters);
  const [weather, setWeather] = useState<WeatherSummary | null>(null);
  const [isWeatherLoading, setIsWeatherLoading] = useState<boolean>(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' | 'error' } | null>(null);
  
  // Phase 5: Emergency Alerts & Location Preferences State
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationPreferences, setLocationPreferences] = useState<LocationAlertPreferences>({
    enableLocationAlerts: true,
    alertRadiusKm: 5,
    minSeverity: 'low',
    enableSoundAlerts: false,
    subscribedWards: []
  });
  const [roadClosures, setRoadClosures] = useState<{ closureId: string; roadName: string; lat: number; lng: number; radiusMeters?: number }[]>([
    {
      closureId: 'close-kurla-subway',
      roadName: 'Kurla Station Underpass',
      lat: 19.0688,
      lng: 72.8797,
      radiusMeters: 250
    },
    {
      closureId: 'close-milan-subway',
      roadName: 'Milan Subway Santacruz',
      lat: 19.0886,
      lng: 72.8427,
      radiusMeters: 200
    }
  ]);
  
  // AWS Mode and API Endpoint state
  const [isAwsMode, setIsAwsModeState] = useState<boolean>(() => isAwsBackendEnabled());
  const [apiEndpoint, setApiEndpointState] = useState<string>(() => awsApiClient.getBaseUrl());

  const [isAuthorizedResponder, setIsAuthorizedResponderState] = useState<boolean>(() => {
    return cognitoAuthService.isResponder();
  });

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const clearToast = () => setToast(null);

  const setApiEndpoint = (url: string) => {
    awsApiClient.setBaseUrl(url);
    setApiEndpointState(url);
    showToast(`AWS API Gateway target updated to: ${url}`, 'info');
  };

  const setIsAuthorizedResponder = (enabled: boolean) => {
    if (enabled) {
      cognitoAuthService.signIn('responder.officer@mcgm.gov.in', 'Password123');
    } else {
      cognitoAuthService.signOut();
    }
    setIsAuthorizedResponderState(enabled);
    showToast(
      enabled 
        ? 'Authorized Responder mode active. Status modification and official verification enabled.' 
        : 'Citizen read-only mode active.',
      'info'
    );
  };

  const loadIncidents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await incidentService.getIncidents();
      setIncidents(data);
    } catch (err: any) {
      const msg = err.message || 'Failed to load incident intelligence stream.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setIsAwsMode = (enabled: boolean) => {
    setAwsBackendEnabled(enabled);
    setIsAwsModeState(enabled);
    showToast(
      enabled 
        ? 'Switched to LIVE AWS SERVERLESS BACKEND (API Gateway + DynamoDB + S3).' 
        : 'Switched to LOCAL OFFLINE DEMONSTRATION MODE.',
      'info'
    );
    loadIncidents();
  };

  // Initial load
  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  // Load weather telemetry
  useEffect(() => {
    let isMounted = true;
    async function loadWeather() {
      try {
        setIsWeatherLoading(true);
        const data = await weatherService.getWeatherSummary();
        if (isMounted) {
          setWeather(data);
        }
      } catch {
        console.warn('Weather telemetry unavailable');
      } finally {
        if (isMounted) setIsWeatherLoading(false);
      }
    }
    loadWeather();
    return () => { isMounted = false; };
  }, []);

  // Filtered incidents
  const filteredIncidents = useMemo(() => {
    return incidents.filter(item => {
      if (filters.searchQuery.trim()) {
        const query = filters.searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesLoc = item.location?.address?.toLowerCase().includes(query) || 
                           item.location?.landmark?.toLowerCase().includes(query) ||
                           item.location?.ward?.toLowerCase().includes(query);
        const matchesId = item.id.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesLoc && !matchesId) return false;
      }

      if (filters.severity && filters.severity !== 'all') {
        if (item.severity !== filters.severity) return false;
      }

      if (filters.category && filters.category !== 'all') {
        if (item.category !== filters.category) return false;
      }

      if (filters.status && filters.status !== 'all') {
        if (item.status !== filters.status) return false;
      }

      if (filters.verificationStatus && filters.verificationStatus !== 'all') {
        if (item.verificationStatus !== filters.verificationStatus) return false;
      }

      if (filters.ward && filters.ward !== 'all') {
        if (!item.location?.ward?.toLowerCase().includes(filters.ward.toLowerCase())) return false;
      }

      return true;
    });
  }, [incidents, filters]);

  // Counts
  const severityCounts = useMemo(() => {
    const counts: Record<IncidentSeverity, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };
    incidents.forEach(inc => {
      if (inc.status !== 'resolved') {
        counts[inc.severity] = (counts[inc.severity] || 0) + 1;
      }
    });
    return counts;
  }, [incidents]);

  const activeCount = useMemo(() => {
    return incidents.filter(i => i.status !== 'resolved').length;
  }, [incidents]);

  // Duplicate checker callback
  const checkPotentialDuplicates = useCallback((candidate: Partial<NewIncidentSubmission>): DuplicateDetectionResult => {
    const activeOnly = incidents.filter(i => i.status !== 'resolved');
    return duplicateDetectionService.checkForDuplicates(candidate, activeOnly);
  }, [incidents]);

  const createIncidentReport = async (submission: NewIncidentSubmission): Promise<Incident> => {
    try {
      const created = await incidentService.createIncident(submission);
      setIncidents(prev => [created, ...prev]);
      
      const backendSource = isAwsMode ? 'Amazon DynamoDB' : 'Local Registry';
      showToast(`Incident saved in ${backendSource} [${created.id}]. Status: UNVERIFIED.`, 'success');
      return created;
    } catch (err: any) {
      const msg = err.message || 'Error recording emergency hazard. Please retry.';
      showToast(msg, 'error');
      throw err;
    }
  };

  const updateIncidentStatus = async (id: string, status: IncidentStatus, notes?: string) => {
    try {
      const updated = await incidentService.updateIncidentStatus(id, status, notes);
      setIncidents(prev => prev.map(inc => inc.id === id ? updated : inc));
      if (selectedIncident?.id === id) {
        setSelectedIncident(updated);
      }
      showToast(`Incident ${id} updated to ${status.replace('_', ' ').toUpperCase()}.`, 'info');
    } catch (err: any) {
      showToast(`Failed to update incident: ${err.message}`, 'error');
      throw err;
    }
  };

  const updateVerificationStatus = async (id: string, status: VerificationStatus, notes?: string) => {
    try {
      const updated = await incidentService.updateVerificationStatus(id, status, notes);
      setIncidents(prev => prev.map(inc => inc.id === id ? updated : inc));
      if (selectedIncident?.id === id) {
        setSelectedIncident(updated);
      }
      showToast(`Incident ${id} verification set to ${status.toUpperCase()}.`, 'success');
    } catch (err: any) {
      showToast(`Failed to update verification: ${err.message}`, 'error');
      throw err;
    }
  };

  const verifyIncidentReport = async (id: string, notes?: string) => {
    return updateVerificationStatus(id, 'verified', notes);
  };

  const loadAlerts = useCallback(async () => {
    try {
      const data = await alertService.getAlerts('all');
      setAlerts(data);
    } catch (err: any) {
      console.warn('Failed to load emergency alerts:', err);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const activeAlertsCount = useMemo(() => {
    return alerts.filter(a => a.status === 'active').length;
  }, [alerts]);

  const nearbyAlerts = useMemo(() => {
    if (!userLocation || !locationPreferences.enableLocationAlerts) return [];
    const radMeters = locationPreferences.alertRadiusKm * 1000;
    return alerts
      .filter(a => a.status === 'active')
      .map(a => {
        const d = haversineDistanceMeters(userLocation.lat, userLocation.lng, a.affectedLocation.lat, a.affectedLocation.lng);
        return { ...a, distanceFromUserMeters: Math.round(d) };
      })
      .filter(a => (a.distanceFromUserMeters || 0) <= radMeters + a.affectedLocation.radiusMeters)
      .sort((a, b) => (a.distanceFromUserMeters || 0) - (b.distanceFromUserMeters || 0));
  }, [alerts, userLocation, locationPreferences]);

  const publishEmergencyAlert = async (alertData: Partial<EmergencyAlert>) => {
    try {
      const created = await alertService.publishAlert(alertData);
      setAlerts(prev => [created, ...prev]);
      showToast(`Emergency Alert published: "${created.title}"`, 'warning');
      return created;
    } catch (err: any) {
      showToast(`Failed to publish emergency alert: ${err.message}`, 'error');
      throw err;
    }
  };

  const acknowledgeEmergencyAlert = async (alertId: string) => {
    try {
      await alertService.acknowledgeAlert(alertId);
      setAlerts(prev => prev.map(a => a.alertId === alertId ? { ...a, isAcknowledged: true } : a));
      showToast('Emergency alert acknowledged.', 'info');
    } catch (err: any) {
      showToast(`Failed to acknowledge alert: ${err.message}`, 'error');
    }
  };

  const updateLocationPreferences = (prefs: Partial<LocationAlertPreferences>) => {
    setLocationPreferences(prev => ({ ...prev, ...prefs }));
    showToast('Location alert preferences updated.', 'info');
  };

  const toggleRoadClosure = (closureId: string, roadName: string, lat: number, lng: number, isClosed: boolean) => {
    if (isClosed) {
      setRoadClosures(prev => {
        if (prev.some(c => c.closureId === closureId)) return prev;
        return [...prev, { closureId, roadName, lat, lng, radiusMeters: 200 }];
      });
      showToast(`Road Corridor "${roadName}" flagged as IMPASSABLE / CLOSED.`, 'warning');
    } else {
      setRoadClosures(prev => prev.filter(c => c.closureId !== closureId));
      showToast(`Road Corridor "${roadName}" reopened.`, 'success');
    }
  };

  const resetDemonstrationData = () => {
    localStorage.removeItem('drishti_incidents_v2');
    loadIncidents();
    loadAlerts();
    setSelectedIncident(null);
    showToast('Registry reset to default baseline records.', 'info');
  };

  return (
    <IncidentContext.Provider
      value={{
        incidents,
        isLoading,
        error,
        selectedIncident,
        setSelectedIncident,
        filters,
        setFilters,
        filteredIncidents,
        createIncidentReport,
        updateIncidentStatus,
        updateVerificationStatus,
        verifyIncidentReport,
        checkPotentialDuplicates,
        isAuthorizedResponder,
        setIsAuthorizedResponder,
        isAwsMode,
        setIsAwsMode,
        apiEndpoint,
        setApiEndpoint,
        refreshIncidents: loadIncidents,
        resetDemonstrationData,
        weather,
        isWeatherLoading,
        toast,
        showToast,
        clearToast,
        severityCounts,
        activeCount,
        alerts,
        activeAlertsCount,
        nearbyAlerts,
        locationPreferences,
        updateLocationPreferences,
        publishEmergencyAlert,
        acknowledgeEmergencyAlert,
        refreshAlerts: loadAlerts,
        userLocation,
        setUserLocation,
        roadClosures,
        toggleRoadClosure
      }}
    >
      {children}
    </IncidentContext.Provider>
  );
};

export const useIncidents = () => {
  const context = useContext(IncidentContext);
  if (!context) {
    throw new Error('useIncidents must be used within an IncidentProvider');
  }
  return context;
};
