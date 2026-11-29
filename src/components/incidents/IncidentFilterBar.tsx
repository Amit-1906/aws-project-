import React from 'react';
import { Search, X, RotateCcw, Filter } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';
import { IncidentSeverity, IncidentCategory, IncidentStatus, VerificationStatus } from '../../types/incident';

export const IncidentFilterBar: React.FC = () => {
  const { filters, setFilters, filteredIncidents, incidents } = useIncidents();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, searchQuery: e.target.value }));
  };

  const handleSeverityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, severity: e.target.value as IncidentSeverity | 'all' }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, category: e.target.value as IncidentCategory | 'all' }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, status: e.target.value as IncidentStatus | 'all' }));
  };

  const handleVerificationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters(prev => ({ ...prev, verificationStatus: e.target.value as VerificationStatus | 'all' }));
  };

  const handleReset = () => {
    setFilters({
      searchQuery: '',
      severity: 'all',
      category: 'all',
      status: 'all',
      verificationStatus: 'all',
      ward: 'all'
    });
  };

  const hasActiveFilters = 
    filters.searchQuery !== '' || 
    filters.severity !== 'all' || 
    filters.category !== 'all' || 
    filters.status !== 'all' ||
    filters.verificationStatus !== 'all';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-card">
      <div className="flex flex-col md:flex-row md:items-center gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={handleSearchChange}
            placeholder="Search hazards by ID (e.g. INC-MUM-...), location, landmark, Ward (Kurla, Andheri, Dadar)..."
            className="w-full pl-10 pr-8 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 font-medium text-slate-800 transition-all"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Severity */}
          <select
            value={filters.severity}
            onChange={handleSeverityChange}
            aria-label="Filter by Severity"
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical Severity</option>
            <option value="high">High Severity</option>
            <option value="medium">Medium Severity</option>
            <option value="low">Low Severity</option>
          </select>

          {/* Category */}
          <select
            value={filters.category}
            onChange={handleCategoryChange}
            aria-label="Filter by Category"
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">All Categories</option>
            <option value="subway_submerged">Subway Submerged</option>
            <option value="waterlogging">Street Waterlogging</option>
            <option value="drainage_overflow">Drainage Overflow</option>
            <option value="traffic_disruption">Traffic Disruption</option>
            <option value="tree_fallen">Fallen Tree</option>
            <option value="culvert_blocked">Blocked Culvert</option>
          </select>

          {/* Verification Status */}
          <select
            value={filters.verificationStatus}
            onChange={handleVerificationChange}
            aria-label="Filter by Verification"
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          >
            <option value="all">All Verifications</option>
            <option value="verified">Verified Official</option>
            <option value="community_confirmed">Community Confirmed</option>
            <option value="ai_preliminary">AI Corroborated</option>
            <option value="unverified">Unverified</option>
          </select>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={handleReset}
              className="inline-flex items-center space-x-1 px-3 py-2 text-xs rounded-xl font-bold uppercase tracking-wider bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Status Metadata */}
      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <div>
          Showing <strong>{filteredIncidents.length}</strong> of <strong>{incidents.length}</strong> recorded incidents
        </div>
        {hasActiveFilters && (
          <span className="text-sky-600 font-semibold">Active Filter Applied</span>
        )}
      </div>
    </div>
  );
};
