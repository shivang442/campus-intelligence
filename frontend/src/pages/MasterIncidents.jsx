import React, { useEffect, useState } from 'react';
import adminService from '../services/adminService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { Layers, PlusCircle, CheckCircle2, Users } from 'lucide-react';

export default function MasterIncidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    departmentId: '',
    complaintIdsInput: '',
  });

  useEffect(() => {
    loadMasterIncidents();
  }, []);

  const loadMasterIncidents = async () => {
    try {
      setLoading(true);
      const data = await adminService.getMasterIncidents(0, 20);
      setIncidents(data.content || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const ids = formData.complaintIdsInput
        .split(',')
        .map(s => Number(s.trim()))
        .filter(n => !isNaN(n) && n > 0);

      await adminService.createMasterIncident({
        title: formData.title,
        description: formData.description,
        departmentId: formData.departmentId ? Number(formData.departmentId) : null,
        complaintIds: ids,
      });

      setShowCreateModal(false);
      setFormData({ title: '', description: '', departmentId: '', complaintIdsInput: '' });
      loadMasterIncidents();
      alert('Master Incident created and linked!');
    } catch (err) {
      alert('Failed to create Master Incident');
    }
  };

  const handleResolve = async (id) => {
    const note = window.prompt('Enter Master Incident resolution note:');
    if (!note) return;
    try {
      await adminService.resolveMasterIncident(id, note);
      loadMasterIncidents();
      alert('Master Incident and linked complaints resolved!');
    } catch (err) {
      alert('Failed to resolve Master Incident');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" /> Master Incident Operations Hub
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Group multiple related complaints under a single master incident for bulk resolution and campus-wide outage management.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-500/20"
        >
          <PlusCircle className="w-4 h-4" /> Create Master Incident
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching Master Incidents..." />
      ) : incidents.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="text-sm font-semibold text-slate-300">No active Master Incidents</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {incidents.map((mi) => (
            <div key={mi.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded border border-indigo-500/20">
                    MASTER INCIDENT #{mi.id}
                  </span>
                  <StatusBadge status={mi.status} />
                </div>
                <h3 className="text-base font-bold text-white mb-1">{mi.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{mi.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Affected Users: <strong className="text-white">{mi.affectedUsersCount}</strong></span>
                  <span>Linked Complaints: <strong className="text-white">{mi.linkedComplaints?.length || 0}</strong></span>
                </div>
                {mi.status !== 'RESOLVED' && mi.status !== 'CLOSED' && (
                  <button
                    onClick={() => handleResolve(mi.id)}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Bulk Resolve Linked Complaints
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Master Incident">
        <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Master Incident Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Hostel B Block Core Network Switch Failure"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Outage scope and technical description..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Link Complaint IDs (comma-separated)</label>
            <input
              type="text"
              value={formData.complaintIdsInput}
              onChange={(e) => setFormData({ ...formData, complaintIdsInput: e.target.value })}
              placeholder="1, 4, 12, 15"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold">Create Incident</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
