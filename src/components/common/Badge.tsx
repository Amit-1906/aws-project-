import React from 'react';

export type BadgeVariant = 'critical' | 'high' | 'medium' | 'low' | 'verified' | 'unverified' | 'default' | 'cyan';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ 
  variant = 'default', 
  children, 
  size = 'md',
  pulse = false 
}) => {
  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs';

  const variantMap: Record<BadgeVariant, string> = {
    critical: 'bg-red-50 text-red-700 border-red-200 font-semibold',
    high: 'bg-orange-50 text-orange-700 border-orange-200 font-semibold',
    medium: 'bg-amber-50 text-amber-700 border-amber-200 font-medium',
    low: 'bg-cyan-50 text-cyan-700 border-cyan-200 font-medium',
    verified: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
    unverified: 'bg-slate-100 text-slate-600 border-slate-200',
    cyan: 'bg-sky-50 text-sky-700 border-sky-200',
    default: 'bg-slate-100 text-slate-700 border-slate-200'
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded border font-mono tracking-tight ${sizeClasses} ${variantMap[variant]} ${pulse ? 'animate-pulse' : ''}`}>
      {children}
    </span>
  );
};
