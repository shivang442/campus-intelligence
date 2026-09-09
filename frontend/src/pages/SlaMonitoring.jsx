import React, { useEffect, useState } from 'react';
import adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { Clock, ShieldCheck, Edit2, Save } from 'lucide-react';

export default function SlaMonitoring() {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editHours, setEditHours] = useState(0);

  useEffect(() => {
    loadSla();
  }, []);

  const loadSla = async () => {
    try {
      setLoading(true);
      const data = await adminService.getSlaConfigs();
      setConfigs(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (id) => {
    try {
      await adminService.updateSlaConfig(id, { resolutionHours: Number(editHours) });
      setEditingId(null);
      loadSla();
      alert('SLA threshold updated successfully!');
    } catch (err) {
      alert('Failed to update SLA configuration');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-400" /> SLA Configuration & Monitoring Manager
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure maximum resolution hours and warning thresholds per priority level. Spring Boot background scheduler enforces these rules every 5 minutes.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching SLA configurations..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {configs.map((cfg) => (
            <div key={cfg.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{cfg.priority} Priority SLA</span>
                <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  Active
                </span>
              </div>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Resolution Deadline:</span>
                  {editingId === cfg.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        value={editHours}
                        onChange={(e) => setEditHours(e.target.value)}
                        className="w-16 px-2 py-1 bg-slate-900 border border-slate-700 text-white rounded text-xs"
                      />
                      <span className="text-slate-300">hours</span>
                    </div>
                  ) : (
                    <span className="font-bold text-blue-400 text-sm">{cfg.resolutionHours} Hours</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span>Warning Alert Trigger:</span>
                  <span className="text-amber-400 font-semibold">&lt; 20% Time Remaining</span>
                </div>
              </div>

              <div className="flex justify-end">
                {editingId === cfg.id ? (
                  <button
                    onClick={() => handleSave(cfg.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> Save SLA
                  </button>
                ) : (
                  <button
                    onClick={() => { setEditingId(cfg.id); setEditHours(cfg.resolutionHours); }}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl flex items-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Configure
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
