import React from 'react';
import { Shield } from 'lucide-react';

export const MapLegend: React.FC = () => {
  return (
    <div className="bg-white/97 backdrop-blur-sm rounded-2xl border border-slate-200/90 p-3.5 shadow-card text-xs space-y-2.5">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <span className="font-bold text-slate-900 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-sky-600" />
          Map Legend
        </span>
        <span className="text-[10px] font-mono text-slate-400">OSM Live</span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center space-x-2.5">
          <div className="w-3.5 h-3.5 rounded-full bg-red-600 ring-2 ring-red-200 flex-shrink-0" />
          <span className="text-slate-700 text-[11px]">Critical (Water &gt; 3ft / Submerged)</span>
        </div>
        <div className="flex items-center space-x-2.5">
          <div className="w-3.5 h-3.5 rounded-full bg-orange-500 ring-2 ring-orange-200 flex-shrink-0" />
          <span className="text-slate-700 text-[11px]">High (Water 1.5 – 3ft / Heavy traffic)</span>
        </div>
        <div className="flex items-center space-x-2.5">
          <div className="w-3.5 h-3.5 rounded-full bg-amber-500 ring-2 ring-amber-200 flex-shrink-0" />
          <span className="text-slate-700 text-[11px]">Medium (Water &lt; 1.5ft / Drainage)</span>
        </div>
        <div className="flex items-center space-x-2.5">
          <div className="w-3.5 h-3.5 rounded-full bg-cyan-500 ring-2 ring-cyan-200 flex-shrink-0" />
          <span className="text-slate-700 text-[11px]">Low / Minor Obstruction</span>
        </div>
        <div className="flex items-center space-x-2.5 pt-1.5 border-t border-slate-100">
          <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 flex-shrink-0" />
          <span className="text-slate-700 text-[11px]">Officially Verified Hazard</span>
        </div>
      </div>

      <div className="pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 leading-snug">
        <span className="text-amber-700 font-bold">Note:</span>{' '}
        Road safety estimated from available reports and sensor telemetry.
      </div>
    </div>
  );
};
