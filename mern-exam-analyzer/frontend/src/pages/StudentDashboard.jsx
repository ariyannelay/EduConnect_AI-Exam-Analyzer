import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import StudyPlanner from './dashboard-views/StudyPlanner';
import FacultySearch from './dashboard-views/FacultySearch';
import CourseEnrollment from './dashboard-views/CourseEnrollment';
import Notifications from './dashboard-views/Notifications';
import FacultyRating from './dashboard-views/FacultyRating';
import AcademicRoutine from './dashboard-views/AcademicRoutine';

const StudentOverview = () => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div className="glass-card p-6">
        <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Active Courses</p>
        <h3 className="text-3xl font-bold text-white">05</h3>
      </div>
      <div className="glass-card p-6">
        <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Average Grade</p>
        <h3 className="text-3xl font-bold text-indigo-400">A-</h3>
      </div>
      <div className="glass-card p-6">
        <p className="text-slate-500 text-sm mb-1 uppercase tracking-wider font-semibold">Upcoming Tasks</p>
        <h3 className="text-3xl font-bold text-purple-400">03</h3>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="glass-card p-8">
        <h4 className="text-xl font-bold text-white mb-6">AI Study Planner</h4>
        <div className="bg-indigo-600/5 border border-indigo-500/20 rounded-2xl p-6">
          <p className="text-slate-300 italic mb-4">"Based on your recent exam performance in Algorithms, focus on Graph Theory for 2 hours today."</p>
          <button className="btn-primary text-sm py-2 px-4 italic">View Detailed Plan</button>
        </div>
      </div>

      <div className="glass-card p-8">
        <h4 className="text-xl font-bold text-white mb-6">Recent Results</h4>
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-all cursor-pointer border border-transparent hover:border-white/5">
              <div>
                <p className="font-semibold text-white">Final Exam: Operating Systems</p>
                <p className="text-xs text-slate-500">22nd Oct, 2023</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-indigo-400">88/100</p>
                <p className="text-[10px] uppercase text-slate-500">View Feedback</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </>
);

const StudentDashboard = () => {
  const { user } = useAuth();

  const links = [
    { path: '/student-dashboard', label: 'Overview', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
    { path: '/student-dashboard/routine', label: 'Class Routine', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
    { path: '/student-dashboard/courses', label: 'Enrollment', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.426 4.938 8 4.938a4.5 4.5 0 00-4.5 4.5v10.5a7.5 7.5 0 014.5-1.5 c1.426 0 2.832.54 4 1.253m0-13C13.168 5.477 14.574 4.938 16 4.938a4.5 4.5 0 014.5 4.5v10.5a7.5 7.5 0 00-4.5-1.5c-1.426 0-2.832.54-4 1.253" /></svg> },
    { path: '/student-dashboard/planner', label: 'Study Planner', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg> },
    { path: '/student-dashboard/faculty', label: 'Faculty Search', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
    { path: '/student-dashboard/evaluation', label: 'Feedback', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg> },
  ];

  return (
    <DashboardLayout title="Student Hub" links={links}>
      <Routes>
        <Route path="/" element={<StudentOverview />} />
        <Route path="routine" element={<AcademicRoutine />} />
        <Route path="planner" element={<StudyPlanner />} />
        <Route path="faculty" element={<FacultySearch />} />
        <Route path="courses" element={<CourseEnrollment />} />
        <Route path="evaluation" element={<FacultyRating />} />
        <Route path="notifications" element={<Notifications />} />
      </Routes>
    </DashboardLayout>
  );
};

export default StudentDashboard;
