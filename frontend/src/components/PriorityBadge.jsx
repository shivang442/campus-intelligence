import React from 'react';

const PRIORITY_CONFIG = {
  LOW: { label: 'Low', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  MEDIUM: { label: 'Medium', bg: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  HIGH: { label: 'High', bg: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  CRITICAL: { label: 'Critical', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse' },
};

export default function PriorityBadge({ priority, score }) {
  const config = PRIORITY_CONFIG[priority] || { label: priority, bg: 'bg-slate-800 text-slate-300' };

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg}`}>
      {config.label}
      {score !== undefined && (
        <span className="text-[10px] opacity-75 font-normal">({score})</span>
      )}
    </span>
  );
}
