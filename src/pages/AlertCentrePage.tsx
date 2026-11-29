import React, { useState } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  ShieldAlert, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  SlidersHorizontal, 
  Plus, 
  Navigation, 
  Radio, 
  Crosshair, 
  X, 
  Send, 
  ExternalLink,
  Shield,
  Filter,
  Volume2,
  VolumeX,
  Info
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';
import { EmergencyAlert, AlertSeverity, AlertType } from '../types/alert';

export const AlertCentrePage: React.FC = () => {
  const { 
    alerts, 
    activeAlertsCount, 
    nearbyAlerts, 
    locationPreferences, 
    updateLocationPreferences,
    publishEmergencyAlert,
    acknowledgeEmergencyAlert,
    isAuthorizedResponder,
    userLocation,
    setUserLocation
  } = useIncidents();

  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [locatingStatus, setLocatingStatus] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<AlertType>('flood_warning');
  const [newSeverity, setNewSeverity] = useState<AlertSeverity>('high');
  const [newDescription, setNewDescription] = useState('');
  const [newLocationName, setNewLocationName] = useState('Kurla West LBS Marg');
  const [newLat, setNewLat] = useState('19.0688');
  const [newLng, setNewLng] = useState('72.8797');
  const [newRadiusMeters, setNewRadiusMeters] = useState('1500');
  const [newAction, setNewAction] = useState('Avoid transit via low-lying roads. Follow official traffic diversions.');
  const [newDurationHours, setNewDurationHours] = useState('8');
  const [isPublishing, setIsPublishing] = useState(false);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) { setLocatingStatus('Geolocation is not supported by your browser.'); return; }
    setLocatingStatus('Requesting GPS permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setLocatingStatus(`Position locked: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`);
      },
      (err) => setLocatingStatus(`Location access denied: ${err.message}. You can manually filter alerts by ward.`),
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    try {
      setIsPublishing(true);
      await publishEmergencyAlert({
        title: newTitle.trim(), type: newType, severity: newSeverity,
        description: newDescription.trim(),
        affectedLocation: { name: newLocationName.trim(), lat: parseFloat(newLat) || 19.0760, lng: parseFloat(newLng) || 72.8777, radiusMeters: parseFloat(newRadiusMeters) || 1500, ward: 'Active Operational Zone' },
        recommendedAction: newAction.trim(), durationHours: parseFloat(newDurationHours) || 8
      } as any);
      setNewTitle(''); setNewDescription(''); setShowPublishModal(false);
    } catch { } finally { setIsPublishing(false); }
  };

  const filteredAlerts = alerts.filter(alert => {
    if (severityFilter !== 'all' && alert.severity !== severityFilter) return false;
    if (typeFilter !== 'all' && alert.type !== typeFilter) return false;
    return true;
  });

  const getSeverityStyle = (severity: AlertSeverity) => {
    switch (severity) {
      case 'critical': return { badge: <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-black bg-red-100 text-red-800 border border-red-200 animate-pulse"><AlertTriangle className="w-3 h-3 text-red-600" />CRITICAL EMERGENCY</span>, border: 'border-l-red-500', ring: 'ring-1 ring-red-300/40' };
      case 'high':     return { badge: <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-black bg-orange-100 text-orange-800 border border-orange-200"><AlertTriangle className="w-3 h-3 text-orange-600" />HIGH HAZARD</span>, border: 'border-l-orange-500', ring: '' };
      case 'medium':   return { badge: <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-black bg-sky-100 text-sky-800 border border-sky-200"><Radio className="w-3 h-3 text-sky-600" />ADVISORY</span>, border: 'border-l-sky-500', ring: '' };
      default:         return { badge: <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-black bg-emerald-100 text-emerald-800 border border-emerald-200"><CheckCircle2 className="w-3 h-3 text-emerald-600" />PUBLIC NOTICE</span>, border: 'border-l-emerald-500', ring: '' };
    }
  };

  const getTypeLabel = (type: AlertType) => {
    switch (type) {
      case 'severe_flood':         return 'Severe Flood Warning';
      case 'road_closure':         return 'Road Closure Barricade';
      case 'flood_warning':        return 'Catchment Inundation';
      case 'evacuation_advisory':  return 'Evacuation Directive';
      case 'shelter_notification': return 'Relief Shelter Active';
      default:                     return 'Emergency Alert';
    }
  };

  const inputCls = "w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-medium text-slate-800";

  return (
    <div className="space-y-5 pb-16">
      <DemonstrationBanner />

      {/* Page Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 uppercase">
                Disaster Broadcast System
              </span>
              <span className="text-[10px] font-mono text-slate-400 tracking-widest">MCGM RELAY GRID • MUMBAI</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none flex items-center gap-2 flex-wrap">
              <span>Emergency Alert Centre</span>
              {activeAlertsCount > 0 && (
                <span className="px-2.5 py-0.5 text-xs font-mono font-black rounded-full bg-red-500 text-white animate-pulse">
                  {activeAlertsCount} ACTIVE
                </span>
              )}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Official municipal flood warnings, road closure directives, and localized evacuation advisories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              onClick={() => setShowPreferencesModal(true)}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-card flex items-center space-x-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>Notification Settings</span>
            </button>
            {isAuthorizedResponder && (
              <button
                onClick={() => setShowPublishModal(true)}
                className="px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors shadow-card flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Broadcast Official Alert</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Proximity Radar Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-3.5">
            <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center flex-shrink-0">
              <Crosshair className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5 flex-wrap">
                Location-Based Alert Proximity Radar
                {userLocation && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
                    GPS LOCKED (Radius: {locationPreferences.alertRadiusKm} km)
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {userLocation ? (
                  nearbyAlerts.length > 0 ? (
                    <strong className="text-red-700 font-bold">
                      {nearbyAlerts.length} urgent flood alert(s) currently active within {locationPreferences.alertRadiusKm} km of your position.
                    </strong>
                  ) : (
                    <span className="text-emerald-800 font-bold">
                      0 active flood warnings detected within your current {locationPreferences.alertRadiusKm} km safety perimeter.
                    </span>
                  )
                ) : (
                  <span>Enable location access to receive automatic alerts when approaching flooded corridors or road barricades. DRISHTI never tracks you continuously without explicit permission.</span>
                )}
              </p>
              {locatingStatus && (
                <div className="text-[11px] font-mono text-sky-700 mt-1">{locatingStatus}</div>
              )}
            </div>
          </div>
          {!userLocation && (
            <button
              onClick={handleRequestLocation}
              className="px-4 py-2 text-xs font-black text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-card transition-colors flex items-center space-x-1.5 self-start sm:self-auto flex-shrink-0"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Enable GPS Proximity</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-card">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider mr-2 flex items-center gap-1 flex-shrink-0">
            <Filter className="w-3.5 h-3.5" /> Severity:
          </span>
          {['all', 'critical', 'high', 'medium', 'info'].map(sev => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex-shrink-0 ${
                severityFilter === sev
                  ? 'bg-[#101827] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 font-mono flex-shrink-0">
          Showing <strong className="text-slate-900">{filteredAlerts.length}</strong> of {alerts.length} alerts
        </div>
      </div>

      {/* Alert Cards Feed */}
      <div className="space-y-3.5">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200/90 p-8 shadow-card">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-base font-black text-slate-800">No Active Alerts In Selected Filter</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              There are no matching emergency warnings or road closure directives currently registered under this filter.
            </p>
          </div>
        ) : (
          filteredAlerts.map(alert => {
            const isCrit = alert.severity === 'critical';
            const isAcknowledged = alert.isAcknowledged;
            const { badge, border, ring } = getSeverityStyle(alert.severity);

            return (
              <div
                key={alert.alertId}
                className={`p-4 sm:p-5 rounded-2xl border border-l-4 bg-white shadow-card transition-all ${border} ${ring} ${isAcknowledged ? 'opacity-70 bg-slate-50/60' : ''}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2">
                    {badge}
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                      {getTypeLabel(alert.type)}
                    </span>
                    {alert.distanceFromUserMeters !== undefined && (
                      <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 border border-sky-200">
                        📍 {alert.distanceFromUserMeters < 1000
                          ? `${alert.distanceFromUserMeters}m away`
                          : `${(alert.distanceFromUserMeters / 1000).toFixed(1)} km away`}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-slate-500 font-mono flex-shrink-0">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </span>
                    <span className="text-[11px]">ID: {alert.alertId}</span>
                  </div>
                </div>

                <div className="mt-3">
                  <h3 className="text-base font-black text-slate-900 leading-snug">{alert.title}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">{alert.description}</p>
                </div>

                <div className="mt-3.5 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-start space-x-2.5">
                  <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-black text-amber-900 uppercase text-[10px] tracking-wider block">
                      Recommended Public Action:
                    </strong>
                    <div className="mt-0.5 leading-relaxed font-medium">{alert.recommendedAction}</div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-3 text-slate-500 text-[11px] font-mono">
                    <span className="flex items-center space-x-1 text-slate-700 font-bold">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{alert.affectedLocation.name}</span>
                    </span>
                    <span>• Source: {alert.source}</span>
                    {alert.affectedLocation.ward && (
                      <span className="px-1.5 py-0.5 rounded-lg bg-slate-100 text-slate-600">{alert.affectedLocation.ward}</span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    {isAcknowledged ? (
                      <span className="inline-flex items-center space-x-1 text-xs font-black text-emerald-700 font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5" /><span>Acknowledged</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => acknowledgeEmergencyAlert(alert.alertId)}
                        className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors font-mono"
                      >
                        Mark Read / Acknowledge
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notification Preferences Modal */}
      {showPreferencesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 border border-slate-200 shadow-command-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-sky-600" /> Notification Preferences
              </h3>
              <button onClick={() => setShowPreferencesModal(false)} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div>
                  <div className="font-bold text-slate-800">Location Proximity Radar</div>
                  <div className="text-[11px] text-slate-500">Filter alerts dynamically around current coordinates</div>
                </div>
                <input type="checkbox" checked={locationPreferences.enableLocationAlerts}
                  onChange={(e) => updateLocationPreferences({ enableLocationAlerts: e.target.checked })}
                  className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Alert Detection Radius</label>
                <select value={locationPreferences.alertRadiusKm}
                  onChange={(e) => updateLocationPreferences({ alertRadiusKm: Number(e.target.value) })}
                  className={inputCls}>
                  <option value={2}>2 Kilometers (Immediate Neighborhood)</option>
                  <option value={5}>5 Kilometers (Metropolitan Ward Corridor)</option>
                  <option value={10}>10 Kilometers (Regional Transit Radius)</option>
                  <option value={25}>25 Kilometers (Entire Mumbai Grid)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Minimum Alert Severity Threshold</label>
                <select value={locationPreferences.minSeverity}
                  onChange={(e) => updateLocationPreferences({ minSeverity: e.target.value as AlertSeverity })}
                  className={inputCls}>
                  <option value="low">All Alerts (Including public notices &amp; relief camp activations)</option>
                  <option value="medium">Medium &amp; Higher (Waterlogging &amp; advisories)</option>
                  <option value="high">High &amp; Critical Only (Impassable subways &amp; flash floods)</option>
                  <option value="critical">Critical Emergencies Only</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div>
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    {locationPreferences.enableSoundAlerts ? <Volume2 className="w-3.5 h-3.5 text-sky-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
                    Audible Tone on Critical Warning
                  </div>
                  <div className="text-[11px] text-slate-500">Chime when a critical red alert is received</div>
                </div>
                <input type="checkbox" checked={locationPreferences.enableSoundAlerts}
                  onChange={(e) => updateLocationPreferences({ enableSoundAlerts: e.target.checked })}
                  className="w-4 h-4 rounded text-sky-600 focus:ring-sky-500" />
              </div>
            </div>

            <button
              onClick={() => setShowPreferencesModal(false)}
              className="w-full py-2.5 bg-[#101827] hover:bg-slate-800 text-white font-black rounded-xl text-xs uppercase tracking-wider"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* Publish Alert Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <form onSubmit={handlePublishSubmit} className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 border border-slate-200 shadow-command-lg space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-red-100 text-red-800 border border-red-200">RESPONDER CONSOLE</span>
                <h3 className="text-base font-black text-slate-900 mt-1">Broadcast Official Emergency Alert</h3>
              </div>
              <button type="button" onClick={() => setShowPublishModal(false)} className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Alert Headline / Title *</label>
                <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. RED ALERT: Kurla Subway Inundated &amp; Impassable" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Alert Type *</label>
                  <select value={newType} onChange={(e) => setNewType(e.target.value as AlertType)} className={inputCls}>
                    <option value="flood_warning">Catchment Flood Warning</option>
                    <option value="severe_flood">Severe Inundation Alert</option>
                    <option value="road_closure">Road Closure Directive</option>
                    <option value="evacuation_advisory">Evacuation Advisory</option>
                    <option value="shelter_notification">Relief Shelter Notification</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Severity *</label>
                  <select value={newSeverity} onChange={(e) => setNewSeverity(e.target.value as AlertSeverity)} className={inputCls}>
                    <option value="critical">Critical (Red Emergency)</option>
                    <option value="high">High Hazard</option>
                    <option value="medium">Medium Advisory</option>
                    <option value="low">Low / Public Notice</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Detailed Situation Brief *</label>
                <textarea required rows={3} value={newDescription} onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide precise details of water depth, blockage extent, pumping operations, or emergency response dispatch..."
                  className={inputCls} />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Affected Location / Corridor *</label>
                <input type="text" required value={newLocationName} onChange={(e) => setNewLocationName(e.target.value)}
                  placeholder="e.g. Kurla Station Underpass (LBS Marg connector)" className={inputCls} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[{ label: 'Latitude', val: newLat, setter: setNewLat }, { label: 'Longitude', val: newLng, setter: setNewLng }, { label: 'Radius (m)', val: newRadiusMeters, setter: setNewRadiusMeters }].map(({ label, val, setter }) => (
                  <div key={label}>
                    <label className="block font-bold text-slate-700 mb-1.5">{label}</label>
                    <input type="text" value={val} onChange={(e) => setter(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-xl border border-slate-200 font-mono text-[11px] bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20" />
                  </div>
                ))}
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Recommended Citizen Action</label>
                <input type="text" value={newAction} onChange={(e) => setNewAction(e.target.value)}
                  placeholder="e.g. Divert via Eastern Express Highway elevated flyover." className={inputCls} />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Alert Validity (Hours)</label>
                <select value={newDurationHours} onChange={(e) => setNewDurationHours(e.target.value)} className={inputCls}>
                  <option value={4}>4 Hours</option>
                  <option value={8}>8 Hours</option>
                  <option value={12}>12 Hours</option>
                  <option value={24}>24 Hours</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2.5">
              <button type="button" onClick={() => setShowPublishModal(false)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700">
                Cancel
              </button>
              <button type="submit" disabled={isPublishing}
                className="px-5 py-2 text-xs font-black uppercase tracking-wider rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-card flex items-center space-x-1.5 disabled:opacity-50">
                <Send className="w-3.5 h-3.5" />
                <span>{isPublishing ? 'Broadcasting...' : 'Broadcast Alert'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
