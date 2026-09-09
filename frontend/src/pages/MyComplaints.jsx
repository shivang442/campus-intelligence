import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import complaintService from '../services/complaintService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { PlusCircle, Search, Filter } from 'lucide-react';

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const data = await complaintService.getMyComplaints(0, 50);
      setComplaints(data.content || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = complaints.filter(c => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'ACTIVE') return ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'REOPENED'].includes(c.status);
    if (filterStatus === 'RESOLVED') return ['RESOLVED', 'CLOSED'].includes(c.status);
    return c.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">My Reported Problems</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage and track all complaints submitted by you</p>
        </div>
        <Link
          to="/create-complaint"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/25 flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" /> Report Issue
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 overflow-x-auto">
        {['ALL', 'ACTIVE', 'RESOLVED', 'OPEN', 'IN_PROGRESS', 'REOPENED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filterStatus === st ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:text-white'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner text="Fetching your complaints..." />
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl">
          <p className="text-sm font-semibold text-slate-300">No complaints matching filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-700 transition flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                    #{c.id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} score={c.priorityScore} />
                  </div>
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5 line-clamp-1">{c.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">{c.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
                <span>{c.location}</span>
                <Link to={`/complaint/${c.id}`} className="font-semibold text-blue-400 hover:underline">
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
