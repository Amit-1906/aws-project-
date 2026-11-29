import React, { useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, Circle, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import { SafeRouteOption } from '../../types/route';
import { Incident } from '../../types/incident';
import { EmergencyFacility } from '../../types/alert';
import { MOCK_EMERGENCY_FACILITIES } from '../../services/mock/mockFacilities';
import { Hospital, Home, AlertOctagon, Phone, ShieldAlert, CheckCircle2, AlertTriangle, Layers } from 'lucide-react';

const createOriginIcon = () => L.divIcon({
  html: `<div style="background-color:#10B981; width:24px; height:24px; border-radius:9999px; border:3px solid #ffffff; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:bold;">A</div>`,
  className: 'origin-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const createDestIcon = () => L.divIcon({
  html: `<div style="background-color:#0284C7; width:24px; height:24px; border-radius:9999px; border:3px solid #ffffff; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:bold;">B</div>`,
  className: 'dest-marker',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const createHazardIcon = () => L.divIcon({
  html: `<div style="background-color:#EF4444; width:20px; height:20px; border-radius:9999px; border:2px solid #ffffff; box-shadow:0 2px 5px rgba(239,68,68,0.5); display:flex; align-items:center; justify-content:center; color:white; font-size:10px; font-weight:bold;">!</div>`,
  className: 'route-hazard-marker',
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const createRoadClosureIcon = () => L.divIcon({
  html: `<div style="background-color:#DC2626; width:22px; height:22px; border-radius:6px; border:2px solid #ffffff; box-shadow:0 2px 6px rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:bold;">⛔</div>`,
  className: 'road-closure-marker',
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

const createFacilityIcon = (type: EmergencyFacility['type']) => {
  const bg = type === 'hospital' ? '#3B82F6' : type === 'shelter' ? '#10B981' : '#F59E0B';
  const symbol = type === 'hospital' ? '🏥' : type === 'shelter' ? '🏠' : '⛺';
  return L.divIcon({
    html: `<div style="background-color:${bg}; width:24px; height:24px; border-radius:9999px; border:2px solid #ffffff; box-shadow:0 2px 5px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; font-size:12px;">${symbol}</div>`,
    className: 'facility-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

interface RouteMapProps {
  routes: SafeRouteOption[];
  selectedRouteId: string;
  onSelectRoute: (id: string) => void;
  incidents: Incident[];
  facilities?: EmergencyFacility[];
  roadClosures?: { closureId: string; roadName: string; lat: number; lng: number; radiusMeters?: number }[];
  height?: string;
}

export const RouteMap: React.FC<RouteMapProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  incidents,
  facilities = MOCK_EMERGENCY_FACILITIES,
  roadClosures = [],
  height = '560px'
}) => {
  const center: [number, number] = [19.0760, 72.8777];
  const [showFacilities, setShowFacilities] = useState(true);
  const [showClosures, setShowClosures] = useState(true);

  return (
    <div className="relative w-full h-full rounded-xl border border-slate-200 overflow-hidden shadow-command" style={{ height }}>
      {/* Map Layer Controls floating bar */}
      <div className="absolute top-3 right-3 z-30 bg-white/95 backdrop-blur-xs p-2 rounded-lg border border-slate-200 shadow-command flex items-center space-x-3 text-xs">
        <label className="flex items-center space-x-1.5 cursor-pointer font-medium text-slate-700">
          <input
            type="checkbox"
            checked={showFacilities}
            onChange={(e) => setShowFacilities(e.target.checked)}
            className="rounded text-sky-600 focus:ring-sky-500 w-3.5 h-3.5"
          />
          <span>Shelters & Hospitals</span>
        </label>

        <label className="flex items-center space-x-1.5 cursor-pointer font-medium text-slate-700">
          <input
            type="checkbox"
            checked={showClosures}
            onChange={(e) => setShowClosures(e.target.checked)}
            className="rounded text-red-600 focus:ring-red-500 w-3.5 h-3.5"
          />
          <span>Road Closures</span>
        </label>
      </div>

      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Incidents Hazard Circles on background */}
        {incidents.map(inc => (
          <Circle
            key={`route-inc-${inc.id}`}
            center={[inc.location.lat, inc.location.lng]}
            radius={inc.affectedRadiusMeters || 150}
            pathOptions={{
              color: inc.severity === 'critical' ? '#EF4444' : '#F97316',
              fillColor: inc.severity === 'critical' ? '#EF4444' : '#F97316',
              fillOpacity: 0.18,
              weight: 1
            }}
          >
            <Popup>
              <div className="p-1 space-y-1 text-xs">
                <div className="font-bold text-slate-900">{inc.title}</div>
                <div className="text-[11px] text-slate-600">Severity: <span className="font-semibold uppercase text-red-600">{inc.severity}</span></div>
                <div className="text-[11px] text-slate-500">{inc.location.address}</div>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Confirmed Road Closures */}
        {showClosures && roadClosures.map(rc => (
          <React.Fragment key={`rc-${rc.closureId}`}>
            <Marker position={[rc.lat, rc.lng]} icon={createRoadClosureIcon()}>
              <Popup>
                <div className="p-1 space-y-1 text-xs">
                  <div className="font-bold text-red-700 flex items-center gap-1">
                    <span>⛔ CONFIRMED ROAD CLOSURE</span>
                  </div>
                  <div className="font-semibold text-slate-800">{rc.roadName}</div>
                  <div className="text-[11px] text-slate-500">Corridor barricaded due to severe waterlogging or submerged subway gates.</div>
                </div>
              </Popup>
            </Marker>
            <Circle
              center={[rc.lat, rc.lng]}
              radius={rc.radiusMeters || 150}
              pathOptions={{
                color: '#DC2626',
                fillColor: '#DC2626',
                fillOpacity: 0.25,
                weight: 2,
                dashArray: '4, 4'
              }}
            />
          </React.Fragment>
        ))}

        {/* Emergency Facilities (Shelters & Hospitals) */}
        {showFacilities && facilities.map(fac => (
          <Marker
            key={`fac-${fac.id}`}
            position={[fac.lat, fac.lng]}
            icon={createFacilityIcon(fac.type)}
          >
            <Popup>
              <div className="p-1.5 space-y-1.5 text-xs max-w-xs">
                <div className="flex items-center justify-between gap-2 border-b pb-1">
                  <span className="font-bold text-slate-900 leading-tight">{fac.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-semibold bg-sky-100 text-sky-800">
                    {fac.type}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600">{fac.address}</div>
                {fac.capacity && (
                  <div className="text-[11px] text-slate-500 flex justify-between">
                    <span>Capacity: <strong>{fac.capacity}</strong></span>
                    <span>Occupancy: <strong>{fac.currentOccupancy || 0}</strong></span>
                  </div>
                )}
                <div className="text-[11px] font-mono text-slate-700 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-emerald-600" />
                  <span>{fac.contactNumber}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Polylines for each route option */}
        {routes.map(route => {
          const isSelected = route.id === selectedRouteId;
          const isSafe = route.isAlternativeRecommended;
          const isDanger = route.estimatedRiskLevel === 'impassable';

          const color = isSafe ? '#10B981' : isDanger ? '#EF4444' : '#F59E0B';
          const weight = isSelected ? 6 : 3.5;
          const opacity = isSelected ? 0.95 : 0.45;

          return (
            <React.Fragment key={route.id}>
              <Polyline
                positions={route.pathCoordinates}
                pathOptions={{
                  color,
                  weight,
                  opacity,
                  dashArray: isDanger ? '8, 8' : undefined
                }}
                eventHandlers={{
                  click: () => onSelectRoute(route.id)
                }}
              />

              {/* Waypoint markers for endpoints */}
              {route.pathCoordinates.length > 0 && isSelected && (
                <>
                  <Marker position={route.pathCoordinates[0]} icon={createOriginIcon()}>
                    <Popup>
                      <div className="text-xs font-semibold p-1">Route Origin: Start Point</div>
                    </Popup>
                  </Marker>
                  <Marker position={route.pathCoordinates[route.pathCoordinates.length - 1]} icon={createDestIcon()}>
                    <Popup>
                      <div className="text-xs font-semibold p-1">Route Destination: Target Area</div>
                    </Popup>
                  </Marker>
                </>
              )}

              {/* Intersecting Hazards on Selected Route */}
              {isSelected && route.intersectingHazards.map((h, idx) => (
                <Marker
                  key={`hazard-pin-${idx}`}
                  position={route.pathCoordinates[Math.min(idx + 2, route.pathCoordinates.length - 1)]}
                  icon={createHazardIcon()}
                >
                  <Popup>
                    <div className="p-1 space-y-1 text-xs max-w-xs">
                      <div className="font-bold text-red-600 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Intersecting Flood Threat</span>
                      </div>
                      <div className="font-semibold text-slate-800">{h.title}</div>
                      <div className="text-[11px] text-slate-600 leading-relaxed">{h.riskImpactDescription}</div>
                      <div className="text-[10px] font-mono text-slate-500">Proximity: {h.distanceFromRouteMeters}m from trajectory</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};
