import { useState } from 'react';

const FacultySearch = () => {
  const [query, setQuery] = useState('');
  const faculty = [
    { name: "Dr. Sarah Johnson", initial: "SRJ", dept: "CSE", room: "402", hours: "Mon-Wed: 2:00 PM", image: "https://i.pravatar.cc/150?u=sarah" },
    { name: "Prof. Michael Chen", initial: "MHC", dept: "EEE", room: "505", hours: "Tue-Thu: 10:00 AM", image: "https://i.pravatar.cc/150?u=michael" },
    { name: "Ms. Emily Davis", initial: "EMD", dept: "Mathematics", room: "301", hours: "Fri: 3:00 PM", image: "https://i.pravatar.cc/150?u=emily" }
  ];

  const filtered = faculty.filter(f => 
    f.name.toLowerCase().includes(query.toLowerCase()) || 
    f.initial.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-slide-up">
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
          placeholder="Search by name or initial..." 
          style={{ paddingLeft: '80px' }}
          className="w-full h-16 bg-slate-900 border border-slate-700/50 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-500 text-white font-medium text-lg"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((f, idx) => (
          <div key={idx} className="glass-card p-6 flex items-center gap-5 hover:bg-white/10 transition-all cursor-pointer">
            <img src={f.image} className="w-16 h-16 rounded-full border-2 border-indigo-500/30 object-cover" alt="" />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-white truncate">{f.name} ({f.initial})</h4>
              <p className="text-xs text-indigo-400 font-semibold mb-2">{f.dept} Department</p>
              <div className="flex gap-4 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                <span>Room: {f.room}</span>
                <span>Hours: {f.hours}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FacultySearch;
