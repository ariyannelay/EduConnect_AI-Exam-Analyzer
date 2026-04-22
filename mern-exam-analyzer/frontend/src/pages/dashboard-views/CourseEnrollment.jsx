import { useState } from 'react';

const CourseEnrollment = () => {
  const [courses, setCourses] = useState([
    { id: 1, name: 'Data Structures', code: 'CSE201', faculty: 'SRJ', credits: 3, status: 'Available' },
    { id: 2, name: 'Algorithms', code: 'CSE202', faculty: 'MHC', credits: 3, status: 'Available' },
    { id: 3, name: 'Operating Systems', code: 'CSE301', faculty: 'TNK', credits: 3, status: 'Enrolled' },
    { id: 4, name: 'Database Management', code: 'CSE302', faculty: 'EMD', credits: 3, status: 'Available' }
  ]);

  const handleEnroll = (id) => {
    setCourses(courses.map(c => c.id === id ? { ...c, status: 'Processing...' } : c));
    setTimeout(() => {
      setCourses(courses.map(c => c.id === id ? { ...c, status: 'Enrolled' } : c));
    }, 1000);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map(c => (
          <div key={c.id} className="glass-card p-8 flex flex-col gap-6 group hover:translate-y-[-4px] transition-all">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{c.code}</span>
                <h4 className="text-xl font-bold text-white mt-1">{c.name}</h4>
              </div>
              <div className="text-right text-slate-500 font-bold text-[10px]">
                CREDITS: {c.credits}.0
              </div>
            </div>

            <div className="flex items-center gap-4 bg-slate-900/50 p-3 rounded-xl border border-white/5">
              <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold text-xs border border-indigo-500/20">
                {c.faculty}
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-tighter">Assigned Faculty</p>
                <p className="text-sm font-semibold text-white">Section - A1</p>
              </div>
            </div>

            <button 
              onClick={() => handleEnroll(c.id)}
              disabled={c.status !== 'Available'}
              className={`w-full py-3 rounded-xl font-bold transition-all ${
                c.status === 'Available' 
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white' 
                : c.status === 'Enrolled'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {c.status}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseEnrollment;
