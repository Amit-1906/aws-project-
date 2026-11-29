import React from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Flame, 
  Droplets, 
  Radio, 
  Clock, 
  MapPin, 
  Activity, 
  TrendingUp, 
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Compass,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useIncidents } from '../context/IncidentContext';
import { StatCard } from '../components/common/StatCard';
import { IncidentCard } from '../components/incidents/IncidentCard';
import { IncidentMap } from '../components/map/IncidentMap';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_HOURLY_TRENDS } from '../services/mock/mockAnalytics';

export const CommandCenterPage: React.FC = () => {
  const { 
    incidents, 
    activeCount, 
    severityCounts, 
    weather, 
    isWeatherLoading,
    selectedIncident, 
    setSelectedIncident 
  } = useIncidents();

  const recentIncidents = incidents.slice(0, 4);

  return (
    <div className="space-y-6 pb-12">
      <DemonstrationBanner />

      {/* Main Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-card">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-900 text-sky-400 border border-slate-800">
              MUMBAI GRID
            </span>
            <span className="text-[11px] font-mono text-slate-500 font-medium">
              19.0760° N, 72.8777° E • DISASTER OPS CELL #14
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Disaster Operations Command Center
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-2xl">
            Real-time urban flood intelligence, multi-source sensor corroboration, and automated emergency transit corridor grid.
          </p>
        </div>

        {/* Live System Status Pill */}
        <div className="flex items-center space-x-3.5 bg-slate-50 p-3 rounded-xl border border-slate-200 shadow-xs self-start md:self-auto flex-shrink-0">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </div>
          <div className="text-xs">
            <div className="font-bold text-slate-900 font-mono tracking-tight">SYSTEM ACTIVE</div>
            <div className="text-[10px] text-slate-500 font-mono">Telemetry Relay #14</div>
          </div>
          <Link
            to="/report"
            className="ml-1 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white shadow-command transition-all border border-red-500/50"
          >
            + Report Flood
          </Link>
        </div>
      </div>

      {/* Stat Cards Overview Grid (5 columns) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        <StatCard
          title="Active Hazards"
          value={activeCount}
          subtitle="Impacting transit corridors"
          icon={Flame}
          color="blue"
          badge="LIVE FEED"
        />

        <StatCard
          title="Critical Submersion"
          value={severityCounts.critical}
          subtitle="Depth > 3ft (Impassable)"
          icon={AlertTriangle}
          color="red"
          badge="PRIORITY 1"
          trend="+2 in last hr"
          trendUp={true}
        />

        <StatCard
          title="High Severity"
          value={severityCounts.high}
          subtitle="Depth 1.5 - 3ft"
          icon={ShieldAlert}
          color="orange"
          badge="PRIORITY 2"
        />

        <StatCard
          title="Medium / Low"
          value={severityCounts.medium + severityCounts.low}
          subtitle="Drainage & Pooling"
          icon={Droplets}
          color="amber"
          badge="ADVISORY"
        />

        {/* 5th KPI Card: Rainfall Telemetry */}
        <div className="col-span-2 lg:col-span-1 rounded-xl border border-slate-200/90 border-t-2 border-t-cyan-500 bg-white p-4 sm:p-4.5 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-sans">
                Avg 1-Hr Rain
              </span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-cyan-50 text-cyan-600 border border-cyan-100 shadow-xs">
                <Droplets className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 tracking-tight">
                {weather ? `${weather.avgRainfall1HrMm} mm` : '36.4 mm'}
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider bg-cyan-50 text-cyan-700 border-cyan-200">
                AWS TELEMETRY
              </span>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 font-medium truncate">
            {weather?.sourceAttribution.slice(0, 32)}...
          </div>
        </div>
      </div>

      {/* Middle Section: Situational Map Preview + Live Weather & Rainfall Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Map Section (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-3.5 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-sky-600" />
                Live Situational Map Preview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pulsing rings denote confirmed and high-confidence submerged subways and low-lying transit basins.
              </p>
            </div>
            <Link
              to="/map"
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 border border-slate-200 transition-colors"
            >
              <span>Full Screen GIS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
            </Link>
          </div>

          <div className="flex-1 min-h-[420px] rounded-xl overflow-hidden border border-slate-200 shadow-xs">
            <IncidentMap
              incidents={incidents}
              selectedIncident={selectedIncident}
              onSelectIncident={setSelectedIncident}
              height="420px"
              zoom={12}
            />
          </div>
        </div>

        {/* Live Rainfall Telemetry Card (1 col) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Radio className="w-4 h-4 text-sky-600" />
                Rainfall Telemetry
              </h2>
              <span className="text-[11px] text-slate-500 font-medium">
                Automated Weather Stations (AWS)
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
              IMD & MCGM Feed
            </span>
          </div>

          {/* Current Condition Summary */}
          <div className="mt-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
            <div className="font-bold text-slate-900 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-600" />
              <span>{weather?.currentCondition || 'Heavy Monsoon Downpour'}</span>
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 flex justify-between font-mono">
              <span>Timestamp: <strong className="text-slate-800">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} IST</strong></span>
              <span>High Risk Wards: <strong className="text-red-600">{weather?.highRiskWardsCount || 5}</strong></span>
            </div>
          </div>

          {/* Stations List */}
          <div className="mt-3.5 flex-1 overflow-y-auto space-y-2.5 max-h-[300px] pr-1">
            {weather?.stations.map((st) => (
              <div 
                key={st.stationId} 
                className="p-3 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/70 text-xs transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-bold text-slate-800 text-[12px]">{st.stationName}</div>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">{st.ward}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-extrabold text-slate-900 text-sm">
                      {st.rainLast1HourMm} mm/h
                    </div>
                    <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                      st.status === 'extremely_heavy' ? 'bg-red-100 text-red-700 border border-red-200' :
                      st.status === 'very_heavy' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                      'bg-sky-100 text-sky-700 border border-sky-200'
                    }`}>
                      {st.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-200/50 flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>24h Total: {st.rainLast24HoursMm} mm</span>
                  <span>Station: {st.stationId}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3.5 pt-2.5 border-t border-slate-100 text-[10px] font-mono text-slate-400 text-center">
            [DEMONSTRATION WEATHER STREAM] • Updated every 5 mins
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Inundations Feed + Hourly Trend Sparkline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Hazards Stream (2 cols) */}
        <div className="lg:col-span-2 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                Recently Reported Hazards & Submersions
              </h2>
              <span className="text-xs text-slate-500">
                Sorted by most recent community and sensor verification
              </span>
            </div>
            <Link
              to="/intelligence"
              className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1"
            >
              <span>View All Registry</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {recentIncidents.map((incident) => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                isSelected={selectedIncident?.id === incident.id}
                onSelect={setSelectedIncident}
              />
            ))}
          </div>
        </div>

        {/* Hourly Incident & Rainfall Trends (1 col) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-sky-600" />
                Hourly Inundation Trends
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Incident volume vs Rainfall (mm)</p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-bold text-sky-600 hover:text-sky-700"
            >
              Details
            </Link>
          </div>

          <div className="h-52 w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_HOURLY_TRENDS}>
                <XAxis dataKey="timeLabel" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} width={25} />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#101827', 
                    borderRadius: '8px', 
                    border: '1px solid #1e293b', 
                    color: '#fff',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="reportedCount" 
                  stroke="#ef4444" 
                  strokeWidth={2.5} 
                  dot={{ r: 3 }}
                  name="Incidents" 
                />
                <Line 
                  type="monotone" 
                  dataKey="rainfallMm" 
                  stroke="#0ea5e9" 
                  strokeWidth={2} 
                  strokeDasharray="3 3"
                  dot={{ r: 2 }}
                  name="Rainfall (mm)" 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-around text-xs font-medium">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              <span className="text-slate-600">Reported Incidents</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-0.5 bg-sky-500"></span>
              <span className="text-slate-600">Rainfall (mm/h)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
