import { Routes, Route, Link } from 'react-router-dom';
import { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import UploadExam from './dashboard-views/UploadExam';
import MasterSheets from './dashboard-views/MasterSheets';
import StudentSearch from './dashboard-views/StudentSearch';
import Notifications from './dashboard-views/Notifications';
import MarkingInterface from './dashboard-views/MarkingInterface';
import ResourceCenter from './dashboard-views/ResourceCenter';
import PerformanceAnalytics from './dashboard-views/PerformanceAnalytics';

const TeacherOverview = () => {
  const { user } = useAuth();
  const [selectedScript, setSelectedScript] = useState(null);

  const handleManualMarking = (script) => {
    setSelectedScript(script);
  };

  const handleSaveMarks = (data) => {
    alert(`Published: ${data.marks}/100 and Feedback: ${data.feedback}`);
    setSelectedScript(null);
  };

  return (
    <>
      <div className="flex justify-between items-center mb-10">
        <div>
          <h3 className="text-3xl font-bold text-white">Welcome, Prof. {user?.name.split(' ')[0]}</h3>
          <p className="text-slate-500">You have 12 scripts pending for auto-grading.</p>
        </div>
        <Link to="upload" className="btn-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Upload New Scripts
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h4 className="font-bold text-white">Recent Uploads</h4>
            <span className="text-xs text-indigo-400 font-semibold cursor-pointer">View All</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/5 text-slate-400 text-xs uppercase tracking-widest">
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">OCR Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[1,2,3,4].map(i => (
                  <tr key={i} className="hover:bg-white/5 transition-all group">
                    <td className="px-6 py-4">
                      <p className="text-white font-medium text-sm">Student ID: 202100{i}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">Data Structures</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold uppercase border border-emerald-500/20">Success</span>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleManualMarking({ id: `SCR-202100${i}`, student: `202100${i}` })}
                        className="text-indigo-400 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-all hover:underline"
                      >
                        Manual Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8">
          <div className="glass-card p-6 border-l-4 border-indigo-500">
            <h5 className="font-bold text-white mb-2">Class Performance</h5>
            <p className="text-slate-400 text-sm mb-4">Average score for CS-A is up by 12%</p>
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 w-3/4 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {selectedScript && (
        <MarkingInterface 
          script={selectedScript} 
          onSave={handleSaveMarks}
          onCancel={() => setSelectedScript(null)}
        />
      )}
    </>
  );
};

const TeacherDashboard = () => {
  const { user } = useAuth();

  const links = [
    { path: '/teacher-dashboard', label: 'Dashboard', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
    { path: '/teacher-dashboard/upload', label: 'Grade Student Scripts', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg> },
    { path: '/teacher-dashboard/master-sheets', label: 'Reference Answer Keys', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2" /></svg> },
    { path: '/teacher-dashboard/collaboration', label: 'Collaboration Hub', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> },
    { path: '/teacher-dashboard/analytics', label: 'Student Feedback', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg> },
    { path: '/teacher-dashboard/students', label: 'Student Search', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> },
  ];

  return (
    <DashboardLayout title="Faculty Portal" links={links}>
      <Routes>
        <Route path="/" element={<TeacherOverview />} />
        <Route path="upload" element={<UploadExam />} />
        <Route path="master-sheets" element={<MasterSheets />} />
        <Route path="students" element={<StudentSearch />} />
        <Route path="collaboration" element={<ResourceCenter />} />
        <Route path="analytics" element={<PerformanceAnalytics />} />
        <Route path="notifications" element={<Notifications />} />
      </Routes>
    </DashboardLayout>
  );
};

export default TeacherDashboard;
