import React, { useEffect, useState } from 'react';
import adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { Users, UserPlus, Shield } from 'lucide-react';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('');

  useEffect(() => {
    loadUsers();
  }, [filterRole]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers(filterRole, 0, 50);
      setUsers(data.content || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" /> User & Staff Operations Directory
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage registered students, staff members, and administrators</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 font-semibold">Filter Role:</span>
        {['', 'STUDENT', 'STAFF', 'ADMIN'].map((r) => (
          <button
            key={r}
            onClick={() => setFilterRole(r)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
              filterRole === r ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' : 'text-slate-400 hover:text-white'
            }`}
          >
            {r || 'ALL USERS'}
          </button>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        {loading ? (
          <LoadingSpinner text="Fetching user directory..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="pb-3 font-semibold">User</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Roles</th>
                  <th className="pb-3 font-semibold">Department</th>
                  <th className="pb-3 font-semibold">ID / Code</th>
                  <th className="pb-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 font-semibold text-white">{u.name}</td>
                    <td className="py-3 text-slate-300">{u.email}</td>
                    <td className="py-3">
                      {u.roles?.map((r) => (
                        <span key={r.id || r.name} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 mr-1">
                          {r.name.replace('ROLE_', '')}
                        </span>
                      ))}
                    </td>
                    <td className="py-3 text-slate-400">{u.department?.name || '—'}</td>
                    <td className="py-3 text-slate-400 font-mono text-[11px]">{u.studentId || u.employeeId || '—'}</td>
                    <td className="py-3 text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {u.active ? 'Active' : 'Disabled'}
                      </span>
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
