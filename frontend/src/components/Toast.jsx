import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const TOAST_TYPES = {
  success: {
    icon: CheckCircle2,
    bg: 'bg-slate-900/95 border-emerald-500/30 text-emerald-400',
    iconColor: 'text-emerald-400',
    defaultTitle: 'Success',
  },
  error: {
    icon: AlertCircle,
    bg: 'bg-slate-900/95 border-rose-500/30 text-rose-400',
    iconColor: 'text-rose-400',
    defaultTitle: 'Error',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-slate-900/95 border-amber-500/30 text-amber-400',
    iconColor: 'text-amber-400',
    defaultTitle: 'Warning',
  },
  info: {
    icon: Info,
    bg: 'bg-slate-900/95 border-blue-500/30 text-blue-400',
    iconColor: 'text-blue-400',
    defaultTitle: 'Notice',
  },
};

export default function Toast({ id, title, message, type = 'info', onClose }) {
  const config = TOAST_TYPES[type] || TOAST_TYPES.info;
  const Icon = config.icon;

  return (
    <div
      className={`pointer-events-auto p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-start gap-3 transition-all transform translate-y-0 opacity-100 ${config.bg}`}
    >
      <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${config.iconColor}`} />
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-bold text-slate-100">{title || config.defaultTitle}</h4>
        <p className="text-xs text-slate-300 mt-0.5 leading-snug">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="p-1 rounded-lg text-slate-500 hover:text-slate-200 transition"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
