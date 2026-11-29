import React, { useState } from 'react';
import { 
  Layers, 
  Filter, 
  MapPin, 
  Crosshair, 
  Search, 
  X, 
  ShieldAlert, 
  Compass, 
  List, 
  AlertTriangle 
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { IncidentMap } from '../components/map/IncidentMap';
import { MapLegend } from '../components/map/MapLegend';
import { IncidentFilterBar } from '../components/incidents/IncidentFilterBar';
import { IncidentCard } from '../components/incidents/IncidentCard';
import { IncidentDetailDrawer } from '../components/incidents/IncidentDetailDrawer';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';

export const LiveHazardMapPage: React.FC = () => {
  const { 
    filteredIncidents, 
    selectedIncident, 
    setSelectedIncident,
    filters,
    setFilters
  } = useIncidents();

  const [showMobileList, setShowMobileList] = useState(false);
  const [userCoord, setUserCoord] = useState<[number, number] | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }
    setGeoStatus('Requesting GPS permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoord([latitude, longitude]);
        setGeoStatus(`Located at ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`);
      },
      (err) => {
        setGeoStatus(`Location permission not granted: ${err.message}`);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-4 pb-12">
      <DemonstrationBanner compact />

      {/* Page Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 uppercase">
                Geospatial Situation Grid
              </span>
              <span className="text-[10px] font-mono text-slate-400 tracking-widest">
                OPENSTREETMAP TILE LAYER
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-black text-slate-900 tracking-tight leading-none">
              Live Urban Flood Hazard Map
            </h1>
            <p className="mt-1.5 text-xs text-slate-500">
              Real-time incident overlay on OSM. Click any marker to open the incident dossier.
            </p>
          </div>

          <div className="flex items-center space-x-2.5 flex-shrink-0">
            <button
              onClick={handleLocateUser}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-card"
            >
              <Crosshair className="w-4 h-4 text-sky-600" />
              <span>Locate Me</span>
            </button>

            <button
              onClick={() => setShowMobileList(!showMobileList)}
              className="lg:hidden inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#101827] text-white text-xs font-bold uppercase tracking-wider"
            >
              <List className="w-4 h-4" />
              <span>{showMobileList ? 'Show Map' : 'Show List'}</span>
            </button>
          </div>
        </div>
      </div>

      {geoStatus && (
        <div className="text-xs px-3.5 py-2 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 font-mono flex items-center justify-between shadow-card">
          <span>{geoStatus}</span>
          <button onClick={() => setGeoStatus(null)} className="text-sky-500 hover:text-sky-800 ml-3">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unified Filter Bar */}
      <IncidentFilterBar />

      {/* Main Map Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[640px]">
        {/* Left Side Incident List */}
        <div className={`
          lg:col-span-1 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card flex flex-col
          ${showMobileList ? 'block' : 'hidden lg:flex'}
        `}>
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-sky-600" />
              Incidents ({filteredIncidents.length})
            </span>
            <span className="text-[10px] font-mono text-slate-400">Click to focus</span>
          </div>

          <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 max-h-[580px] pr-1">
            {filteredIncidents.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No incidents match your selected filter criteria.
              </div>
            ) : (
              filteredIncidents.map((incident) => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  isSelected={selectedIncident?.id === incident.id}
                  onSelect={setSelectedIncident}
                  compact={true}
                />
              ))
            )}
          </div>
        </div>

        {/* Center/Right Map Canvas */}
        <div className={`
          lg:col-span-3 relative rounded-2xl overflow-hidden border border-slate-200/90 shadow-card-hover
          ${showMobileList ? 'hidden lg:block' : 'block'}
        `}>
          <IncidentMap
            incidents={filteredIncidents}
            selectedIncident={selectedIncident}
            onSelectIncident={setSelectedIncident}
            height="620px"
            center={userCoord || [19.0760, 72.8777]}
            zoom={userCoord ? 14 : 12}
          />

          {/* Floating Map Legend Overlay */}
          <div className="absolute bottom-4 left-4 z-20 max-w-xs hidden sm:block">
            <MapLegend />
          </div>

          {/* Demonstration Watermark */}
          <div className="absolute top-3 right-3 z-20 bg-[#101827]/85 backdrop-blur-sm text-cyan-300 px-2.5 py-1 rounded-lg text-[10px] font-mono border border-slate-700/60 pointer-events-none">
            [DEMONSTRATION GEOSPATIAL INTELLIGENCE]
          </div>
        </div>
      </div>

      {/* Incident Detail Drawer Modal */}
      <IncidentDetailDrawer
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
      />
    </div>
  );
};
