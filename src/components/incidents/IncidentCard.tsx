import React from 'react';
import { 
  MapPin, 
  Clock, 
  Users, 
  ChevronRight, 
  Waves
} from 'lucide-react';
import { Incident } from '../../types/incident';
import { Badge } from '../common/Badge';
import { ConfidenceIndicator } from './ConfidenceIndicator';

interface IncidentCardProps {
  incident: Incident;
  isSelected?: boolean;
  onSelect: (incident: Incident) => void;
  compact?: boolean;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({
  incident,
  isSelected = false,
  onSelect,
  compact = false
}) => {
  const getSeverityBadge = (severity: Incident['severity']) => {
    switch (severity) {
      case 'critical':
        return <Badge variant="critical" pulse>CRITICAL</Badge>;
      case 'high':
        return <Badge variant="high">HIGH</Badge>;
      case 'medium':
        return <Badge variant="medium">MEDIUM</Badge>;
      case 'low':
        return <Badge variant="low">LOW</Badge>;
    }
  };

  const getStatusBadge = (status: Incident['status']) => {
    switch (status) {
      case 'active':
        return <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">ACTIVE</span>;
      case 'acknowledged':
        return <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">ACKNOWLEDGED</span>;
      case 'under_review':
        return <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">UNDER REVIEW</span>;
      case 'in_progress':
        return <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-200">IN PROGRESS</span>;
      case 'resolved':
        return <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">RESOLVED</span>;
      case 'investigating':
        return <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">INVESTIGATING</span>;
    }
  };

  const formatTimeAgo = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const severityBorder = {
    critical: 'border-l-4 border-l-red-500',
    high: 'border-l-4 border-l-orange-500',
    medium: 'border-l-4 border-l-amber-500',
    low: 'border-l-4 border-l-sky-500'
  }[incident.severity] || 'border-l-4 border-l-slate-400';

  return (
    <div
      onClick={() => onSelect(incident)}
      className={`group relative rounded-xl border bg-white p-4 cursor-pointer transition-all duration-150 ${severityBorder} ${
        isSelected 
          ? 'border-sky-500 ring-2 ring-sky-500/20 shadow-command-md' 
          : 'border-slate-200 hover:border-slate-300 shadow-card hover:shadow-card-hover'
      }`}
    >
      {/* Demonstration tag & Status */}
      <div className="flex items-center justify-between gap-1.5 mb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {getSeverityBadge(incident.severity)}
          {getStatusBadge(incident.status)}
        </div>
        <span className="text-[10px] font-mono text-slate-400 font-semibold">
          {incident.id}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-600 line-clamp-1 transition-colors">
        {incident.title}
      </h3>

      {/* Location */}
      <div className="mt-1 flex items-center space-x-1 text-xs text-slate-500">
        <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span className="truncate font-medium text-slate-700">{incident.location.address || incident.location.landmark}</span>
        <span className="font-mono text-[11px] text-slate-400">({incident.location.ward})</span>
      </div>

      {/* Depth & Confidence Info */}
      <div className="mt-2.5 py-2 px-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-1.5 text-slate-700">
          <Waves className="w-3.5 h-3.5 text-sky-600" />
          <span className="font-semibold text-[11px] text-slate-500 uppercase">Est. Depth:</span>
          <span className="font-mono font-bold text-slate-900">{incident.waterDepthEstimate || '30 - 50 cm'}</span>
        </div>

        <ConfidenceIndicator score={incident.confidenceScore} size="sm" />
      </div>

      {/* Description Snippet */}
      {!compact && (
        <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {incident.description}
        </p>
      )}

      {/* Footer Info */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-1">
            <Clock className="w-3 h-3 text-slate-400" />
            <span className="font-mono">{formatTimeAgo(incident.occurredAt || incident.reportedAt)}</span>
          </span>
          <span className="flex items-center space-x-1">
            <Users className="w-3 h-3 text-slate-400" />
            <span className="font-mono font-medium">{incident.supportingReportsCount} reports</span>
          </span>
        </div>

        <div className="flex items-center text-xs font-bold text-sky-600 group-hover:translate-x-0.5 transition-transform">
          <span>Inspect</span>
          <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
        </div>
      </div>
    </div>
  );
};
