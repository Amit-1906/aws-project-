import React, { useState, useEffect, useMemo } from 'react';
import { 
  Navigation, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  Car, 
  Clock, 
  ArrowRight, 
  ShieldCheck, 
  HelpCircle,
  RotateCcw,
  Bike,
  Truck,
  Footprints,
  Info,
  Hospital,
  Home,
  AlertOctagon,
  Phone,
  Compass
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { RouteMap } from '../components/map/RouteMap';
import { MOCK_ROUTE_OPTIONS } from '../services/mock/mockRoutes';
import { MOCK_EMERGENCY_FACILITIES } from '../services/mock/mockFacilities';
import { SafeRouteOption } from '../types/route';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';
import { evaluateRouteRiskClient } from '../services/api/routeRiskService';

export const SafeRouteExplorerPage: React.FC = () => {
  const { incidents, roadClosures } = useIncidents();

  const [origin, setOrigin] = useState('IIT Bombay Main Gate, Powai');
  const [destination, setDestination] = useState('Dadar East / Hindmata Junction');
  const [transportMode, setTransportMode] = useState<'car' | 'two_wheeler' | 'emergency_vehicle' | 'pedestrian'>('car');
  
  const evaluatedRoutes = useMemo(() => {
    return MOCK_ROUTE_OPTIONS.map(baseRoute =>
      evaluateRouteRiskClient(baseRoute, incidents, roadClosures, MOCK_EMERGENCY_FACILITIES)
    );
  }, [incidents, roadClosures]);

  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-safe-2');
  const [isCalculating, setIsCalculating] = useState(false);

  const selectedRoute = evaluatedRoutes.find(r => r.id === selectedRouteId) || evaluatedRoutes[0];

  const handleRecalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculating(true);
    await new Promise(r => setTimeout(r, 450));
    setIsCalculating(false);
  };

  const setCorridorPreset = (from: string, to: string) => {
    setOrigin(from); setDestination(to);
  };

  const getRiskStyle = (level: SafeRouteOption['estimatedRiskLevel']) => {
    switch (level) {
      case 'low': return {
        badge: (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> SAFER ALTERNATIVE
          </span>
        ),
        border: 'border-l-emerald-500'
      };
      case 'impassable': return {
        badge: (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-red-100 text-red-800 border border-red-200">
            <AlertTriangle className="w-3 h-3 text-red-600" /> HIGH HAZARD / IMPASSABLE
          </span>
        ),
        border: 'border-l-red-500'
      };
      default: return {
        badge: (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-black px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" /> MODERATE CAUTION
          </span>
        ),
        border: 'border-l-amber-500'
      };
    }
  };

  return (
    <div className="space-y-5 pb-16">
      <DemonstrationBanner />

      {/* Page Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200 uppercase">
            Flood-Aware Safe Route Intelligence
          </span>
          <span className="text-[10px] font-mono text-slate-400 tracking-widest">
            HAZARD INTERSECTION &amp; ELEVATED DETOUR ENGINE
          </span>
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
          Safe Route Explorer
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
          Evaluates navigation trajectories against active submerged corridors and road closures to recommend lower-risk elevated bypasses.
        </p>
      </div>

      {/* Origin & Destination Form */}
      <form onSubmit={handleRecalculate} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Origin (Starting Point)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-medium text-slate-800"
                placeholder="Enter starting location..."
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[11px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" /> Destination (Target Area)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-sky-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 font-medium text-slate-800"
                placeholder="Enter destination location..."
              />
            </div>
          </div>
        </div>

        {/* Quick Corridor Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-black text-slate-500 uppercase">Corridor Presets:</span>
          {[
            { label: 'Powai ➔ Dadar (EEH Elevated)', from: 'IIT Bombay Main Gate, Powai', to: 'Dadar East / Hindmata Junction' },
            { label: 'Andheri ➔ Kurla (LBS Corridor)', from: 'Andheri West Station', to: 'Kurla West Junction' },
            { label: 'BKC ➔ Sion Circle', from: 'BKC G-Block Financial Center', to: 'Sion Circle' },
          ].map(({ label, from, to }) => (
            <button
              key={label}
              type="button"
              onClick={() => setCorridorPreset(from, to)}
              className="px-2.5 py-1 text-[11px] rounded-lg bg-slate-100 hover:bg-sky-100 hover:text-sky-800 text-slate-700 font-bold transition-colors"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Transport Modes & Compute */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl">
            {[
              { mode: 'car', icon: Car, label: 'Car / LMV' },
              { mode: 'two_wheeler', icon: Bike, label: 'Two-Wheeler' },
              { mode: 'emergency_vehicle', icon: Truck, label: 'Emergency Unit', iconCls: 'text-red-600' },
            ].map(({ mode, icon: Icon, label, iconCls }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTransportMode(mode as any)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center space-x-1.5 transition-all ${
                  transportMode === mode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${iconCls || ''}`} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isCalculating}
            className="px-5 py-2 text-xs font-black uppercase tracking-wider bg-sky-600 hover:bg-sky-700 text-white rounded-xl transition-colors flex items-center space-x-2 shadow-card disabled:opacity-50"
          >
            {isCalculating ? (
              <span>Evaluating Corridors...</span>
            ) : (
              <><RotateCcw className="w-3.5 h-3.5" /><span>Evaluate Safe Corridors</span></>
            )}
          </button>
        </div>
      </form>

      {/* Safety Disclaimer */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 shadow-card text-xs text-amber-900 flex items-start space-x-2.5">
        <Info className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-black uppercase text-[10px] tracking-wider text-amber-950">Official Safety Disclaimer: </strong>
          {' '}Transit corridors are classified as{' '}
          <strong>lower-risk alternatives based on currently available telemetry</strong>{' '}
          and citizen corroboration. No route can ever be guaranteed completely free of hazard during monsoon cloudbursts.
        </div>
      </div>

      {/* Map & Route Options */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Route Cards Column */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Evaluated Trajectories ({evaluatedRoutes.length})
            </h2>
            <span className="text-[11px] font-mono text-slate-500">
              Active Closures: {roadClosures.length}
            </span>
          </div>

          <div className="space-y-3">
            {evaluatedRoutes.map((route) => {
              const isSelected = route.id === selectedRouteId;
              const { badge, border } = getRiskStyle(route.estimatedRiskLevel);
              return (
                <div
                  key={route.id}
                  onClick={() => setSelectedRouteId(route.id)}
                  className={`p-4 rounded-2xl border border-l-4 bg-white cursor-pointer transition-all ${border} ${
                    isSelected
                      ? 'ring-2 ring-sky-400/40 shadow-card-hover'
                      : 'border-slate-200 hover:border-slate-300 shadow-card hover:shadow-card-hover'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    {badge}
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-mono font-black px-1.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                        Risk: {route.riskScore}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{route.distanceKm} km</span>
                    </div>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 leading-snug">{route.name}</h3>

                  <div className="mt-2 flex items-center space-x-4 text-xs text-slate-600">
                    <span className="flex items-center space-x-1 font-mono font-bold">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{route.durationMinutes} mins est.</span>
                    </span>
                    <span className="font-mono text-[11px]">
                      {route.intersectingHazards.length === 0 ? (
                        <span className="text-emerald-700 font-black">0 Hazards Intersected</span>
                      ) : (
                        <span className="text-red-700 font-black">{route.intersectingHazards.length} Hazards Intersected</span>
                      )}
                    </span>
                  </div>

                  {route.roadClosureImpacts && route.roadClosureImpacts.length > 0 && (
                    <div className="mt-2.5 p-2 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-900 font-bold flex items-center space-x-1.5">
                      <AlertOctagon className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                      <span>Barricaded: {route.roadClosureImpacts[0].roadName}</span>
                    </div>
                  )}

                  <div className={`mt-3 p-2.5 rounded-xl text-[11px] leading-relaxed border font-medium ${
                    route.isAlternativeRecommended
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : 'bg-red-50/70 border-red-200 text-red-950'
                  }`}>
                    {route.safetyCaveat}
                  </div>

                  {route.affectedRoadSegments.length > 0 && (
                    <div className="mt-2 text-[10px] text-slate-500 space-y-0.5 border-t border-slate-100 pt-2">
                      <span className="font-black text-slate-700 uppercase">Impacted Segments:</span>
                      {route.affectedRoadSegments.slice(0, 2).map((seg, idx) => (
                        <div key={idx} className="font-mono text-slate-600 truncate">• {seg}</div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Emergency Facilities */}
          {selectedRoute && (
            <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-card space-y-3">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Hospital className="w-4 h-4 text-sky-600" />
                Emergency Facilities Along Selected Corridor
              </h3>
              <p className="text-[11px] text-slate-500">Shelters &amp; medical centers accessible within 2 km of route coordinates:</p>
              <div className="space-y-2">
                {(selectedRoute.nearbyFacilities || MOCK_EMERGENCY_FACILITIES.slice(0, 2)).map(fac => (
                  <div key={fac.id} className="p-2.5 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-800">{fac.name}</div>
                      <div className="text-[10px] text-slate-500">{fac.address}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-lg uppercase font-black bg-sky-100 text-sky-800">
                        {fac.type}
                      </span>
                      <div className="text-[10px] font-mono text-slate-600 mt-0.5">{fac.contactNumber}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Map Column */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-slate-700 uppercase tracking-wider">Corridor Trajectory Map</span>
            <span className="text-[11px] font-mono text-slate-500">Active Selected: {selectedRoute?.name}</span>
          </div>
          <div className="rounded-2xl overflow-hidden border border-slate-200/90 shadow-card-hover">
            <RouteMap
              routes={evaluatedRoutes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={setSelectedRouteId}
              incidents={incidents}
              facilities={MOCK_EMERGENCY_FACILITIES}
              roadClosures={roadClosures}
              height="580px"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
