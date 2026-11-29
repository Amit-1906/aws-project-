import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ShieldAlert, 
  Map, 
  LayoutDashboard, 
  AlertCircle, 
  Navigation, 
  BarChart3, 
  Activity,
  Cloud,
  CheckCircle2,
  Settings,
  Lock,
  UserCheck,
  X,
  Bell,
  Radio,
  Zap
} from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';

export const Navbar: React.FC = () => {
  const { 
    activeCount, 
    severityCounts, 
    isAwsMode, 
    setIsAwsMode, 
    apiEndpoint, 
    setApiEndpoint,
    isAuthorizedResponder,
    setIsAuthorizedResponder,
    activeAlertsCount 
  } = useIncidents();

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [tempEndpoint, setTempEndpoint] = useState(apiEndpoint);

  const navItems = [
    {
      to: '/',
      label: 'Command Center',
      icon: LayoutDashboard,
      badge: activeCount > 0 ? `${activeCount}` : undefined,
      badgeColor: 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
    },
    {
      to: '/map',
      label: 'Live Hazard Map',
      icon: Map,
      badge: severityCounts.critical > 0 ? `${severityCounts.critical} Crit` : undefined,
      badgeColor: 'bg-red-500/25 text-red-300 border border-red-500/40 animate-pulse'
    },
    {
      to: '/report',
      label: 'Report Hazard',
      icon: AlertCircle,
      highlight: true
    },
    {
      to: '/intelligence',
      label: 'Incident Management',
      icon: ShieldAlert,
    },
    {
      to: '/routes',
      label: 'Safe Route Explorer',
      icon: Navigation,
    },
    {
      to: '/alerts',
      label: 'Alert Centre',
      icon: Bell,
      badge: activeAlertsCount > 0 ? `${activeAlertsCount}` : undefined,
      badgeColor: 'bg-red-600 text-white shadow-xs'
    },
    {
      to: '/analytics',
      label: 'Analytics',
      icon: BarChart3,
    }
  ];

  const handleSaveEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    setApiEndpoint(tempEndpoint.trim());
    setShowConfigModal(false);
  };

  return (
    <>
      <header className="bg-[#101827] border-b border-[#1E293B] text-slate-100 sticky top-0 z-40 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.3)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo & Platform Title */}
            <div className="flex items-center space-x-3.5">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-[0_0_15px_rgba(14,165,233,0.4)]">
                <Activity className="w-5 h-5 animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-[#101827]"></span>
                </span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-black tracking-wider text-white font-mono">
                    DRISHTI<span className="text-sky-400 font-sans">.</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-sky-950/80 text-sky-400 border border-sky-800/70">
                    v3.5 • Enterprise Ops
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden xl:block font-medium tracking-wide">
                  AI Urban Flood Intelligence & Emergency Response Platform
                </p>
              </div>
            </div>

            {/* Navigation Links Desktop */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `
                    relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 flex items-center space-x-1.5
                    ${isActive 
                      ? 'bg-slate-800/90 text-white shadow-xs border border-slate-700/80' 
                      : item.highlight
                        ? 'bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 border border-sky-500/20'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    }
                  `}
                >
                  <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ml-1 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right Status Controls */}
            <div className="flex items-center space-x-2.5">
              {/* AWS Mode / Config Pill */}
              <button
                type="button"
                onClick={() => setShowConfigModal(true)}
                className={`hidden md:flex items-center space-x-2 px-2.5 py-1.5 rounded-lg border text-left transition-all ${
                  isAwsMode 
                    ? 'border-sky-500/40 bg-sky-950/30 hover:bg-sky-950/50' 
                    : 'border-slate-700 bg-slate-800/40 hover:bg-slate-800'
                }`}
                title="Configure Backend Architecture"
              >
                <div className="flex items-center space-x-1.5">
                  <span className={`w-2 h-2 rounded-full ${isAwsMode ? 'bg-sky-400 animate-pulse' : 'bg-amber-400'}`}></span>
                  <span className={`text-[11px] font-mono font-bold ${isAwsMode ? 'text-sky-300' : 'text-amber-300'}`}>
                    {isAwsMode ? 'AWS Live' : 'Local Demo'}
                  </span>
                </div>
                <Settings className="w-3.5 h-3.5 text-slate-400 hover:text-slate-200" />
              </button>

              {/* Responder Auth Badge */}
              <button
                type="button"
                onClick={() => setIsAuthorizedResponder(!isAuthorizedResponder)}
                className={`hidden sm:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-all ${
                  isAuthorizedResponder 
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80 shadow-xs' 
                    : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-slate-200'
                }`}
                title="Toggle Cognito Responder Verification Authority"
              >
                {isAuthorizedResponder ? <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                <span>{isAuthorizedResponder ? 'Responder' : 'Citizen'}</span>
              </button>

              {/* Report Emergency Primary Action Button */}
              <NavLink
                to="/report"
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white shadow-command transition-all border border-red-500/50 active:scale-98"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>+ Report Flood</span>
              </NavLink>
            </div>
          </div>

          {/* Mobile Navigation Sub-bar */}
          <div className="lg:hidden flex items-center space-x-1 overflow-x-auto py-2.5 border-t border-slate-800 scrollbar-none">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `
                  whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 flex-shrink-0
                  ${isActive 
                    ? 'bg-slate-800 text-sky-400 border border-slate-700' 
                    : 'text-slate-300 hover:bg-slate-800/50'
                  }
                `}
              >
                <item.icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      {/* AWS Backend Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center text-sky-600">
                  <Cloud className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  AWS Serverless Infrastructure Configuration
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Mode Toggle Switch */}
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block text-xs">Active Architecture Pipeline:</span>
                  <span className="text-[11px] text-slate-500">
                    {isAwsMode ? 'Connected to Amazon API Gateway + DynamoDB + S3 in ap-south-1' : 'Isolated local prototype with in-memory persistence'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAwsMode(!isAwsMode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all font-mono shadow-xs ${
                    isAwsMode 
                      ? 'bg-sky-600 text-white hover:bg-sky-700' 
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {isAwsMode ? 'AWS Live [ON]' : 'Local Demo [ON]'}
                </button>
              </div>

              {/* Endpoint Input */}
              <form onSubmit={handleSaveEndpoint} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Amazon API Gateway Stage URL:
                  </label>
                  <input
                    type="text"
                    value={tempEndpoint}
                    onChange={(e) => setTempEndpoint(e.target.value)}
                    placeholder="https://xxxxxxxx.execute-api.ap-south-1.amazonaws.com/dev"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono text-slate-800"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    CloudFormation Output Key: <code>ApiBaseUrl</code>.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-sky-50 border border-sky-100 text-[11px] text-sky-950 space-y-1">
                  <div className="font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                    <span>Configured AWS Stack: drishti-backend-dev (Mumbai ap-south-1)</span>
                  </div>
                  <ul className="text-[10px] text-sky-800 space-y-0.5 font-mono list-disc list-inside">
                    <li>DynamoDB: DrishtiIncidents-dev & DrishtiAlerts-dev</li>
                    <li>S3 Evidence: drishti-evidence-*-ap-south-1-dev</li>
                    <li>Cognito: drishti-user-pool-dev (Responders Group)</li>
                  </ul>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-command"
                  >
                    Save & Reconnect
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
