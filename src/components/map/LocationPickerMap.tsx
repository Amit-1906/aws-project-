import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Crosshair, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { LocationCoordinates } from '../../types/incident';
import { geolocationService } from '../../services/api';

const pickerIcon = L.divIcon({
  html: `
    <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;">
      <div style="
        position: absolute;
        width: 34px;
        height: 34px;
        border-radius: 9999px;
        background-color: rgba(2, 132, 199, 0.25);
        border: 2px solid #0284C7;
        animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
      "></div>
      <div style="
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        background-color: #0284C7;
        border: 3px solid #ffffff;
        box-shadow: 0 4px 10px rgba(0,0,0,0.4);
      "></div>
    </div>
  `,
  className: 'custom-picker-icon',
  iconSize: [34, 34],
  iconAnchor: [17, 17]
});

// Map click listener hook component
const LocationMarkerListener: React.FC<{
  position: [number, number];
  onLocationChange: (lat: number, lng: number) => void;
}> = ({ position, onLocationChange }) => {
  useMapEvents({
    click(e) {
      onLocationChange(e.latlng.lat, e.latlng.lng);
    }
  });

  return <Marker position={position} icon={pickerIcon} />;
};

// Recenter helper
const MapCenterUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom(), { duration: 0.8 });
  }, [center, map]);
  return null;
};

interface LocationPickerMapProps {
  initialLat?: number;
  initialLng?: number;
  onLocationSelect: (coords: LocationCoordinates) => void;
  height?: string;
}

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
  initialLat = 19.0688,
  initialLng = 72.8797,
  onLocationSelect,
  height = '320px'
}) => {
  const [position, setPosition] = useState<[number, number]>([initialLat, initialLng]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [detectedAddress, setDetectedAddress] = useState<string>('');
  const [geoNotice, setGeoNotice] = useState<{ message: string; type: 'info' | 'error' | 'success' } | null>(null);

  const handleLocationChange = async (lat: number, lng: number) => {
    setPosition([lat, lng]);
    setIsReverseGeocoding(true);

    try {
      const geoResult = await geolocationService.reverseGeocode(lat, lng);
      setDetectedAddress(geoResult.address);
      onLocationSelect({
        lat,
        lng,
        city: geoResult.city || 'Mumbai',
        address: geoResult.address,
        landmark: geoResult.landmark,
        ward: geoResult.ward,
        zone: geoResult.zone
      });
      setGeoNotice({
        message: `Reverse geocoded: ${geoResult.address.slice(0, 50)}... (${geoResult.ward})`,
        type: 'success'
      });
    } catch {
      onLocationSelect({
        lat,
        lng,
        city: 'Mumbai',
        address: `Pinned Location (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E)`
      });
    } finally {
      setIsReverseGeocoding(false);
    }
  };

  const handleUseCurrentLocation = async () => {
    setIsDetecting(true);
    setGeoNotice({ message: 'Requesting browser GPS permission...', type: 'info' });

    try {
      const coords = await geolocationService.requestCurrentPosition();
      await handleLocationChange(coords.lat, coords.lng);
      setGeoNotice({
        message: `GPS location acquired: ${coords.lat.toFixed(4)}°N, ${coords.lng.toFixed(4)}°E`,
        type: 'success'
      });
    } catch (err: any) {
      setGeoNotice({
        message: err.message || 'GPS location denied or unavailable. Please click on the map to place a pin.',
        type: 'error'
      });
    } finally {
      setIsDetecting(false);
    }
  };

  return (
    <div className="relative rounded-xl border border-slate-200 overflow-hidden shadow-command bg-white">
      {/* Header bar */}
      <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-700 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-sky-600" />
          Click anywhere on map to position hazard pin
        </span>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isDetecting}
          className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 text-[11px] font-semibold transition-colors shadow-xs disabled:opacity-50"
        >
          {isDetecting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
          ) : (
            <Crosshair className="w-3.5 h-3.5 text-sky-600" />
          )}
          <span>{isDetecting ? 'Querying GPS...' : 'Use My GPS Location'}</span>
        </button>
      </div>

      {/* Map */}
      <div style={{ height }} className="relative z-10">
        <MapContainer
          center={position}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <MapCenterUpdater center={position} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarkerListener
            position={position}
            onLocationChange={handleLocationChange}
          />
        </MapContainer>

        {isReverseGeocoding && (
          <div className="absolute top-3 left-3 z-20 bg-slate-900/85 backdrop-blur-sm text-cyan-300 px-2.5 py-1 rounded text-[11px] font-mono flex items-center space-x-1.5 border border-slate-700 shadow-md">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>Resolving street & municipal ward...</span>
          </div>
        )}
      </div>

      {/* Footer Details */}
      <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-600">
        <div className="font-mono">
          <span>Lat: <strong className="text-slate-900">{position[0].toFixed(5)}°N</strong></span>
          <span className="mx-2">|</span>
          <span>Lng: <strong className="text-slate-900">{position[1].toFixed(5)}°E</strong></span>
        </div>

        {detectedAddress && (
          <span className="truncate max-w-sm text-slate-700 font-medium" title={detectedAddress}>
            📍 {detectedAddress}
          </span>
        )}
      </div>

      {/* Geo Notice */}
      {geoNotice && (
        <div className={`p-2 border-t text-[11px] flex items-center justify-between ${
          geoNotice.type === 'error' ? 'bg-red-50 text-red-800 border-red-200' :
          geoNotice.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
          'bg-sky-50 text-sky-800 border-sky-200'
        }`}>
          <div className="flex items-center space-x-1.5 truncate">
            {geoNotice.type === 'error' ? <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-red-600" /> :
             geoNotice.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0 text-emerald-600" /> :
             <Loader2 className="w-3.5 h-3.5 flex-shrink-0 animate-spin text-sky-600" />}
            <span className="truncate">{geoNotice.message}</span>
          </div>
          <button 
            type="button" 
            onClick={() => setGeoNotice(null)} 
            className="text-slate-400 hover:text-slate-700 ml-2 font-bold"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};
