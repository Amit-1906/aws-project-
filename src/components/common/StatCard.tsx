import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'blue' | 'red' | 'orange' | 'amber' | 'cyan' | 'slate';
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendUp,
  color = 'blue',
  badge
}) => {
  const colorMap = {
    blue: {
      borderTop: 'border-t-sky-500',
      text: 'text-sky-700',
      badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
      iconContainer: 'bg-sky-50 text-sky-600 border border-sky-100',
    },
    red: {
      borderTop: 'border-t-red-500',
      text: 'text-red-700',
      badgeBg: 'bg-red-50 text-red-700 border-red-200',
      iconContainer: 'bg-red-50 text-red-600 border border-red-100',
    },
    orange: {
      borderTop: 'border-t-orange-500',
      text: 'text-orange-700',
      badgeBg: 'bg-orange-50 text-orange-700 border-orange-200',
      iconContainer: 'bg-orange-50 text-orange-600 border border-orange-100',
    },
    amber: {
      borderTop: 'border-t-amber-500',
      text: 'text-amber-700',
      badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
      iconContainer: 'bg-amber-50 text-amber-600 border border-amber-100',
    },
    cyan: {
      borderTop: 'border-t-cyan-500',
      text: 'text-cyan-700',
      badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      iconContainer: 'bg-cyan-50 text-cyan-600 border border-cyan-100',
    },
    slate: {
      borderTop: 'border-t-slate-400',
      text: 'text-slate-700',
      badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
      iconContainer: 'bg-slate-100 text-slate-700 border border-slate-200',
    }
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <div className={`rounded-xl border border-slate-200/90 border-t-2 ${scheme.borderTop} bg-white p-4 sm:p-4.5 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between`}>
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-sans">
            {title}
          </span>
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 shadow-xs ${scheme.iconContainer}`}>
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 tracking-tight">
            {value}
          </div>
          {badge && (
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${scheme.badgeBg}`}>
              {badge}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
        {subtitle && (
          <span className="text-slate-500 font-medium truncate">
            {subtitle}
          </span>
        )}
        {trend && (
          <span className={`font-mono font-bold flex-shrink-0 ${trendUp ? 'text-red-600' : 'text-emerald-600'}`}>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};
