import { useState } from 'react';

const AcademicHub = () => {
  const [activeCategory, setActiveCategory] = useState('all');

  const resources = [
    { id: 1, title: 'AI Exam Pattern 2024', type: 'Archive', dept: 'CSE', date: '2d ago', size: '2.4 MB' },
    { id: 2, title: 'Neural Networks Research', type: 'Paper', dept: 'AI Lab', date: '5d ago', size: '1.2 MB' },
    { id: 3, title: 'Microprocessors Q-Bank', type: 'Question Bank', dept: 'EEE', date: 'Jan 2024', size: '8.5 MB' },
    { id: 4, title: 'Cloud Computing Notes', type: 'Class Note', dept: 'CSE', date: 'Today', size: '420 KB' }
  ];

  const categories = ['all', 'Archive', 'Paper', 'Question Bank', 'Class Note'];

  return (
    <div className="space-y-10 animate-fade-in">
       {/* Hero Section */}
       <div className="relative p-10 rounded-[2.5rem] overflow-hidden bg-slate-900 border border-white/5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[100px] -mr-20 -mt-20"></div>
          <div className="relative z-10">
             <h3 className="text-4xl font-black text-white mb-4 tracking-tight">The Academic Hub</h3>
             <p className="text-slate-400 max-w-xl text-lg leading-relaxed">
                Access a decentralized repository of research papers, exam archives, and curated question banks from across the university.
             </p>
             <div className="flex gap-4 mt-8">
                <button className="btn-primary py-3 px-8 text-sm">Contribute File</button>
                <div className="relative flex-1 max-w-md">
                   <input type="text" placeholder="Search archives..." className="input-field h-full pl-12" />
                   <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
             </div>
          </div>
       </div>

       {/* Category Filters */}
       <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
             <button 
               key={cat}
               onClick={() => setActiveCategory(cat)}
               className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all border ${
                 activeCategory === cat 
                 ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                 : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'
               }`}
             >
                {cat}
             </button>
          ))}
       </div>

       {/* Resource Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.filter(r => activeCategory === 'all' || r.type === activeCategory).map(r => (
             <div key={r.id} className="glass-card group p-6 hover:translate-y-[-5px] transition-all cursor-pointer">
                <div className="flex justify-between items-start mb-6">
                   <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-xl">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                   </div>
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-800/50 px-2.5 py-1 rounded-lg">{r.type}</span>
                </div>
                <h5 className="font-bold text-white text-lg group-hover:text-indigo-400 transition-all truncate">{r.title}</h5>
                <div className="flex items-center gap-2 mt-2 text-slate-500 text-[10px] font-bold tracking-widest uppercase">
                   <span>{r.dept}</span>
                   <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                   <span>{r.size}</span>
                </div>
                <div className="mt-8 flex justify-between items-center border-t border-white/5 pt-4">
                   <p className="text-[10px] text-slate-600 font-bold uppercase">Added {r.date}</p>
                   <button className="text-xs font-bold text-indigo-400 hover:text-white flex items-center gap-1 group/btn">
                      Read Online 
                      <svg className="w-4 h-4 group-hover/btn:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                   </button>
                </div>
             </div>
          ))}
       </div>
    </div>
  );
};

export default AcademicHub;
