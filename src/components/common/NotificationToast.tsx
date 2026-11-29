import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useIncidents } from '../../context/IncidentContext';

export const NotificationToast: React.FC = () => {
  const { toast, clearToast } = useIncidents();

  if (!toast) return null;

  const iconMap = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600" />,
    error: <AlertCircle className="w-4 h-4 text-red-600" />,
    info: <Info className="w-4 h-4 text-sky-600" />
  };

  const styleMap = {
    success: 'border-emerald-200 bg-white text-emerald-900 shadow-card-hover',
    warning: 'border-amber-200 bg-white text-amber-900 shadow-card-hover',
    error:   'border-red-200   bg-white text-red-900   shadow-card-hover',
    info:    'border-sky-200   bg-white text-sky-900   shadow-card-hover'
  };

  const accentMap = {
    success: 'border-l-emerald-500',
    warning: 'border-l-amber-500',
    error:   'border-l-red-500',
    info:    'border-l-sky-500'
  };

  return (
    <aside
      aria-label="Incident Notification"
      className="fixed bottom-5 right-5 z-50 max-w-md w-full px-4 animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <div className={`flex items-start justify-between p-3.5 rounded-xl border border-l-4 ${accentMap[toast.type]} ${styleMap[toast.type]}`}>
        <div className="flex items-start space-x-2.5">
          <div className="mt-0.5 flex-shrink-0">{iconMap[toast.type]}</div>
          <div className="text-xs font-medium leading-relaxed">{toast.message}</div>
        </div>
        <button
          onClick={clearToast}
          className="ml-3 text-slate-400 hover:text-slate-700 p-0.5 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
