import React from 'react';
import { ShieldCheck, HelpCircle } from 'lucide-react';

interface ConfidenceIndicatorProps {
  score: number; // 0 - 100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const ConfidenceIndicator: React.FC<ConfidenceIndicatorProps> = ({
  score,
  size = 'md',
  showLabel = true
}) => {
  const getConfidenceLevel = (val: number) => {
    if (val >= 90) return { label: 'High Confidence', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500' };
    if (val >= 75) return { label: 'Moderate Confidence', color: 'text-sky-700 bg-sky-50 border-sky-200', bar: 'bg-sky-500' };
    if (val >= 50) return { label: 'Preliminary', color: 'text-amber-700 bg-amber-50 border-amber-200', bar: 'bg-amber-500' };
    return { label: 'Low / Unverified', color: 'text-red-700 bg-red-50 border-red-200', bar: 'bg-red-500' };
  };

  const level = getConfidenceLevel(score);

  if (size === 'sm') {
    return (
      <div className="flex items-center space-x-1.5" title={`AI Confidence: ${score}% based on visual & multi-source evidence`}>
        <div className="w-12 bg-slate-200 h-1.5 rounded-full overflow-hidden">
          <div className={`h-full ${level.bar}`} style={{ width: `${score}%` }}></div>
        </div>
        <span className="font-mono text-[10px] font-semibold text-slate-700">{score}%</span>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border p-2.5 ${level.color}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1.5">
          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-wider">{level.label}</span>
        </div>
        <span className="font-mono text-xs font-bold">{score}% Confidence</span>
      </div>

      <div className="mt-2 w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ${level.bar}`} 
          style={{ width: `${score}%` }}
        />
      </div>

      {showLabel && (
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
          <span className="flex items-center gap-1">
            <HelpCircle className="w-3 h-3 text-slate-400" />
            Derived via Bedrock Vision & Cross-Report Consensus
          </span>
          <span className="font-mono text-[10px]">Estimated</span>
        </div>
      )}
    </div>
  );
};
