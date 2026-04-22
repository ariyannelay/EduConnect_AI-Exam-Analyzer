import { useState, useEffect } from 'react';

const StudyPlanner = () => {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setPlan({
        weeklyGoal: "Master Data Structures & Algorithms",
        schedule: [
          { day: "Monday", focus: "Array & Hashing", duration: "2 Hours", priority: "High" },
          { day: "Tuesday", focus: "Linked Lists", duration: "1.5 Hours", priority: "Medium" },
          { day: "Wednesday", focus: "Stack & Queues", duration: "2 Hours", priority: "High" }
        ],
        aiTip: "Focus on boundary cases for Linked List implementation. Your last quiz showed minor errors there."
      });
      setLoading(false);
    }, 1500);
  }, []);

  if (loading) return <div className="text-indigo-400 animate-pulse">Generating your personalized plan...</div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="glass-card p-8 border-l-4 border-indigo-500">
        <h3 className="text-2xl font-bold text-white mb-2">AI Study Strategy</h3>
        <p className="text-slate-400">{plan.weeklyGoal}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plan.schedule.map((task, idx) => (
          <div key={idx} className="glass-card p-6 hover:translate-y-[-4px] transition-all">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">{task.day}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${task.priority === 'High' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                {task.priority}
              </span>
            </div>
            <h4 className="text-lg font-bold text-white mb-1">{task.focus}</h4>
            <p className="text-sm text-slate-500">{task.duration}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-8 bg-indigo-500/5">
        <div className="flex gap-4 items-start">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <div>
            <h4 className="font-bold text-white mb-2">Mentor AI Insight</h4>
            <p className="text-slate-300 italic">"{plan.aiTip}"</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyPlanner;
