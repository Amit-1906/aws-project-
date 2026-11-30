import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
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
  Menu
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
      <header className="bg-[#101827] border-b border-[#1E293B] text-slate-100 sticky top-0 z-40 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.3)] w-full">
        <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            
            {/* Brand Logo & Platform Title */}
            <Link to="/" className="flex items-center space-x-3 flex-shrink-0 group">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-[0_0_15px_rgba(14,165,233,0.4)] flex-shrink-0 transition-transform group-hover:scale-102">
                <Activity className="w-5 h-5 animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border-2 border-[#101827]"></span>
                </span>
              </div>
              <div className="flex flex-col justify-center">
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-black tracking-wider text-white font-mono leading-none">
                    DRISHTI<span className="text-sky-400 font-sans">.</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-sky-950/80 text-sky-400 border border-sky-800/70 leading-none">
                    v3.5 • Enterprise Ops
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden 2xl:block font-medium tracking-wide mt-0.5 truncate max-w-xs">
                  AI Urban Flood Intelligence & Emergency Response Platform
                </p>
              </div>
            </Link>

            {/* Desktop Navigation Links (>= xl) */}
            <nav className="hidden xl:flex items-center space-x-1 2xl:space-x-1.5 flex-1 justify-center px-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `
                    whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 flex items-center space-x-1.5 flex-shrink-0
                    ${isActive 
                      ? 'bg-slate-800/95 text-white shadow-xs border border-slate-700/80' 
                      : item.highlight
                        ? 'bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 border border-sky-500/20'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }
                  `}
                >
                  <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full inline-flex items-center justify-center leading-none ml-1.5 flex-shrink-0 ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right Status Controls */}
            <div className="flex items-center space-x-2 sm:space-x-2.5 flex-shrink-0">
              {/* AWS Mode / Config Button */}
              <button
                type="button"
                onClick={() => setShowConfigModal(true)}
                className={`hidden md:flex items-center space-x-2 h-9 px-2.5 sm:px-3 rounded-lg border text-left transition-all flex-shrink-0 ${
                  isAwsMode 
                    ? 'border-sky-500/40 bg-sky-950/40 hover:bg-sky-950/60 text-sky-300' 
                    : 'border-slate-700/80 bg-slate-800/50 hover:bg-slate-800 text-amber-300'
                }`}
                title="Configure Backend Architecture"
              >
                <div className="flex items-center space-x-1.5">
                  <span className={`w-2 h-2 rounded-full ${isAwsMode ? 'bg-sky-400 animate-pulse' : 'bg-amber-400'}`}></span>
                  <span className="text-[11px] font-mono font-bold whitespace-nowrap">
                    {isAwsMode ? 'AWS Live' : 'Local Demo'}
                  </span>
                </div>
                <Settings className="w-3.5 h-3.5 text-slate-400 hover:text-slate-200" />
              </button>

              {/* Responder Auth Badge */}
              <button
                type="button"
                onClick={() => setIsAuthorizedResponder(!isAuthorizedResponder)}
                className={`hidden sm:flex items-center space-x-1.5 h-9 px-2.5 sm:px-3 rounded-lg text-[11px] font-mono font-bold border transition-all flex-shrink-0 ${
                  isAuthorizedResponder 
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80 shadow-xs' 
                    : 'bg-slate-800/50 text-slate-300 border-slate-700/80 hover:bg-slate-800 hover:text-white'
                }`}
                title="Toggle Cognito Responder Verification Authority"
              >
                {isAuthorizedResponder ? (
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span className="whitespace-nowrap">{isAuthorizedResponder ? 'Responder' : 'Citizen'}</span>
              </button>

              {/* Report Emergency Primary Action Button */}
              <NavLink
                to="/report"
                className="inline-flex items-center justify-center space-x-1.5 h-9 px-3 sm:px-3.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-600 hover:bg-red-700 text-white shadow-command transition-all border border-red-500/50 active:scale-98 flex-shrink-0 whitespace-nowrap"
              >
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>+ Report Flood</span>
              </NavLink>

              {/* Mobile / Tablet Menu Button (< xl) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden h-9 w-9 rounded-lg border border-slate-700/80 bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors flex-shrink-0"
                aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-white" /> : <Menu className="w-5 h-5 text-slate-300" />}
              </button>
            </div>
          </div>

          {/* Quick Sub-Navigation Bar for Tablets and Mobile (< xl) */}
          <div className="xl:hidden flex items-center space-x-1.5 overflow-x-auto py-2 border-t border-slate-800/80 scrollbar-none">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `
                  whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 flex-shrink-0 transition-colors
                  ${isActive 
                    ? 'bg-slate-800 text-sky-400 border border-slate-700 font-semibold' 
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }
                `}
              >
                <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full inline-flex items-center justify-center leading-none ml-1 ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Responsive Mobile / Tablet Dropdown Drawer (< xl) */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#101827] border-b border-slate-800 px-4 py-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 shadow-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => `
                    px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors
                    ${isActive 
                      ? 'bg-slate-800 text-sky-400 border border-slate-700' 
                      : 'text-slate-300 hover:bg-slate-800/50 hover:text-white border border-transparent'
                    }
                  `}
                >
                  <div className="flex items-center space-x-2.5">
                    <item.icon className="w-4 h-4 text-sky-400 flex-shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>

            {/* Quick Mode Switches inside Mobile Drawer */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsAwsMode(!isAwsMode);
                }}
                className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 py-2 px-3 rounded-lg border text-xs font-mono font-bold transition-all ${
                  isAwsMode 
                    ? 'border-sky-500/40 bg-sky-950/40 text-sky-300' 
                    : 'border-slate-700 bg-slate-800/60 text-amber-300'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isAwsMode ? 'bg-sky-400 animate-pulse' : 'bg-amber-400'}`}></span>
                <span>{isAwsMode ? 'Mode: AWS Live' : 'Mode: Local Demo'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsAuthorizedResponder(!isAuthorizedResponder);
                }}
                className={`flex-1 min-w-[140px] flex items-center justify-center space-x-2 py-2 px-3 rounded-lg border text-xs font-mono font-bold transition-all ${
                  isAuthorizedResponder 
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80' 
                    : 'bg-slate-800/60 text-slate-300 border-slate-700'
                }`}
              >
                {isAuthorizedResponder ? <UserCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                <span>{isAuthorizedResponder ? 'Role: Responder' : 'Role: Citizen'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowConfigModal(true);
                }}
                className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg border border-slate-700 bg-slate-800/40 text-slate-300 hover:text-white text-xs font-medium"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Configure Cloud Endpoints</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* AWS Backend Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-100 flex items-center justify-center text-sky-600">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    Cloud Backend Configuration
                  </h3>
                  <p className="text-[11px] text-slate-500">AWS Serverless &amp; Local Demo Architecture</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Mode Toggle Switch */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-slate-900 block text-xs">Active Architecture Pipeline:</span>
                  <span className="text-[11px] text-slate-500 leading-snug">
                    {isAwsMode ? 'Connected to Amazon API Gateway + DynamoDB + S3 in ap-south-1' : 'Isolated local prototype with in-memory persistence'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAwsMode(!isAwsMode)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all font-mono shadow-xs flex-shrink-0 ${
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
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Amazon API Gateway Stage URL / Path:
                  </label>
                  <input
                    type="text"
                    value={tempEndpoint}
                    onChange={(e) => setTempEndpoint(e.target.value)}
                    placeholder="https://xxxxxxxx.execute-api.ap-south-1.amazonaws.com/dev or /api"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono text-slate-800"
                  />
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">
                    CloudFormation Output Key: <code>ApiBaseUrl</code>. On Vercel: <code>/api</code>.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-[11px] text-sky-950 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                    <span>Configured AWS Stack: drishti-backend-dev (Mumbai ap-south-1)</span>
                  </div>
                  <ul className="text-[10px] text-sky-800 space-y-0.5 font-mono list-disc list-inside">
                    <li>DynamoDB: DrishtiIncidents-dev &amp; DrishtiAlerts-dev</li>
                    <li>S3 Evidence: drishti-evidence-*-ap-south-1-dev</li>
                    <li>Cognito: drishti-user-pool-dev (Responders Group)</li>
                  </ul>
                </div>

                <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-sky-600 hover:bg-sky-700 text-white rounded-xl shadow-command transition-colors"
                  >
                    Save &amp; Reconnect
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
