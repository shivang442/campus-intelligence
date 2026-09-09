import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard, PlusCircle, ListFilter, ClipboardCheck, BarChart3,
  Users, Layers, Clock, Copy, ShieldAlert, Bell, User
} from 'lucide-react';

export default function Sidebar() {
  const { user } = useSelector((state) => state.auth);
  const roles = user?.roles || [];
  const isAdmin = roles.includes('ROLE_ADMIN');
  const isStaff = roles.includes('ROLE_STAFF');
  const isStudent = roles.includes('ROLE_STUDENT');

  const studentLinks = [
    { to: '/student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/create-complaint', label: 'Report Problem', icon: PlusCircle },
    { to: '/my-complaints', label: 'My Complaints', icon: ListFilter },
  ];

  const staffLinks = [
    { to: '/staff-dashboard', label: 'Work Queue', icon: ClipboardCheck },
  ];

  const adminLinks = [
    { to: '/admin-dashboard', label: 'Analytics', icon: BarChart3 },
    { to: '/all-complaints', label: 'All Complaints', icon: ListFilter },
    { to: '/master-incidents', label: 'Master Incidents', icon: Layers },
    { to: '/duplicate-review', label: 'Duplicate Review', icon: Copy },
    { to: '/sla-monitoring', label: 'SLA Manager', icon: Clock },
    { to: '/user-management', label: 'User Operations', icon: Users },
  ];

  const commonLinks = [
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 flex-shrink-0">
      <div>
        <div className="flex items-center gap-3 px-3 py-3 mb-6 border-b border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight">Campus Intel</h1>
            <p className="text-[10px] text-slate-400">Problem Platform</p>
          </div>
        </div>

        <nav className="space-y-6">
          {isStudent && (
            <div>
              <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Student Portal</p>
              <div className="space-y-1">
                {studentLinks.map((item) => (
                  <SidebarLink key={item.to} {...item} />
                ))}
              </div>
            </div>
          )}

          {isStaff && (
            <div>
              <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Staff Operations</p>
              <div className="space-y-1">
                {staffLinks.map((item) => (
                  <SidebarLink key={item.to} {...item} />
                ))}
              </div>
            </div>
          )}

          {isAdmin && (
            <div>
              <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Admin Command</p>
              <div className="space-y-1">
                {adminLinks.map((item) => (
                  <SidebarLink key={item.to} {...item} />
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">General</p>
            <div className="space-y-1">
              {commonLinks.map((item) => (
                <SidebarLink key={item.to} {...item} />
              ))}
            </div>
          </div>
        </nav>
      </div>

      <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs text-slate-400">
        <p className="font-semibold text-slate-300">System Active</p>
        <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Backend Connected
        </p>
      </div>
    </aside>
  );
}

function SidebarLink({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition ${
          isActive
            ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 font-semibold'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
        }`
      }
    >
      <Icon className="w-4 h-4" />
      {label}
    </NavLink>
  );
}
