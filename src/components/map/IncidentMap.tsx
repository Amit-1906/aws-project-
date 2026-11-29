import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Incident } from '../../types/incident';
import { useIncidents } from '../../context/IncidentContext';
import { MapPin, Navigation, Waves, Users, Eye } from 'lucide-react';
import { Badge } from '../common/Badge';

// Helper to center/fly map to selected incident or user location
const MapController: React.FC<{ center?: [number, number]; zoom?: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom || 14, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
};

// Custom Marker DivIcon factory
const createIncidentIcon = (severity: Incident['severity'], isSelected: boolean) => {
  const colorMap = {
    critical: { bg: '#EF4444', ring: 'rgba(239, 68, 68, 0.4)', pulse: 'pulse-critical' },
    high: { bg: '#F97316', ring: 'rgba(249, 115, 22, 0.4)', pulse: 'pulse-high' },
    medium: { bg: '#F59E0B', ring: 'rgba(245, 158, 11, 0.3)', pulse: '' },
    low: { bg: '#06B6D4', ring: 'rgba(6, 182, 212, 0.3)', pulse: '' }
  };

  const style = colorMap[severity] || colorMap.medium;
  const size = isSelected ? 36 : 28;
  const innerSize = isSelected ? 18 : 14;

  const html = `
    <div style="position: relative; width: ${size}px; height: ${size}px; display: flex; align-items: center; justify-content: center;">
      <div class="${style.pulse}" style="
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 9999px;
        background-color: ${style.ring};
        border: 2px solid ${style.bg};
      "></div>
      <div style="
        width: ${innerSize}px;
        height: ${innerSize}px;
        border-radius: 9999px;
        background-color: ${style.bg};
        border: 2px solid #ffffff;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-marker-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
};

interface IncidentMapProps {
  incidents: Incident[];
  selectedIncident?: Incident | null;
  onSelectIncident?: (incident: Incident) => void;
  height?: string;
  zoom?: number;
  center?: [number, number];
}

export const IncidentMap: React.FC<IncidentMapProps> = ({
  incidents,
  selectedIncident,
  onSelectIncident,
  height = '100%',
  zoom = 12,
  center = [19.0760, 72.8777] // Mumbai center coordinates
}) => {
  const mapCenter: [number, number] = selectedIncident 
    ? [selectedIncident.location.lat, selectedIncident.location.lng] 
    : center;

  return (
    <div className="relative w-full h-full min-h-[400px] overflow-hidden rounded-xl border border-slate-200 shadow-command" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
        className="z-10"
      >
        <MapController center={mapCenter} zoom={selectedIncident ? 14 : zoom} />

        {/* High performance OpenStreetMap Carto tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* Hazard Incident Markers and buffer circles */}
        {incidents.map((incident) => {
          const isSelected = selectedIncident?.id === incident.id;
          const icon = createIncidentIcon(incident.severity, isSelected);

          const circleColor = 
            incident.severity === 'critical' ? '#EF4444' :
            incident.severity === 'high' ? '#F97316' :
            incident.severity === 'medium' ? '#F59E0B' : '#06B6D4';

          return (
            <React.Fragment key={incident.id}>
              {/* Impact Radius Circle */}
              <Circle
                center={[incident.location.lat, incident.location.lng]}
                radius={incident.affectedRadiusMeters}
                pathOptions={{
                  color: circleColor,
                  fillColor: circleColor,
                  fillOpacity: isSelected ? 0.22 : 0.10,
                  weight: isSelected ? 2 : 1,
                  dashArray: incident.verificationStatus === 'verified' ? undefined : '4, 4'
                }}
              />

              {/* Interactive Marker */}
              <Marker
                position={[incident.location.lat, incident.location.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => {
                    if (onSelectIncident) {
                      onSelectIncident(incident);
                    }
                  }
                }}
              >
                <Popup className="drishti-popup" maxWidth={300}>
                  <div className="p-1 text-slate-800">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {incident.id}
                      </span>
                      <span className={`text-[10px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded ${
                        incident.severity === 'critical' ? 'bg-red-100 text-red-700' :
                        incident.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {incident.severity}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 leading-snug">
                      {incident.title}
                    </h4>

                    <div className="mt-1 text-[11px] text-slate-500 flex items-center space-x-1">
                      <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{incident.location.address || incident.location.landmark}</span>
                    </div>

                    <div className="mt-2 py-1 px-2 rounded bg-slate-50 border border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">Est. Depth:</span>
                      <span className="font-mono font-bold text-slate-900">{incident.waterDepthEstimate || '30-50 cm'}</span>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-emerald-600 font-semibold">
                        {incident.confidenceScore}% Confidence
                      </span>
                      {onSelectIncident && (
                        <button
                          onClick={() => onSelectIncident(incident)}
                          className="px-2 py-1 bg-sky-600 text-white text-[11px] font-medium rounded hover:bg-sky-700 transition-colors"
                        >
                          Details
                        </button>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};
