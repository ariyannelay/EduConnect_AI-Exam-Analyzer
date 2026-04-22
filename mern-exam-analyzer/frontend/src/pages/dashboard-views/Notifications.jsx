const Notifications = () => {
  const alerts = [
    { id: 1, title: 'Result Published', message: 'Your quiz results for Data Structures are now available.', type: 'info', time: '10m ago' },
    { id: 2, title: 'New Slide Uploaded', message: 'Prof. SRJ uploaded new slides for CSE201.', type: 'success', time: '1h ago' },
    { id: 3, title: 'Exam Reminder', message: 'Algorithms midterm is scheduled for tomorrow at 10 AM.', type: 'warning', time: '3h ago' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-2xl font-bold text-white">Smart Notifications</h3>
        <button className="text-indigo-400 text-xs font-bold uppercase tracking-widest hover:underline">Mark all as read</button>
      </div>

      <div className="space-y-4">
        {alerts.map(a => (
          <div key={a.id} className="glass-card p-6 flex gap-6 items-start hover:border-white/20 transition-all cursor-pointer">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              a.type === 'info' ? 'bg-blue-500/10 text-blue-400' :
              a.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
              'bg-orange-500/10 text-orange-400'
            }`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-start mb-1">
                 <h4 className="font-bold text-white text-lg">{a.title}</h4>
                 <span className="text-[10px] text-slate-500 font-bold uppercase">{a.time}</span>
               </div>
               <p className="text-slate-400 text-sm leading-relaxed">{a.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
