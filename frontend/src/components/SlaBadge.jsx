import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, CheckCircle2 } from 'lucide-react';

const SLA_CONFIG = {
  WITHIN_SLA: { label: 'Within SLA', icon: ShieldCheck, bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  WARNING: { label: 'SLA Warning', icon: AlertTriangle, bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  BREACHED: { label: 'SLA Breached', icon: AlertOctagon, bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse' },
  RESOLVED_WITHIN_SLA: { label: 'Met SLA', icon: CheckCircle2, bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  RESOLVED_AFTER_SLA: { label: 'Breached (Resolved)', icon: AlertOctagon, bg: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
};

export default function SlaBadge({ status }) {
  const config = SLA_CONFIG[status] || { label: status, icon: ShieldCheck, bg: 'bg-slate-800 text-slate-400' };
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${config.bg}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}
