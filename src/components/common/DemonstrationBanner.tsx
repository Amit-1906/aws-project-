import React from 'react';
import { AlertTriangle, Info, Cloud, Database, HardDrive, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';

interface DemonstrationBannerProps {
  compact?: boolean;
}

export const DemonstrationBanner: React.FC<DemonstrationBannerProps> = ({ compact = false }) => {
  const { isAwsMode, setIsAwsMode, apiEndpoint, isAuthorizedResponder } = useIncidents();

  if (isAwsMode) {
    return (
      <aside aria-label="AWS Live Mode Banner" className="bg-slate-900 border-b border-cyan-800/60 px-4 py-2 text-xs text-slate-100 shadow-command">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-700">
                AWS SERVERLESS LIVE BACKEND
              </span>
              <span className="font-mono text-[11px] text-slate-300 truncate max-w-md" title={apiEndpoint}>
                API: {apiEndpoint}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-[11px] font-mono">
            <span className="hidden sm:inline text-cyan-400">
              [DynamoDB + S3 Direct PUT + Cognito RBAC]
            </span>
            <button
              type="button"
              onClick={() => setIsAwsMode(false)}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[10px] font-semibold transition-colors"
            >
              Switch to Local Demo
            </button>
          </div>
        </div>
      </aside>
    );
  }

  if (compact) {
    return (
      <aside aria-label="Demo Mode Banner" className="bg-amber-500/10 border-b border-amber-500/20 px-3 py-1 text-xs text-amber-900 flex items-center justify-between font-mono">
        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500 text-white tracking-wide uppercase">
            Local Demo Mode
          </span>
          <span className="truncate">
            Simulated demonstration telemetry for IIT Bombay Hackathon.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsAwsMode(true)}
          className="text-[10px] text-sky-700 hover:underline font-semibold"
        >
          Enable AWS Mode
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="Demonstration Mode Banner" className="bg-gradient-to-r from-amber-50 via-amber-100/60 to-amber-50 border-b border-amber-300/60 px-4 py-2.5 text-xs text-amber-900 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5">
          <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-800 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
          <div className="leading-snug">
            <span className="font-semibold uppercase tracking-wider text-[11px] bg-amber-200/80 text-amber-900 px-1.5 py-0.5 rounded mr-2 border border-amber-300/80">
              Local Demonstration Mode
            </span>
            <span>
              All flood depth estimates, camera imagery, and rainfall observations are <strong>simulated demonstration records</strong> for Mumbai.
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-3 text-[11px] self-end md:self-auto font-mono">
          <button
            type="button"
            onClick={() => setIsAwsMode(true)}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 font-semibold shadow-xs transition-colors"
          >
            <Cloud className="w-3 h-3 text-cyan-400" />
            <span>Switch to Real AWS Mode</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
