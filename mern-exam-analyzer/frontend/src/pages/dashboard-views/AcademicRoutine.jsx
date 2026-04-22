import { useState, useRef, useEffect } from 'react';

const AcademicRoutine = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [activeView, setActiveView] = useState('routine'); // routine, tasks, resources, exam
  const [syncForm, setSyncForm] = useState({ section: '', dept: '' });

  // Master Data categorized by date
  const [masterSchedule, setMasterSchedule] = useState({
    '2026-04-22': [ // WED
      { id: 1, time: '09:00 AM', subject: 'Data Structures', room: 'Room 402', type: 'Class', status: 'Live Now', roomStatus: 'Booked', resources: ['Lecture_04.pdf', 'Lab_Manual.pdf'], notes: [] },
      { id: 2, time: '11:00 AM', subject: 'Algorithm Quiz', room: 'Lab 2', type: 'Quiz', status: 'Upcoming', roomStatus: 'Empty after 11:30', resources: ['Quiz_Prep.pdf'], notes: ['Focus on Dynamic Programming'] }
    ],
    '2026-04-23': [ // THU
      { id: 3, time: '10:00 AM', subject: 'Database Systems', room: 'Room 501', type: 'Class', status: 'Upcoming', roomStatus: 'Available', resources: ['EntityRelation.pptx'], notes: [] },
      { id: 4, time: '02:00 PM', subject: 'Networking Lab', room: 'Cisco Lab', type: 'Assignment', status: 'Upcoming', roomStatus: 'Booked', resources: ['PacketTracer.pkt'], notes: ['Finish report by tonight'] }
    ],
    '2026-04-24': [], // FRI (Holiday)
    '2026-04-25': [], // SAT (Holiday)
    '2026-04-26': [ // SUN
      { id: 5, time: '09:30 AM', subject: 'Operating Systems', room: 'Room 303', type: 'Class', status: 'Upcoming', roomStatus: 'Available', resources: ['Process_Mgmt.pdf'], notes: [] }
    ],
    '2026-04-27': [ // MON
      { id: 6, time: '11:00 AM', subject: 'Machine Learning', room: 'Auditorium 1', type: 'Class', status: 'Upcoming', roomStatus: 'Available', resources: ['Intro_ML.pdf'], notes: [] }
    ]
  });

  const handleRoutineUpload = () => {
    if(!syncForm.section || !syncForm.dept) {
        alert("Please enter Section and Department first.");
        return;
    }
    setIsParsing(true);
    setTimeout(() => {
      // Logic for new routine based on section
      const newRoutine = {
        '2026-04-22': [
          { id: 10, time: '10:00 AM', subject: `AI for ${syncForm.dept}`, room: 'Lab A', type: 'Class', status: 'Live Now', roomStatus: 'Booked', resources: [], notes: [`Synched for Section ${syncForm.section}`] },
        ],
        '2026-04-23': [
          { id: 11, time: '01:00 PM', subject: `${syncForm.dept} Projects`, room: 'Project Room 1', type: 'Assignment', status: 'Upcoming', roomStatus: 'Available', resources: [], notes: [] },
        ]
      };
      setMasterSchedule(prev => ({...prev, ...newRoutine}));
      setIsParsing(false);
      setShowUploadModal(false);
      alert(`Routine Synced for Section ${syncForm.section}!`);
    }, 3000);
  };

  const [examSchedule, setExamSchedule] = useState([
    { code: 'CSE-402', title: 'Data Structures', date: '28 Apr, 2026', time: '10:00 AM', room: 'Building 5, Room 402', seat: 'Row A-12' },
    { code: 'CSE-405', title: 'Algorithms', date: '02 May, 2026', time: '10:00 AM', room: 'Building 2, Hall B', seat: 'Row C-08' }
  ]);

  const days = [
    { date: '2026-04-22', day: 'Wed', label: 'Today' },
    { date: '2026-04-23', day: 'Thu', label: 'Tomorrow' },
    { date: '2026-04-24', day: 'Fri', label: '24 Apr' },
    { date: '2026-04-25', day: 'Sat', label: '25 Apr' },
    { date: '2026-04-26', day: 'Sun', label: '26 Apr' },
    { date: '2026-04-27', day: 'Mon', label: '27 Apr' }
  ];

  const getDayName = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  };

  const isHoliday = (dateStr) => {
    const day = getDayName(dateStr);
    return day === 'Friday' || day === 'Saturday';
  };

  const currentSchedule = masterSchedule[selectedDate] || [];

  return (
    <div className="p-2 md:p-8 space-y-12 animate-in fade-in duration-700 pb-32">
       {/* High-End Header */}
       <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 bg-slate-950/40 p-8 rounded-[3rem] border border-white/5 backdrop-blur-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[120px] -mr-20 -mt-20"></div>
          <div className="space-y-3 relative z-10">
             <div className="flex items-center gap-3">
                <span className="w-12 h-1 bg-indigo-500 rounded-full"></span>
                <h2 className="text-xs font-black text-indigo-500 uppercase tracking-[0.4em]">ACADEMIC ANALYTICS</h2>
             </div>
             <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-none uppercase">
                Mission <span className="text-indigo-600">Control</span>
             </h1>
             <p className="text-slate-500 font-bold flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]"></span>
                {getDayName(selectedDate)}, {new Date(selectedDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}
             </p>
          </div>
          <button 
             onClick={() => setShowUploadModal(true)}
             className="group relative px-10 py-5 bg-white rounded-[2rem] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(79,70,229,0.3)]"
          >
             <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-all duration-500"></div>
             <span className="relative z-10 font-black text-slate-900 group-hover:text-white flex items-center gap-4 uppercase text-xs tracking-[0.2em] transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                AI Sync Routine
             </span>
          </button>
       </header>

       {/* View Switcher & Date Tabs */}
       <div className="flex flex-col lg:flex-row gap-8 justify-between items-center bg-black/40 p-5 rounded-[2.5rem] border border-white/5 backdrop-blur-2xl">
          <div className="flex gap-2 p-2 bg-slate-900/60 rounded-[2rem] border border-white/5 w-full lg:w-auto">
             {['routine', 'exam', 'tasks', 'resources'].map(v => (
                <button 
                  key={v}
                  onClick={() => setActiveView(v)}
                  className={`flex-1 min-w-[100px] py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${
                    activeView === v ? 'bg-indigo-600 text-white shadow-[0_10px_30px_rgba(79,70,229,0.4)]' : 'text-slate-500 hover:text-slate-200'
                  }`}
                >
                   {v === 'routine' ? 'Class' : v === 'exam' ? 'Exam' : v}
                </button>
             ))}
          </div>
          
          <div className="flex gap-4 overflow-x-auto w-full lg:w-auto scrollbar-hide px-2">
             {days.map((d, i) => (
                <button 
                  key={i}
                  onClick={() => setSelectedDate(d.date)}
                  className={`flex-shrink-0 min-w-[90px] px-8 py-5 rounded-[2rem] flex flex-col items-center border transition-all duration-500 ${
                     selectedDate === d.date ? 'bg-white border-white text-slate-900 shadow-3xl scale-110 z-10' : 'bg-black/20 border-white/5 text-slate-600 hover:border-indigo-500/30'
                  }`}
                >
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 opacity-60">{d.day}</span>
                   <span className="text-xl font-black">{d.label.split(' ')[0]}</span>
                </button>
             ))}
          </div>
       </div>

       <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Content Area */}
          <div className="xl:col-span-3 space-y-6">
             {activeView === 'exam' && (
                <div className="space-y-6">
                   <div className="flex justify-between items-center bg-red-600/10 p-6 rounded-2xl border border-red-500/20">
                      <div>
                         <h4 className="text-red-500 font-black uppercase tracking-widest text-xs">Emergency Alert</h4>
                         <p className="text-white font-bold">Final Term Examinations starting in 6 days.</p>
                      </div>
                      <button className="bg-red-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase">Download Admit Card</button>
                   </div>
                   {examSchedule.map((exam, idx) => (
                      <div key={idx} className="glass-card p-8 border-l-8 border-indigo-600 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                         <div className="space-y-1">
                            <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{exam.code}</p>
                            <h5 className="text-2xl font-black text-white">{exam.title}</h5>
                            <div className="flex gap-4 pt-2">
                               <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                  {exam.date}
                               </div>
                               <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                  {exam.time}
                               </div>
                            </div>
                         </div>
                         <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-center min-w-[150px]">
                            <p className="text-[9px] font-black text-slate-500 uppercase mb-1 tracking-widest">Confirmed Seat</p>
                            <p className="text-xl font-black text-white">{exam.seat}</p>
                            <p className="text-[10px] text-indigo-400 mt-1">{exam.room}</p>
                         </div>
                      </div>
                   ))}
                </div>
             )}

             {activeView === 'routine' && isHoliday(selectedDate) && (
                <div className="glass-card min-h-[400px] flex flex-col items-center justify-center text-center p-12 space-y-4">
                   <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-500 mb-4">
                      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                   </div>
                   <h3 className="text-3xl font-black text-white uppercase tracking-tight">Weekend Holiday</h3>
                   <p className="text-slate-500 font-bold max-w-sm">No classes scheduled for {getDayName(selectedDate)}. Time to refuel and focus on yourself!</p>
                   <button onClick={() => setActiveView('tasks')} className="mt-6 text-indigo-400 font-black uppercase text-[10px] tracking-widest border-b-2 border-indigo-500/0 hover:border-indigo-500 transition-all">Check Tasks Instead →</button>
                </div>
             )}

             {activeView === 'routine' && !isHoliday(selectedDate) && currentSchedule.length === 0 && (
                <div className="glass-card min-h-[400px] flex flex-col items-center justify-center text-center p-12 space-y-4 text-slate-500">
                   <p className="font-bold uppercase tracking-widest text-xs">No data available for this date.</p>
                </div>
             )}

             {activeView === 'routine' && !isHoliday(selectedDate) && currentSchedule.map((item, i) => (
                <div key={i} className="glass-card overflow-hidden group hover:border-indigo-500/30 transition-all duration-500">
                   <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
                      {/* Left: Time & Type */}
                      <div className="w-full md:w-32 flex flex-row md:flex-col justify-between md:justify-center items-center text-center gap-2">
                         <div className="text-2xl font-black text-white">{item.time.split(' ')[0]}</div>
                         <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.time.split(' ')[1]}</div>
                         <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border mt-2 ${
                            item.type === 'Quiz' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                            item.type === 'Assignment' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                            'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                         }`}>
                            {item.type}
                         </span>
                      </div>

                      <div className="hidden md:block h-16 w-px bg-white/5"></div>

                      {/* Middle: Subject & Room Radar */}
                      <div className="flex-1 space-y-4">
                         <div>
                            <div className="flex items-center gap-3 mb-1">
                               <h4 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-all">{item.subject}</h4>
                               {item.status === 'Live Now' && (
                                  <div className="flex items-center gap-1.5 px-2 py-0.5 bg-red-600 rounded-lg animate-pulse">
                                     <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                                     <span className="text-[8px] font-black text-white uppercase">Live</span>
                                  </div>
                               )}
                            </div>
                            <div className="flex items-center gap-4 text-xs font-bold font-mono">
                               <span className="text-slate-400 flex items-center gap-1.5">
                                  <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.244a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                  {item.room}
                               </span>
                               <span className={`flex items-center gap-1.5 ${item.roomStatus === 'Available' ? 'text-emerald-500' : 'text-orange-500'}`}>
                                  <div className={`w-1.5 h-1.5 rounded-full ${item.roomStatus === 'Available' ? 'bg-emerald-500' : 'bg-orange-500 animate-pulse'}`}></div>
                                  {item.roomStatus}
                               </span>
                            </div>
                         </div>

                         {/* Inline Resource Pill */}
                         <div className="flex flex-wrap gap-2 pt-2">
                            {item.resources.map((res, idx) => (
                               <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all cursor-pointer" onClick={() => alert(`Opening ${res}`)}>
                                  <svg className="w-3 h-3 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                  <span className="text-[10px] font-bold text-slate-300">{res}</span>
                               </div>
                            ))}
                            <button 
                              onClick={() => {
                                const note = prompt("Enter strategic note:");
                                if(note) setSchedule(schedule.map(s => s.id === item.id ? {...s, notes: [...s.notes, note]} : s));
                              }}
                              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all text-[10px] font-black uppercase"
                            >
                               + Add Note
                            </button>
                         </div>
                      </div>

                      {/* Right: Action Buttons */}
                      <div className="flex md:flex-col gap-3 w-full md:w-auto">
                         <button onClick={() => alert("Marked as Attended")} className="flex-1 md:w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-indigo-600 transition-all shadow-xl">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                         </button>
                         <button onClick={() => alert("Download Subject Summary")} className="flex-1 md:w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-purple-600 transition-all shadow-xl">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                         </button>
                      </div>
                   </div>
                   
                   {/* Expanded Personal Section */}
                   {item.notes.length > 0 && (
                      <div className="p-6 bg-slate-950/40 border-t border-white/5 flex flex-col gap-3">
                         <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Strategy & Notes</p>
                         <div className="flex flex-wrap gap-4">
                            {item.notes.map((n, idx) => (
                               <div key={idx} className="flex-1 min-w-[200px] bg-white/5 p-4 rounded-2xl text-xs text-slate-300 font-medium border-l-4 border-indigo-500 relative group/note">
                                  {n}
                                  <button 
                                    onClick={() => setSchedule(schedule.map(s => s.id === item.id ? {...s, notes: s.notes.filter((_, ni) => ni !== idx)} : s))}
                                    className="absolute top-2 right-2 opacity-0 group-hover/note:opacity-100 text-slate-500 hover:text-red-500"
                                  >
                                    ✕
                                  </button>
                               </div>
                            ))}
                         </div>
                      </div>
                   )}
                </div>
             ))}

             {activeView === 'tasks' && (
                <div className="space-y-6">
                   <div className="glass-card p-8 border-l-4 border-orange-500">
                      <div className="flex justify-between items-start">
                         <div>
                            <h5 className="text-xl font-bold text-white mb-2 underline">Algorithm Mid-Term Quiz</h5>
                            <p className="text-slate-500 text-sm italic">Status: Priority 1</p>
                         </div>
                         <button className="btn-primary py-2 px-4 text-xs" onClick={() => alert("Started Quiz Simulation")}>Take Mock Test</button>
                      </div>
                   </div>
                   <div className="glass-card p-8 border-l-4 border-purple-500">
                      <div className="flex justify-between items-start">
                         <div>
                            <h5 className="text-xl font-bold text-white mb-2 underline">Database Lab Submission</h5>
                            <p className="text-slate-500 text-sm italic">Status: 12 Hours Left</p>
                         </div>
                         <button className="btn-primary py-2 px-4 text-xs" onClick={() => alert("Upload dialog opened")}>Upload Report</button>
                      </div>
                   </div>
                </div>
             )}

             {activeView === 'resources' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {['Full Syllabus', 'Exam Archive 2023', 'Lab Manuals', 'Video Lectures'].map(res => (
                      <div key={res} className="glass-card p-6 flex items-center justify-between group hover:scale-[1.02] transition-all cursor-pointer" onClick={() => alert(`Downloading ${res}`)}>
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                            </div>
                            <span className="font-bold text-white">{res}</span>
                         </div>
                         <svg className="w-5 h-5 text-slate-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                      </div>
                   ))}
                </div>
             )}
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-8">
             <div className="glass-card p-8 border-indigo-500/20 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-indigo-500/10 flex items-center justify-center text-3xl mb-4 font-black text-indigo-400 border-2 border-indigo-500/20">
                   92%
                </div>
                <h5 className="font-bold text-white uppercase text-xs tracking-widest mb-1">Attendance</h5>
                <p className="text-[10px] text-slate-500 italic">4 classes missed so far</p>
             </div>

             <div className="glass-card p-8 border-purple-500/20">
                <h5 className="font-bold text-white mb-6 uppercase tracking-widest text-[10px]">Academic Pulse</h5>
                <div className="space-y-6">
                   <div className="flex items-center gap-4">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <div className="flex-1">
                         <p className="text-white font-bold text-xs">A+ Forecast</p>
                         <div className="h-1 bg-slate-800 rounded-full mt-2"><div className="h-full bg-emerald-500 w-4/5"></div></div>
                      </div>
                   </div>
                   <div className="flex items-center gap-4">
                      <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                      <div className="flex-1">
                         <p className="text-white font-bold text-xs">Quiz Radar</p>
                         <p className="text-[10px] text-slate-500 mt-1">2 Quizzes in 48 hours</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
       </div>

       {/* AI Sync Modal */}
       {showUploadModal && (
          <div className="modal-overlay">
             <div className="modal-content !max-w-2xl p-10 font-bold overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500/20">
                   <div className={`h-full bg-indigo-600 transition-all duration-[3000ms] ${isParsing ? 'w-full' : 'w-0'}`}></div>
                </div>
                
                <h3 className="text-3xl font-black text-white mb-2">Neural Routine Sync</h3>
                <p className="text-slate-500 text-sm mb-10 font-medium">Drag-and-drop your official university notice. Our AI will extract all classes, room numbers, and timings automatically.</p>
                
                <div className="grid grid-cols-2 gap-6 mb-8">
                   <div className="space-y-2">
                       <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Section / Batch</label>
                       <input 
                          type="text" 
                          placeholder="e.g. 52-A" 
                          className="input-field h-14 text-lg"
                          value={syncForm.section}
                          onChange={(e) => setSyncForm({...syncForm, section: e.target.value})}
                       />
                   </div>
                   <div className="space-y-2">
                       <label className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Department</label>
                       <input 
                          type="text" 
                          placeholder="e.g. CSE" 
                          className="input-field h-14 text-lg"
                          value={syncForm.dept}
                          onChange={(e) => setSyncForm({...syncForm, dept: e.target.value})}
                       />
                   </div>
                </div>

                <div 
                   onClick={() => handleRoutineUpload()}
                   className={`p-16 border-2 border-dashed rounded-[2.5rem] flex flex-col items-center gap-6 transition-all relative group cursor-pointer ${
                     isParsing ? 'border-indigo-600 bg-indigo-600/5' : 'border-slate-800 hover:border-indigo-500/30'
                   }`}
                >
                   {isParsing ? (
                     <div className="text-center space-y-6">
                        <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-indigo-500 animate-spin mx-auto shadow-xl shadow-indigo-500/20"></div>
                        <p className="text-indigo-400 text-lg font-black animate-pulse uppercase tracking-tighter">Analyzing Notice Patterns...</p>
                     </div>
                   ) : (
                     <>
                        <div className="w-24 h-24 rounded-[2rem] bg-slate-900 border border-white/5 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 group-hover:scale-110 transition-all group-hover:rotate-12">
                           <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        </div>
                        <div className="text-center">
                           <p className="text-white font-black text-xl mb-1">Click to Upload Official PDF</p>
                           <p className="text-slate-500 text-sm font-bold opacity-60">Handwritten notices or digital documents are supported.</p>
                        </div>
                     </>
                   )}
                </div>

                <div className="flex gap-4 mt-10">
                   <button onClick={() => setShowUploadModal(false)} className="flex-1 py-4 text-slate-500 font-black border border-slate-800 rounded-2xl hover:bg-white/5 transition-all uppercase tracking-widest text-xs">Back to Mission Control</button>
                </div>
             </div>
          </div>
       )}
    </div>
  );
};

export default AcademicRoutine;
