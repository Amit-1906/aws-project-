import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  CheckCircle2, 
  History, 
  Sparkles, 
  ShieldCheck, 
  Lock,
  AlertOctagon,
  Eye,
  Clock
} from 'lucide-react';
import { Incident, IncidentStatus, VerificationStatus } from '../../types/incident';
import { Badge } from '../common/Badge';
import { ConfidenceIndicator } from './ConfidenceIndicator';
import { useIncidents } from '../../context/IncidentContext';

interface IncidentDetailDrawerProps {
  incident: Incident | null;
  onClose: () => void;
}

export const IncidentDetailDrawer: React.FC<IncidentDetailDrawerProps> = ({
  incident,
  onClose
}) => {
  const { 
    updateIncidentStatus, 
    updateVerificationStatus,
    isAuthorizedResponder, 
    setIsAuthorizedResponder,
    roadClosures,
    toggleRoadClosure
  } = useIncidents();

  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  if (!incident) return null;

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    setIsUpdating(true);
    try {
      await updateIncidentStatus(incident.id, newStatus, statusNote || undefined);
      setStatusNote('');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleVerificationChange = async (newStatus: VerificationStatus) => {
    setIsUpdating(true);
    try {
      await updateVerificationStatus(incident.id, newStatus, statusNote || undefined);
      setStatusNote('');
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-xl bg-white shadow-2xl border-l border-slate-200/90 flex flex-col transform transition-all duration-300 ease-in-out">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-700/60 bg-[#101827] text-white flex items-start justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700 font-bold">
              {incident.id}
            </span>
            <span className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded font-semibold ${
              incident.verificationStatus === 'verified' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
              incident.verificationStatus === 'under_review' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
              'bg-slate-800 text-slate-400 border border-slate-700'
            }`}>
              {incident.verificationStatus.replace('_', ' ').toUpperCase()}
            </span>
          </div>
          <h2 className="mt-2 text-base sm:text-lg font-bold text-white leading-snug">
            {incident.title}
          </h2>
        </div>

        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {/* Duplicate Banner if flagged */}
        {incident.isPotentialDuplicate && incident.potentialDuplicates && incident.potentialDuplicates.length > 0 && (
          <div className="p-3 rounded-lg border border-amber-300 bg-amber-50/90 text-xs text-amber-950 space-y-1">
            <div className="flex items-center space-x-1.5 font-bold">
              <AlertOctagon className="w-4 h-4 text-amber-600" />
              <span>Potential Duplicate Flagged</span>
            </div>
            <p className="text-[11px] text-amber-800">
              Matched near {incident.potentialDuplicates[0].incidentId} ({incident.potentialDuplicates[0].distanceMeters}m distance). Preserved as independent corroboration.
            </p>
          </div>
        )}

        {/* Evidence Photo Preview */}
        {incident.imageUrl && (
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video group">
            <img 
              src={incident.imageUrl} 
              alt={incident.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3.5">
              <div className="text-white text-xs">
                <span className="font-mono text-[10px] text-cyan-300 block font-semibold">OPTICAL EVIDENCE (S3 / LOCAL STORE)</span>
                <span className="text-slate-200">{incident.location.landmark || incident.location.address}</span>
              </div>
            </div>
          </div>
        )}

        {/* Hazard Metrics Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block font-mono">Provisional Score</span>
            <div className="mt-1 text-base font-bold font-mono text-slate-900">
              {incident.provisionalSeverityScore || 70} / 100
            </div>
          </div>

          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block font-mono">Est. Depth</span>
            <div className="mt-1 text-base font-bold font-mono text-slate-900 truncate">
              {incident.waterDepthEstimate || '30 - 50 cm'}
            </div>
          </div>

          <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block font-mono">Impact Radius</span>
            <div className="mt-1 text-base font-bold font-mono text-slate-900">
              ~{incident.affectedRadiusMeters} m
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-1">
          <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">Description</span>
          <p className="text-xs text-slate-700 leading-relaxed">
            {incident.description}
          </p>
        </div>

        {/* Bedrock AI Confidence Assessment */}
        <div className="space-y-2">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-900">
            <Sparkles className="w-4 h-4 text-cyan-600" />
            <span>DRISHTI Hazard Confidence Score</span>
          </div>
          <ConfidenceIndicator score={incident.confidenceScore} />
        </div>

        {/* Location Details */}
        <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-1.5 text-xs">
          <div className="flex items-center space-x-1.5 font-semibold text-slate-900">
            <MapPin className="w-3.5 h-3.5 text-sky-600" />
            <span>Geospatial Location</span>
          </div>
          <p className="text-slate-700">{incident.location.address}</p>
          <div className="flex flex-wrap gap-3 text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
            <span>Lat: <strong className="text-slate-900">{incident.location.lat.toFixed(4)}°</strong></span>
            <span>Lng: <strong className="text-slate-900">{incident.location.lng.toFixed(4)}°</strong></span>
            <span>Ward: <strong className="text-slate-900">{incident.location.ward}</strong></span>
          </div>
        </div>

        {/* Reporter info */}
        <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-500 text-[10px] block font-mono">REPORTED BY</span>
            <span className="font-semibold text-slate-900">{incident.reportedBy || 'Citizen Contributor'}</span>
          </div>
          <div className="text-right">
            <span className="text-slate-500 text-[10px] block font-mono">OCCURRED AT</span>
            <span className="text-slate-800 text-[11px]">{formatDate(incident.occurredAt || incident.reportedAt)}</span>
          </div>
        </div>

        {/* Audit History Timeline */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <History className="w-4 h-4 text-slate-600" />
            <span>Audit Trail & State History</span>
          </span>

          <div className="space-y-2 relative pl-4 border-l-2 border-slate-200">
            {incident.history.map((log) => (
              <div key={log.id} className="relative text-xs">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-sky-500 border-2 border-white"></div>
                <div className="font-semibold text-slate-900">{log.action}</div>
                <div className="text-[11px] text-slate-500">{log.actor} • {formatDate(log.timestamp)}</div>
                {log.notes && (
                  <div className="mt-1 text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded border border-slate-200/60">
                    {log.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Responder Actions Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
        {/* Responder Permission Bar */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs">
          <div className="flex items-center space-x-1.5">
            <ShieldCheck className={`w-4 h-4 ${isAuthorizedResponder ? 'text-emerald-600' : 'text-slate-400'}`} />
            <span className="font-semibold text-slate-800">
              {isAuthorizedResponder ? 'Responder Mode Active' : 'Citizen View Mode'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAuthorizedResponder(!isAuthorizedResponder)}
            className="text-[11px] text-sky-600 hover:text-sky-800 font-semibold underline"
          >
            {isAuthorizedResponder ? 'Switch to Citizen View' : 'Enable Responder Simulation'}
          </button>
        </div>

        {/* Optional Action Note */}
        {isAuthorizedResponder ? (
          <>
            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Add optional responder note (e.g. Pump #3 deployed)..."
              className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />

            {/* Status Update Buttons: Acknowledged, Under Review, In Progress, Resolved */}
            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={() => handleStatusChange('acknowledged')}
                disabled={isUpdating || incident.status === 'acknowledged'}
                className="py-1.5 px-1 text-[11px] font-semibold rounded border border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 disabled:opacity-40 text-center"
              >
                Acknowledge
              </button>
              <button
                onClick={() => handleStatusChange('under_review')}
                disabled={isUpdating || incident.status === 'under_review'}
                className="py-1.5 px-1 text-[11px] font-semibold rounded border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-40 text-center"
              >
                Under Review
              </button>
              <button
                onClick={() => handleStatusChange('in_progress')}
                disabled={isUpdating || incident.status === 'in_progress'}
                className="py-1.5 px-1 text-[11px] font-semibold rounded border border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100 disabled:opacity-40 text-center"
              >
                In Progress
              </button>
              <button
                onClick={() => handleStatusChange('resolved')}
                disabled={isUpdating || incident.status === 'resolved'}
                className="py-1.5 px-1 text-[11px] font-semibold rounded border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 disabled:opacity-40 text-center"
              >
                Resolve
              </button>
            </div>

            {/* Verification Button */}
            {incident.verificationStatus !== 'verified' && (
              <button
                onClick={() => handleVerificationChange('verified')}
                disabled={isUpdating}
                className="w-full py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Officially Verified</span>
              </button>
            )}

            {/* Road Closure Directive Toggle */}
            {(() => {
              const isClosed = roadClosures.some(c => c.closureId === `close-${incident.id}`);
              return (
                <button
                  type="button"
                  onClick={() => toggleRoadClosure(
                    `close-${incident.id}`,
                    incident.location.address || incident.title,
                    incident.location.lat,
                    incident.location.lng,
                    !isClosed
                  )}
                  className={`w-full py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-colors border ${
                    isClosed
                      ? 'bg-red-600 hover:bg-red-700 text-white border-red-700 shadow-xs'
                      : 'bg-white hover:bg-slate-50 text-red-700 border-red-300'
                  }`}
                >
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>{isClosed ? '⛔ ROAD BARRICADED (CLICK TO REOPEN)' : 'BARRIER: FLAG AS CLOSED ROAD'}</span>
                </button>
              );
            })()}
          </>
        ) : (
          <div className="p-2.5 rounded bg-slate-100 text-slate-600 text-[11px] flex items-center space-x-2">
            <Lock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>Responder authorization required to modify incident status. Enable Responder Simulation Mode above.</span>
          </div>
        )}
      </div>
    </div>
  );
};
