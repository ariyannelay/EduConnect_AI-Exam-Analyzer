import { useState } from 'react';

const StudentProfileModal = ({ student, onClose }) => {
  if (!student) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content relative" onClick={e => e.stopPropagation()}>
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-all"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="p-8">
          <div className="flex items-center gap-6 mb-8">
            <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-3xl font-bold text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
              {student.name.charAt(0)}
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white">{student.name}</h3>
              <p className="text-indigo-400 font-mono text-sm tracking-wider">{student.id}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Department</p>
              <p className="text-white font-semibold">{student.dept}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Phone</p>
              <p className="text-white font-semibold">{student.phone}</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 col-span-2">
              <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Email Address</p>
              <p className="text-white font-semibold">{student.email}</p>
            </div>
          </div>

          <div>
             <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-4">Academic Performance</h4>
             <div className="space-y-4">
                {student.courses.map(course => (
                  <div key={course} className="flex justify-between items-center p-4 rounded-xl bg-slate-900/50 border border-white/5 hover:border-indigo-500/20 transition-all">
                    <span className="text-slate-300 font-medium">{course}</span>
                    <span className="text-indigo-400 font-bold">Grade: --</span>
                  </div>
                ))}
             </div>
          </div>

          <div className="mt-10 flex gap-4">
             <button className="btn-primary flex-1">Generate Progress Report</button>
             <button className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-400 font-semibold hover:bg-white/5 hover:text-white transition-all">Report Issue</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentSearch = () => {
  const [query, setQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [results, setResults] = useState([
    { id: '2021001', name: 'Ariyana Ahmed', email: 'ariyan@edu.com', phone: '01712-XXXXXX', dept: 'CSE', courses: ['Data Structures', 'Algorithms'] },
    { id: '2021005', name: 'Tanvir Rahman', email: 'tanvir@edu.com', phone: '01851-XXXXXX', dept: 'EEE', courses: ['Signals & Systems'] },
    { id: '2021012', name: 'Sabbir Hossain', email: 'sabbir@edu.com', phone: '01911-XXXXXX', dept: 'CSE', courses: ['Database Management'] }
  ]);

  const filtered = results.filter(s => 
    s.name.toLowerCase().includes(query.toLowerCase()) || 
    s.id.includes(query) || 
    s.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="relative group flex items-center">
        <svg 
          className="w-6 h-6 text-slate-500 absolute left-6 z-10 pointer-events-none group-focus-within:text-indigo-400 transition-colors" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input 
          type="text" 
          placeholder="Search student..." 
          style={{ paddingLeft: '80px' }}
          className="w-full h-16 bg-slate-900 border border-slate-700/50 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-500 text-white font-medium text-lg"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-slate-400 text-xs uppercase tracking-widest border-b border-white/5">
            <tr>
              <th className="px-6 py-4">Student Name & ID</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4">Enrolled Courses</th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-white/5 transition-all group">
                <td className="px-6 py-5">
                  <p className="text-white font-bold">{s.name}</p>
                  <p className="text-[10px] uppercase font-mono text-slate-500">{s.id}</p>
                </td>
                <td className="px-6 py-5">
                   <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold border border-indigo-500/20">{s.dept}</span>
                </td>
                <td className="px-6 py-5">
                  <div className="flex gap-2">
                    {s.courses.map(c => (
                      <span key={c} className="text-[10px] text-slate-400 border border-white/5 px-2 py-0.5 rounded-full bg-white/5">{c}</span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-5">
                   <p className="text-xs text-slate-300">{s.email}</p>
                   <p className="text-[10px] text-slate-500">{s.phone}</p>
                </td>
                <td className="px-6 py-5 text-right">
                  <button 
                    onClick={() => setSelectedStudent(s)}
                    className="btn-primary py-1.5 px-4 text-xs font-semibold"
                  >
                    View Profile
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-10 text-center text-slate-500">No students found matching your query.</div>
        )}
      </div>

      {selectedStudent && (
        <StudentProfileModal 
          student={selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
        />
      )}
    </div>
  );
};

export default StudentSearch;
