import { useState } from 'react';

const PerformanceAnalytics = () => {
  const stats = [
    { subject: 'Data Structures', rating: 4.8, students: 45, sentiment: 'Excellent', feedback: 'Clear explanations, very helpful in labs.' },
    { subject: 'Algorithms', rating: 4.2, students: 52, sentiment: 'Good', feedback: 'Complex topics made easy, but pace is fast.' },
    { subject: 'Database Management', rating: 3.5, students: 38, sentiment: 'Average', feedback: 'Needs more real-world examples.' }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 border-l-4 border-emerald-500">
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Average Rating</p>
             <h3 className="text-3xl font-extrabold text-white">4.2 / 5.0</h3>
             <p className="text-xs text-emerald-400 mt-2">↑ 5% from last semester</p>
          </div>
          <div className="glass-card p-6 border-l-4 border-indigo-500">
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Student Satisfaction</p>
             <h3 className="text-3xl font-extrabold text-white">88%</h3>
             <p className="text-xs text-indigo-400 mt-2">Based on 135 reviews</p>
          </div>
          <div className="glass-card p-6 border-l-4 border-orange-500">
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Peer Ranking</p>
             <h3 className="text-3xl font-extrabold text-white">Top 10%</h3>
             <p className="text-xs text-orange-400 mt-2">In CSE Department</p>
          </div>
       </div>

       <div className="glass-card overflow-hidden">
          <div className="p-6 bg-white/5 border-b border-white/5">
             <h4 className="font-bold text-white uppercase tracking-widest text-sm">Subject-wise Student Sentiment</h4>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead>
                   <tr className="text-slate-500 text-[10px] uppercase font-bold tracking-widest border-b border-white/5">
                      <th className="px-6 py-4">Subject</th>
                      <th className="px-6 py-4">Student Rating</th>
                      <th className="px-6 py-4">Sentiment</th>
                      <th className="px-6 py-4">Top Feedback Highlight</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                   {stats.map((s, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-all group">
                         <td className="px-6 py-5 font-bold text-white">{s.subject}</td>
                         <td className="px-6 py-5">
                            <div className="flex items-center gap-2">
                               <div className="h-1.5 w-24 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-indigo-500" style={{ width: `${(s.rating / 5) * 100}%` }}></div>
                               </div>
                               <span className="text-xs font-bold text-indigo-400">{s.rating}</span>
                            </div>
                         </td>
                         <td className="px-6 py-5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                               s.sentiment === 'Excellent' ? 'bg-emerald-500/10 text-emerald-500' :
                               s.sentiment === 'Good' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-orange-500/10 text-orange-500'
                            }`}>
                               {s.sentiment}
                            </span>
                         </td>
                         <td className="px-6 py-5 text-xs text-slate-400 italic">"{s.feedback}"</td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};

export default PerformanceAnalytics;
