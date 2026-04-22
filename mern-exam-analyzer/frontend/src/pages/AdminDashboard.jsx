import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { ManageUsers, ManageCurriculum } from './dashboard-views/AdminViews';

const AdminOverview = () => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
      {[
        { label: 'Total Students', value: '1,204', icon: 'bg-blue-500' },
        { label: 'Total Faculty', value: '86', icon: 'bg-emerald-500' },
        { label: 'System Uptime', value: '99.9%', icon: 'bg-orange-500' },
        { label: 'Active Sessions', value: '423', icon: 'bg-indigo-500' }
      ].map(stat => (
        <div key={stat.label} className="glass-card p-6">
          <div className={`w-2 h-2 rounded-full ${stat.icon} mb-4`}></div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
          <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
        </div>
      ))}
    </div>

    <div className="glass-card p-8">
      <h4 className="text-xl font-bold text-white mb-6">Recent System Activity</h4>
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between border border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Database Backup Successful</p>
              <p className="text-xs text-slate-500">Automated task • 2 hours ago</p>
            </div>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white/5 flex items-center justify-between border border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">New Teacher Registered</p>
              <p className="text-xs text-slate-500">Dr. Sarah Johnson (CS Dept) • 4 hours ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
);

const AdminDashboard = () => {
  const links = [
    { path: '/admin-dashboard', label: 'System Overview', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> },
    { path: '/admin-dashboard/users', label: 'Manage Users', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> },
    { path: '/admin-dashboard/courses', label: 'Curriculum', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" /></svg> },
    { path: '/admin-dashboard/logs', label: 'System Logs', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  ];

  return (
    <DashboardLayout title="System Administration" links={links}>
      <Routes>
        <Route path="/" element={<AdminOverview />} />
        <Route path="users" element={<ManageUsers type="Student" />} />
        <Route path="courses" element={<ManageCurriculum />} />
        <Route path="logs" element={<div className="glass-card p-10 text-center text-slate-500">Live System Logs coming soon...</div>} />
      </Routes>
    </DashboardLayout>
  );
};

export default AdminDashboard;
