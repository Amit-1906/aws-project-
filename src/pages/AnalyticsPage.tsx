import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  ShieldAlert, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  Activity, 
  Layers,
  Flame,
  Droplets,
  Calendar
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { 
  MOCK_WARD_STATS, 
  MOCK_SEVERITY_METRICS, 
  MOCK_CATEGORY_METRICS, 
  MOCK_HOURLY_TRENDS, 
  MOCK_RESPONSE_STATS 
} from '../services/mock/mockAnalytics';
import { StatCard } from '../components/common/StatCard';
import { DemonstrationBanner } from '../components/common/DemonstrationBanner';

export const AnalyticsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'today' | '24h' | '7d'>('24h');

  const SEVERITY_COLORS = ['#EF4444', '#F97316', '#F59E0B', '#06B6D4'];

  const tooltipStyle = {
    backgroundColor: '#0f172a',
    borderRadius: '10px',
    border: 'none',
    color: '#fff',
    fontSize: '12px'
  };

  return (
    <div className="space-y-5 pb-16">
      <DemonstrationBanner />

      {/* Page Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold tracking-widest px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200 uppercase">
                Disaster Cell Metrics
              </span>
              <span className="text-[10px] font-mono text-slate-400 tracking-widest">AGGREGATED FLOOD TELEMETRY</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
              City Flood Intelligence Analytics
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              Spatial distribution, severity ratios, hourly inundation velocity, and disaster response KPIs.
            </p>
          </div>

          {/* Time Filter Pills */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
            {(['today', '24h', '7d'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  timeRange === range
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {range === 'today' ? 'Current Shift' : range === '24h' ? 'Last 24 Hours' : 'Last 7 Days'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg Dispatch Latency"
          value={`${MOCK_RESPONSE_STATS.averageResponseTimeMinutes} min`}
          subtitle="From report to field unit assignment"
          icon={Clock}
          color="cyan"
          trend="-3.2 min vs baseline"
        />
        <StatCard
          title="Resolution Rate"
          value={`${MOCK_RESPONSE_STATS.resolutionRatePercent}%`}
          subtitle="Inundations cleared / pumped"
          icon={CheckCircle2}
          color="blue"
          trend="Target: > 70%"
        />
        <StatCard
          title="Active Response Units"
          value={MOCK_RESPONSE_STATS.activeResponseUnits}
          subtitle="De-watering pumps & rescue crews"
          icon={Activity}
          color="orange"
          badge="DEPLOYED"
        />
        <StatCard
          title="Alerts Dispatched"
          value={MOCK_RESPONSE_STATS.alertsDispatchedCount.toLocaleString()}
          subtitle="Via Amazon SNS emergency broadcast"
          icon={ShieldAlert}
          color="red"
          badge="SNS ACTIVE"
        />
      </div>

      {/* Charts Row 1: Hourly Trends + Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Hourly Trend Line Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-600" />
                Hourly Inundations vs Precipitation Rate
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hourly correlation between rainfall spikes and flood report surges
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600">
              IMD + Citizen Feeds
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_HOURLY_TRENDS} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timeLabel" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} width={30} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend />
                <Line type="monotone" dataKey="reportedCount" stroke="#ef4444" strokeWidth={2.5} name="Reports Ingested" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="rainfallMm" stroke="#0284c7" strokeWidth={2} strokeDasharray="4 4" name="Rainfall (mm/h)" dot={{ r: 3 }} />
                <Line type="monotone" dataKey="resolvedCount" stroke="#10b981" strokeWidth={2} name="Resolved" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Breakdown Donut */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="mb-2">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-600" />
              Severity Ratio Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Distribution across active incidents</p>
          </div>

          <div className="h-52 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_SEVERITY_METRICS}
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={75} paddingAngle={4}
                  dataKey="count"
                >
                  {MOCK_SEVERITY_METRICS.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[index % SEVERITY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-slate-100 text-xs">
            {MOCK_SEVERITY_METRICS.map((metric, idx) => (
              <div key={metric.severity} className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: SEVERITY_COLORS[idx] }} />
                <span className="text-slate-600 truncate">{metric.label}:</span>
                <strong className="text-slate-900 font-mono">{metric.count}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Category + Ward Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Bar Chart */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="mb-4">
            <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600" /> Incidents by Hazard Category
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Breakdown of reported flood mechanisms</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_CATEGORY_METRICS} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis dataKey="label" type="category" stroke="#94a3b8" fontSize={10} tickLine={false} width={110} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#0284c7" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ward Vulnerability Table */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600" /> Municipal Ward Vulnerability Matrix
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Ranked by composite inundation risk score</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400">8 Municipal Wards Monitored</span>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider font-black text-[10px]">
                  <th className="py-2.5 px-3">Ward / Zone</th>
                  <th className="py-2.5 px-2 text-center">Total</th>
                  <th className="py-2.5 px-2 text-center text-red-600">Crit</th>
                  <th className="py-2.5 px-2 text-center text-orange-600">High</th>
                  <th className="py-2.5 px-2 text-center text-amber-600">Med</th>
                  <th className="py-2.5 px-2 text-center">Active</th>
                  <th className="py-2.5 px-3 text-right">Risk Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MOCK_WARD_STATS.map((ws) => (
                  <tr key={ws.ward} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      <div>{ws.ward}</div>
                      <div className="text-[10px] text-slate-400 font-mono font-normal">{ws.zone}</div>
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono font-black text-slate-800">{ws.totalIncidents}</td>
                    <td className="py-2.5 px-2 text-center font-mono text-red-600 font-black">{ws.critical}</td>
                    <td className="py-2.5 px-2 text-center font-mono text-orange-600 font-black">{ws.high}</td>
                    <td className="py-2.5 px-2 text-center font-mono text-amber-600 font-bold">{ws.medium}</td>
                    <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-700">{ws.activeCount}</td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      <span className={`inline-block px-2 py-0.5 rounded-lg text-[10px] font-black ${
                        ws.riskScore >= 85 ? 'bg-red-100 text-red-700' :
                        ws.riskScore >= 70 ? 'bg-orange-100 text-orange-700' :
                        'bg-sky-100 text-sky-700'
                      }`}>
                        {ws.riskScore} / 100
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
