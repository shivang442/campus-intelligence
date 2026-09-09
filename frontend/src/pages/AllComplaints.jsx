import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import complaintService from '../services/complaintService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import SlaBadge from '../components/SlaBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, Filter, RefreshCw } from 'lucide-react';

export default function AllComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [department, setDepartment] = useState('');

  useEffect(() => {
    loadComplaints();
  }, [page, status, priority, department]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const params = { page, size: 10 };
      if (status) params.status = status;
      if (priority) params.priority = priority;
      if (department) params.department = department;

      const data = await complaintService.getAllComplaints(params);
      setComplaints(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">All Campus Complaints</h1>
          <p className="text-xs text-slate-400 mt-0.5">Filter, search, reassign, and manage all campus complaints</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <Filter className="w-4 h-4 text-blue-400" /> Filters:
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-white px-3 py-1.5 rounded-xl focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">OPEN</option>
          <option value="ASSIGNED">ASSIGNED</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="CLOSED">CLOSED</option>
          <option value="REOPENED">REOPENED</option>
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-white px-3 py-1.5 rounded-xl focus:outline-none"
        >
          <option value="">All Priorities</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-white px-3 py-1.5 rounded-xl focus:outline-none"
        >
          <option value="">All Departments</option>
          <option value="IT SUPPORT">IT SUPPORT</option>
          <option value="ELECTRICAL">ELECTRICAL</option>
          <option value="MAINTENANCE">MAINTENANCE</option>
          <option value="HOSTEL">HOSTEL</option>
          <option value="SECURITY">SECURITY</option>
          <option value="TRANSPORT">TRANSPORT</option>
        </select>

        {(status || priority || department) && (
          <button
            onClick={() => { setStatus(''); setPriority(''); setDepartment(''); }}
            className="text-xs text-rose-400 hover:underline ml-auto"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        {loading ? (
          <LoadingSpinner text="Fetching complaints..." />
        ) : complaints.length === 0 ? (
          <p className="p-8 text-center text-xs text-slate-500">No complaints found matching criteria.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="pb-3 font-semibold">Issue</th>
                  <th className="pb-3 font-semibold">Student</th>
                  <th className="pb-3 font-semibold">Department</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Priority</th>
                  <th className="pb-3 font-semibold">Assigned Staff</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 max-w-xs pr-4">
                      <p className="font-semibold text-white truncate">{c.title}</p>
                      <p className="text-[10px] text-slate-400">ID #{c.id} • {c.location}</p>
                    </td>
                    <td className="py-3 text-slate-300">{c.student?.name}</td>
                    <td className="py-3 text-slate-400">{c.department?.name || 'Unassigned'}</td>
                    <td className="py-3"><StatusBadge status={c.status} /></td>
                    <td className="py-3"><PriorityBadge priority={c.priority} score={c.priorityScore} /></td>
                    <td className="py-3 text-slate-400">{c.assignedTo?.name || 'None'}</td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/complaint/${c.id}`}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold text-[11px]"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
          <span>Page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1 bg-slate-800 disabled:opacity-40 rounded-lg"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1 bg-slate-800 disabled:opacity-40 rounded-lg"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
