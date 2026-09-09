import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import complaintService from '../services/complaintService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { PlusCircle, ListFilter, AlertTriangle, CheckCircle2, Clock, ArrowRight } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useSelector((state) => state.auth);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const data = await complaintService.getMyComplaints(0, 5);
      setComplaints(data.content || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const total = complaints.length;
  const active = complaints.filter(c => ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'REOPENED'].includes(c.status)).length;
  const resolved = complaints.filter(c => ['RESOLVED', 'CLOSED'].includes(c.status)).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Welcome back, {user?.name}! 👋</h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Report campus issues, track live resolution status with SLA guarantees, and provide feedback directly to university staff.
          </p>
        </div>
        <Link
          to="/create-complaint"
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 flex items-center gap-2 transition flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4" /> Report New Issue
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="My Reported Problems" value={total} subtitle="Total submitted issues" icon={ListFilter} color="blue" />
        <StatCard title="Active In Progress" value={active} subtitle="Under staff resolution" icon={Clock} color="amber" />
        <StatCard title="Resolved Issues" value={resolved} subtitle="Successfully completed" icon={CheckCircle2} color="emerald" />
      </div>

      {/* Recent Complaints Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-white">Recent Complaints</h2>
            <p className="text-xs text-slate-400">Track your latest reported problems</p>
          </div>
          <Link to="/my-complaints" className="text-xs text-blue-400 hover:underline flex items-center gap-1 font-semibold">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Fetching your complaints..." />
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl">
            <p className="text-sm font-semibold text-slate-300">No complaints reported yet</p>
            <p className="text-xs text-slate-500 mt-1">Have an issue on campus? Report it to staff immediately.</p>
            <Link
              to="/create-complaint"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-500"
            >
              <PlusCircle className="w-4 h-4" /> Report Issue
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="pb-3 font-semibold">Issue</th>
                  <th className="pb-3 font-semibold">Category</th>
                  <th className="pb-3 font-semibold">Location</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Priority</th>
                  <th className="pb-3 font-semibold">Created</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 max-w-xs pr-4">
                      <p className="font-semibold text-white truncate">{c.title}</p>
                      <p className="text-[10px] text-slate-400">ID #{c.id}</p>
                    </td>
                    <td className="py-3 text-slate-300">{c.category?.name || 'General'}</td>
                    <td className="py-3 text-slate-400 max-w-[140px] truncate">{c.location}</td>
                    <td className="py-3"><StatusBadge status={c.status} /></td>
                    <td className="py-3"><PriorityBadge priority={c.priority} score={c.priorityScore} /></td>
                    <td className="py-3 text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/complaint/${c.id}`}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-400 text-[11px] font-semibold transition"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
