import React, { useState } from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Clock, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  History, 
  Search, 
  Waves, 
  Eye, 
  Check, 
  ShieldCheck,
  Lock,
  RotateCcw,
  AlertOctagon,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { Incident, IncidentStatus, VerificationStatus, IncidentCategory, IncidentSeverity } from '../types/incident';
import { Badge } from '../components/common/Badge';
import { ConfidenceIndicator } from '../components/incidents/ConfidenceIndicator';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';

export const IncidentIntelligencePage: React.FC = () => {
  const { 
    incidents, 
    updateIncidentStatus, 
    updateVerificationStatus, 
    isAuthorizedResponder, 
    setIsAuthorizedResponder,
    resetDemonstrationData 
  } = useIncidents();

  const [searchIdQuery, setSearchIdQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [verificationFilter, setVerificationFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeIncidentId, setActiveIncidentId] = useState<string>(incidents[0]?.id || '');
  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const filteredList = incidents.filter(i => {
    if (searchIdQuery.trim()) {
      const q = searchIdQuery.toLowerCase().trim();
      if (!i.id.toLowerCase().includes(q) && !i.title.toLowerCase().includes(q) && !i.location.ward?.toLowerCase().includes(q)) return false;
    }
    if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
    if (severityFilter !== 'all' && i.severity !== severityFilter) return false;
    if (verificationFilter !== 'all' && i.verificationStatus !== verificationFilter) return false;
    if (statusFilter !== 'all' && i.status !== statusFilter) return false;
    return true;
  });

  const activeIncident = incidents.find(i => i.id === activeIncidentId) || filteredList[0] || incidents[0];

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!activeIncident) return;
    setIsUpdating(true);
    try { await updateIncidentStatus(activeIncident.id, newStatus, statusNote || undefined); setStatusNote(''); }
    finally { setIsUpdating(false); }
  };

  const handleVerificationChange = async (newStatus: VerificationStatus) => {
    if (!activeIncident) return;
    setIsUpdating(true);
    try { await updateVerificationStatus(activeIncident.id, newStatus, statusNote || undefined); setStatusNote(''); }
    finally { setIsUpdating(false); }
  };

  const handleResetFilters = () => {
    setSearchIdQuery(''); setCategoryFilter('all'); setSeverityFilter('all');
    setVerificationFilter('all'); setStatusFilter('all');
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });

  const severityRowColor = (sev: string) => {
    switch (sev) {
      case 'critical': return 'border-l-red-500';
      case 'high':     return 'border-l-orange-500';
      case 'medium':   return 'border-l-amber-400';
      default:         return 'border-l-cyan-400';
    }
  };

  return (
    <div className="space-y-5 pb-20">
      <DemonstrationBanner />

      {/* Page Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200 uppercase">
                Disaster Cell Management
              </span>
              <span className="text-[10px] font-mono text-slate-400 tracking-widest">
                INCIDENT REGISTRY &amp; AUDIT TRAILS
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
              Incident Management &amp; History
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Search incidents by ID, filter by category/severity/verification status, update operational lifecycle, and inspect tamper-evident audit trails.
            </p>
          </div>

          {/* Responder Mode Toggle */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 shadow-card flex items-center space-x-3 self-start sm:self-auto">
            <div className="flex items-center space-x-2">
              <ShieldCheck className={`w-5 h-5 ${isAuthorizedResponder ? 'text-emerald-600' : 'text-slate-400'}`} />
              <div className="text-xs">
                <span className="font-black text-slate-900 block">
                  {isAuthorizedResponder ? 'Responder Mode [SIMULATED]' : 'Citizen View Mode'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {isAuthorizedResponder ? 'Cognito: Responders Group' : 'Demo Read-Only'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAuthorizedResponder(!isAuthorizedResponder)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-colors ${
                isAuthorizedResponder
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
            >
              {isAuthorizedResponder ? 'Active' : 'Enable'}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchIdQuery}
              onChange={(e) => setSearchIdQuery(e.target.value)}
              placeholder="Search by ID, title, or ward..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
          </div>

          {[
            { value: categoryFilter, setter: setCategoryFilter, label: 'All Categories', options: [
              ['waterlogging','Waterlogging'],['subway_submerged','Subway Submerged'],
              ['drainage_overflow','Drainage Overflow'],['traffic_disruption','Traffic Disruption'],
              ['tree_fallen','Tree Fallen'],['culvert_blocked','Culvert Blocked']
            ]},
            { value: severityFilter, setter: setSeverityFilter, label: 'All Severities', options: [
              ['critical','Critical'],['high','High'],['medium','Medium'],['low','Low']
            ]},
            { value: verificationFilter, setter: setVerificationFilter, label: 'All Verification', options: [
              ['unverified','UNVERIFIED'],['under_review','Under Review'],
              ['verified','Verified'],['community_confirmed','Community Confirmed']
            ]}
          ].map(({ value, setter, label, options }) => (
            <select
              key={label}
              value={value}
              onChange={(e) => setter(e.target.value)}
              className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white font-medium"
            >
              <option value="all">{label}</option>
              {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ))}
        </div>

        {/* Status Pills + Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500 uppercase mr-1">Status:</span>
            {(['all', 'active', 'acknowledged', 'under_review', 'in_progress', 'resolved'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors ${
                  statusFilter === st
                    ? 'bg-[#101827] text-cyan-400'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'all' ? 'All' : st.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex items-center space-x-3">
            <span className="font-mono text-slate-500 text-[11px]">
              Found <strong className="text-slate-900">{filteredList.length}</strong> incidents
            </span>
            <button onClick={handleResetFilters} className="text-[11px] text-sky-600 hover:underline font-bold">
              Reset Filters
            </button>
            <button
              onClick={resetDemonstrationData}
              className="text-[11px] text-slate-400 hover:text-slate-600 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset Data
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Registry List (4) + Dossier (8) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* Left Registry List */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-card space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
            <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
              Incident List ({filteredList.length})
            </span>
            <span className="text-[10px] font-mono text-slate-400">Click to Inspect</span>
          </div>

          <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
            {filteredList.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No incidents match your search or filter criteria.
              </div>
            ) : (
              filteredList.map((inc) => {
                const isSelected = inc.id === activeIncident?.id;
                return (
                  <div
                    key={inc.id}
                    onClick={() => setActiveIncidentId(inc.id)}
                    className={`p-3 rounded-xl border border-l-4 cursor-pointer transition-all ${severityRowColor(inc.severity)} ${
                      isSelected
                        ? 'border-sky-400 bg-sky-50/60 ring-1 ring-sky-400 shadow-sm'
                        : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                      <span className="font-black text-slate-700">{inc.id}</span>
                      <div className="flex items-center space-x-1">
                        <span className={`px-1.5 rounded uppercase font-black text-[9px] ${
                          inc.severity === 'critical' ? 'bg-red-100 text-red-700' :
                          inc.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>{inc.severity}</span>
                        <span className={`px-1.5 rounded uppercase text-[9px] font-bold ${
                          inc.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' :
                          inc.status === 'acknowledged' ? 'bg-sky-100 text-sky-700' :
                          'bg-slate-200 text-slate-700'
                        }`}>{inc.status}</span>
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{inc.title}</h4>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="truncate max-w-[150px]">{inc.location.ward}</span>
                      <span className={`font-mono text-[9px] font-black ${
                        inc.verificationStatus === 'verified' ? 'text-emerald-700' :
                        inc.verificationStatus === 'unverified' ? 'text-amber-700' : 'text-slate-600'
                      }`}>{inc.verificationStatus.toUpperCase()}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Incident Dossier */}
        {activeIncident ? (
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 shadow-card space-y-6">

            {/* Dossier Header */}
            <div className={`flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b-2 ${severityRowColor(activeIncident.severity)} border-b-current`}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-[#101827] text-cyan-400">
                    {activeIncident.id}
                  </span>
                  <Badge variant={activeIncident.severity}>{activeIncident.severity.toUpperCase()}</Badge>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-lg font-black uppercase ${
                    activeIncident.verificationStatus === 'verified' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                    activeIncident.verificationStatus === 'under_review' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                    'bg-slate-200 text-slate-800 border border-slate-300'
                  }`}>{activeIncident.verificationStatus.replace('_', ' ')}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 font-black uppercase">
                    STATUS: {activeIncident.status.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="mt-2.5 text-xl font-black text-slate-900 leading-snug">{activeIncident.title}</h2>
              </div>
              <div className="text-right flex-shrink-0">
                <span className="text-[10px] font-mono text-slate-400 uppercase block">Confidence Score</span>
                <span className="font-mono text-2xl font-black text-emerald-600">{activeIncident.confidenceScore}%</span>
              </div>
            </div>

            {/* Duplicate Notice */}
            {activeIncident.isPotentialDuplicate && activeIncident.potentialDuplicates && activeIncident.potentialDuplicates.length > 0 && (
              <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-900 space-y-1">
                <div className="flex items-center space-x-1.5 font-black">
                  <AlertOctagon className="w-4 h-4 text-amber-600" />
                  <span>Potential Corroborating Duplicate Flagged</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  This report is in geographic proximity (~{activeIncident.potentialDuplicates[0].distanceMeters}m) to{' '}
                  <strong>{activeIncident.potentialDuplicates[0].incidentId}</strong>. Preserved independently for multi-source consensus.
                </p>
              </div>
            )}

            {/* Optical Evidence */}
            {activeIncident.imageUrl && (
              <div className="space-y-1.5">
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-sky-600" /> Optical Evidence Ingestion
                </span>
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video">
                  <img src={activeIncident.imageUrl} alt={activeIncident.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 bg-[#101827]/85 backdrop-blur-sm text-cyan-300 font-mono text-[10px] px-2 py-0.5 rounded-lg border border-slate-700/60">
                    S3 INGESTION • {activeIncident.location.ward}
                  </div>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">Detailed Incident Description</span>
              <p className="text-xs text-slate-700 leading-relaxed">{activeIncident.description}</p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                { label: 'Provisional Score', value: `${activeIncident.provisionalSeverityScore || 70}/100` },
                { label: 'Est. Water Depth', value: activeIncident.waterDepthEstimate || '30 – 50 cm' },
                { label: 'Occurred At', value: formatDate(activeIncident.occurredAt || activeIncident.reportedAt), small: true },
                { label: 'Reporter', value: activeIncident.reportedBy || 'Citizen', small: true }
              ].map(({ label, value, small }) => (
                <div key={label} className="p-3 rounded-xl border border-slate-100 bg-slate-50">
                  <span className="text-slate-500 block text-[10px] uppercase font-mono font-bold">{label}</span>
                  <span className={`${small ? 'text-xs font-bold' : 'text-base font-black font-mono'} text-slate-900 mt-0.5 block truncate`}>{value}</span>
                </div>
              ))}
            </div>

            {/* Location */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-white text-xs space-y-1">
              <span className="font-black text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-600" /> Geospatial Location
              </span>
              <p className="text-slate-700">{activeIncident.location.address}</p>
              <div className="flex flex-wrap gap-4 text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100">
                <span>Lat: <strong className="text-slate-900">{activeIncident.location.lat.toFixed(4)}° N</strong></span>
                <span>Lng: <strong className="text-slate-900">{activeIncident.location.lng.toFixed(4)}° E</strong></span>
                <span>Ward: <strong className="text-slate-900">{activeIncident.location.ward}</strong></span>
              </div>
            </div>

            {/* Audit History */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4 text-slate-600" /> Audit Trail &amp; State History (Tamper-evident logs)
              </span>
              <div className="relative pl-5 border-l-2 border-slate-200 space-y-3">
                {activeIncident.history.map((log) => (
                  <div key={log.id} className="relative text-xs">
                    <div className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-sky-600 border-2 border-white" />
                    <div className="font-black text-slate-900">{log.action}</div>
                    <div className="text-[11px] text-slate-500">{log.actor} • {formatDate(log.timestamp)}</div>
                    {log.notes && (
                      <p className="mt-1 text-slate-600 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100">{log.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Operational State Management */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-sky-600" /> Operational State Management
                </span>
                <span className="text-[11px] font-mono font-bold text-slate-500">
                  {isAuthorizedResponder ? 'Authorized Responder Access' : 'Demo Read-Only Mode'}
                </span>
              </div>

              {isAuthorizedResponder ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Add Dispatch / Verification Audit Note:</label>
                    <input
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="e.g. Zone 5 De-watering team dispatched with 500 GPM pump..."
                      className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider block font-mono">
                      Transition Operational Status:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { label: 'Acknowledge', status: 'acknowledged' as IncidentStatus, cls: 'border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100' },
                        { label: 'Under Review', status: 'under_review' as IncidentStatus, cls: 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100' },
                        { label: 'In Progress', status: 'in_progress' as IncidentStatus, cls: 'border-orange-300 bg-orange-50 text-orange-800 hover:bg-orange-100' },
                        { label: 'Resolve Hazard', status: 'resolved' as IncidentStatus, cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100' },
                      ].map(({ label, status, cls }) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(status)}
                          disabled={isUpdating || activeIncident.status === status}
                          className={`py-2 px-2 text-xs font-bold rounded-xl border ${cls} disabled:opacity-40 text-center transition-colors`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200">
                    <span className="text-[11px] text-slate-600">
                      Hazard Verification: <strong>{activeIncident.verificationStatus.toUpperCase()}</strong>
                    </span>
                    {activeIncident.verificationStatus !== 'verified' ? (
                      <button
                        onClick={() => handleVerificationChange('verified')}
                        disabled={isUpdating}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Official Verification</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleVerificationChange('under_review')}
                        disabled={isUpdating}
                        className="text-xs text-amber-700 hover:underline font-bold"
                      >
                        Re-open for Review
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-white rounded-xl text-xs text-slate-600 flex items-start space-x-2 border border-slate-200">
                  <Lock className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="font-black text-slate-800 block">Responder Role Required</span>
                    <span>To update incident lifecycle states or perform official verifications, enable <strong>Authorized Responder Simulation Mode</strong> in the top right.</span>
                  </div>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-12 text-center text-slate-400 text-xs shadow-card">
            Select an incident from the registry list to view its complete intelligence dossier.
          </div>
        )}

      </div>
    </div>
  );
};
