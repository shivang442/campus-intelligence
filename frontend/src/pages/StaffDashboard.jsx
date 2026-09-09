import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import complaintService from '../services/complaintService';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import SlaBadge from '../components/SlaBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { ClipboardCheck, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function StaffDashboard() {
  const { user } = useSelector((state) => state.auth);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssignedWork();
  }, []);

  const loadAssignedWork = async () => {
    try {
      setLoading(true);
      const data = await complaintService.getAssignedComplaints(0, 50);
      setComplaints(data.content || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalAssigned = complaints.length;
  const inProgress = complaints.filter(c => c.status === 'IN_PROGRESS').length;
  const slaWarning = complaints.filter(c => c.slaStatus === 'WARNING' || c.slaStatus === 'BREACHED').length;

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-900/30 via-slate-900 to-slate-900 border border-purple-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Staff Work Queue — {user?.department || 'Department Staff'}</h1>
          <p className="text-xs text-slate-300 mt-1">
            Complaints assigned to you by administration. Monitor SLA deadlines and update status promptly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Assigned Complaints" value={totalAssigned} subtitle="Total work items" icon={ClipboardCheck} color="purple" />
        <StatCard title="Active In Progress" value={inProgress} subtitle="Currently working" icon={Clock} color="blue" />
        <StatCard title="SLA Alerts" value={slaWarning} subtitle="Warning or Breached" icon={AlertTriangle} color="rose" />
      </div>

      {/* Work Queue Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h2 className="text-base font-bold text-white">Assigned Complaint Queue</h2>

        {loading ? (
          <LoadingSpinner text="Loading assigned work queue..." />
        ) : complaints.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl">
            <p className="text-sm font-semibold text-slate-300">No complaints assigned to you</p>
            <p className="text-xs text-slate-500 mt-1">When administrators assign complaints to your account, they will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="pb-3 font-semibold">Issue</th>
                  <th className="pb-3 font-semibold">Student</th>
                  <th className="pb-3 font-semibold">Location</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Priority</th>
                  <th className="pb-3 font-semibold">SLA Status</th>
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
                    <td className="py-3 text-slate-300">{c.student?.name}</td>
                    <td className="py-3 text-slate-400 truncate max-w-[120px]">{c.location}</td>
                    <td className="py-3"><StatusBadge status={c.status} /></td>
                    <td className="py-3"><PriorityBadge priority={c.priority} score={c.priorityScore} /></td>
                    <td className="py-3">{c.slaStatus && <SlaBadge status={c.slaStatus} />}</td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/complaint/${c.id}`}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold transition"
                      >
                        Process Work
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
