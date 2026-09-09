import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', trend }) {
  const colorMap = {
    blue: 'from-blue-600/20 to-blue-900/10 border-blue-500/20 text-blue-400',
    amber: 'from-amber-600/20 to-amber-900/10 border-amber-500/20 text-amber-400',
    rose: 'from-rose-600/20 to-rose-900/10 border-rose-500/20 text-rose-400',
    emerald: 'from-emerald-600/20 to-emerald-900/10 border-emerald-500/20 text-emerald-400',
    purple: 'from-purple-600/20 to-purple-900/10 border-purple-500/20 text-purple-400',
  };

  return (
    <div className={`relative p-5 rounded-2xl bg-gradient-to-br border backdrop-blur-sm shadow-xl transition-transform hover:-translate-y-0.5 ${colorMap[color] || colorMap.blue}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="text-3xl font-extrabold text-white mt-1">{value}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5">
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
}
