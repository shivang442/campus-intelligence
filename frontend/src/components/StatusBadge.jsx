import React from 'react';

const STATUS_CONFIG = {
  OPEN: { label: 'Open', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  ASSIGNED: { label: 'Assigned', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  RESOLVED: { label: 'Resolved', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  CLOSED: { label: 'Closed', bg: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  REOPENED: { label: 'Reopened', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || { label: status, bg: 'bg-slate-800 text-slate-300 border-slate-700' };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-75"></span>
      {config.label}
    </span>
  );
}
