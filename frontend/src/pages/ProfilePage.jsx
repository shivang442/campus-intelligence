import React from 'react';
import { useSelector } from 'react-redux';
import { User, Mail, Shield, Phone, Hash, Building } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <User className="w-5 h-5 text-blue-400" /> Account Profile
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">Your authenticated campus identity credentials</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center gap-4 border-b border-slate-800 pb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-blue-500/20">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">{user?.name}</h2>
            <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20 mt-1 inline-block">
              {user?.roles?.join(', ')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] uppercase font-semibold block mb-1 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> Email Address
            </span>
            <span className="font-semibold text-white">{user?.email}</span>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] uppercase font-semibold block mb-1 flex items-center gap-1">
              <Building className="w-3.5 h-3.5" /> Assigned Department
            </span>
            <span className="font-semibold text-white">{user?.department || 'N/A (Student Account)'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
