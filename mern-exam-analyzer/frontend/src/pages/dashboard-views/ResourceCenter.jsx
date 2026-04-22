import { useState, useRef, useEffect } from 'react';

const ResourceCenter = () => {
  const [activeTab, setActiveTab] = useState('slides');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChat, setSelectedChat] = useState({ id: 'group', name: 'Faculty Group Chat', initial: 'G', phone: '+8801700000000' });
  const [newMessage, setNewMessage] = useState('');
  const chatContainerRef = useRef(null);
  
  const faculties = [
    { id: 1, name: 'Dr. Sarah Johnson', initial: 'SRJ', status: 'Online', lastMsg: 'I analyzed the CSE201 scripts...', dept: 'CSE', phone: '+8801711111111' },
    { id: 2, name: 'Prof. Michael Chen', initial: 'MHC', status: 'Offline', lastMsg: 'Let\'s collaborate on the lab...', dept: 'EEE', phone: '+8801722222222' },
    { id: 3, name: 'Ms. Emily Davis', initial: 'EMD', status: 'Online', lastMsg: 'Semester reports are ready.', dept: 'Mathematics', phone: '+8801733333333' },
    { id: 4, name: 'Admin Hub', initial: 'ADM', status: 'Online', lastMsg: 'System updates at 2 PM', dept: 'Administration', phone: '+8801744444444' }
  ];

  // Message history state
  const [messages, setMessages] = useState({
    group: [
      { id: 1, sender: 'SRJ', text: "Hello team! I've uploaded the new Rubric for Data Structures. Please check the Shared Slides tab.", time: '12:42 PM', self: false },
      { id: 2, sender: 'YOU', text: "Got it! I am finalizing the Midterm marks using the new AI analyzer tool.", time: '12:45 PM', self: true }
    ],
    1: [{ id: 1, sender: 'SRJ', text: "Hi, let me know when you're free to discuss the CSE201 grading logic.", time: '10:00 AM', self: false }],
    2: [],
    3: [],
    4: [{ id: 1, sender: 'ADM', text: "Welcome to the Admin Support channel.", time: '09:00 AM', self: false }]
  });

  const filteredFaculties = faculties.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    f.initial.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg = {
      id: Date.now(),
      sender: 'YOU',
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      self: true
    };

    setMessages({
      ...messages,
      [selectedChat.id]: [...(messages[selectedChat.id] || []), msg]
    });
    setNewMessage('');
  };

  const openWhatsApp = () => {
    const phone = selectedChat.phone || '+8801700000000';
    window.open(`https://wa.me/${phone.replace(/\D/g, '')}`, '_blank');
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, selectedChat]);

  const [slides] = useState([
    { id: 1, title: 'Introduction to Graphs', faculty: 'Dr. Sarah', dept: 'CSE', date: '2023-11-10', downloads: 12 },
    { id: 2, title: 'Network Security Basics', faculty: 'Prof. Michael', dept: 'EEE', date: '2023-11-12', downloads: 45 },
    { id: 3, title: 'Calculus III Revision', faculty: 'Ms. Emily', dept: 'Math', date: '2023-11-15', downloads: 28 }
  ]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex gap-4 p-1 bg-slate-900 rounded-2xl w-fit border border-white/5">
        <button 
          onClick={() => setActiveTab('slides')}
          className={`px-8 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'slides' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
        >
          Shared Slides
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className={`px-8 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'chat' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
        >
          Faculty Lounge (Chat)
        </button>
      </div>

      {activeTab === 'slides' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="glass-card p-8 border-dashed border-2 border-slate-800 flex flex-col items-center justify-center text-center">
               <div className="w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center text-indigo-400 mb-4">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
               </div>
               <h4 className="text-white font-bold mb-1">Share a New Resource</h4>
               <p className="text-slate-500 text-xs mb-6">Upload PDFs, PPTs or Research Papers to the Faculty Hub.</p>
               <button className="btn-primary py-2 px-8 text-sm">Upload File</button>
            </div>

            <div className="glass-card overflow-hidden">
               <div className="p-4 bg-white/5 border-b border-white/5 font-bold text-xs uppercase tracking-widest text-slate-400">Trending in Department</div>
               <div className="p-4 space-y-4">
                  {[1,2].map(i => (
                    <div key={i} className="flex items-center gap-4 group cursor-pointer">
                       <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 font-bold border border-red-500/20">PDF</div>
                       <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-white truncate text-slate-300">Advanced AI Ethics v{i}.pdf</p>
                          <p className="text-[10px] text-slate-500">Shared by Admin • 2h ago</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-2">Faculty Shared Library</h4>
            {slides.map(s => (
              <div key={s.id} className="glass-card p-6 flex justify-between items-center group hover:bg-white/5 transition-all">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-indigo-600/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                   </div>
                   <div>
                      <p className="font-bold text-white group-hover:text-indigo-400 transition-all">{s.title}</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Shared by <span className="text-slate-300 font-bold">{s.faculty}</span> • {s.dept}</p>
                   </div>
                </div>
                <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-500 hover:text-white hover:bg-indigo-600 transition-all shadow-lg">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card h-[600px] flex overflow-hidden border-indigo-500/10 mt-4 animate-fade-in shadow-2xl">
           {/* Sidebar Chat List */}
           <div className="w-80 border-r border-white/5 bg-slate-900/50 flex flex-col">
              <div className="p-6 border-b border-white/5">
                 <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Find colleague (Initial)..." 
                      className="input-field h-12 text-xs pl-10" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <svg className="w-4 h-4 absolute left-3 top-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                 </div>
              </div>
              <div className="overflow-y-auto flex-1">
                 <div 
                   onClick={() => setSelectedChat({ id: 'group', name: 'Faculty Group Chat', initial: 'G', phone: '+8801700000000' })}
                   className={`p-4 flex gap-3 cursor-pointer hover:bg-white/5 transition-all ${selectedChat.id === 'group' ? 'bg-indigo-600/10 border-l-4 border-indigo-500' : ''}`}
                 >
                    <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-xs font-bold shrink-0 shadow-lg shadow-indigo-500/20">G</div>
                    <div className="min-w-0">
                       <p className="text-sm font-bold text-white">Group Hub</p>
                       <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-tighter">8 Online Members</p>
                    </div>
                 </div>

                 <div className="px-6 py-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">Direct Message</p>
                 </div>

                 {filteredFaculties.map((f) => (
                   <div 
                     key={f.id} 
                     onClick={() => setSelectedChat(f)}
                     className={`p-4 flex gap-3 cursor-pointer hover:bg-white/5 transition-all ${selectedChat.id === f.id ? 'bg-indigo-600/20 shadow-inner' : ''}`}
                   >
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold shrink-0 relative border border-white/5">
                         {f.initial}
                         <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${f.status === 'Online' ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
                      </div>
                      <div className="min-w-0">
                         <p className="text-sm font-bold text-white truncate">{f.name}</p>
                         <p className="text-[10px] text-slate-500 truncate">{f.lastMsg}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </div>

           {/* Active Chat Area */}
           <div className="flex-1 flex flex-col bg-slate-950/50">
              {/* Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-xs uppercase text-indigo-400">
                      {selectedChat.initial}
                    </div>
                    <div>
                       <p className="text-sm font-bold text-white uppercase tracking-widest">{selectedChat.name}</p>
                       <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Active Conversation</p>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <button 
                      onClick={openWhatsApp}
                      className="text-emerald-500 hover:text-white transition-all w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center hover:bg-emerald-500"
                    >
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </button>
                    <button 
                      onClick={openWhatsApp}
                      className="text-emerald-500 hover:text-white transition-all w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center hover:bg-emerald-500"
                    >
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    </button>
                 </div>
              </div>

              {/* Messages */}
              <div ref={chatContainerRef} className="flex-1 p-8 space-y-4 overflow-y-auto bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-fixed">
                 {(messages[selectedChat.id] || []).map((m) => (
                   <div key={m.id} className={`flex gap-3 ${m.self ? 'flex-row-reverse' : ''} animate-zoom-in`}>
                      {!m.self && <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] shrink-0 font-bold border border-white/5 uppercase">{m.sender}</div>}
                      <div className={`p-4 rounded-2xl border max-w-md shadow-lg ${
                        m.self ? 'bg-indigo-600 rounded-tr-none border-indigo-500 text-white' : 'bg-slate-900 rounded-tl-none border-white/5 text-slate-300'
                      }`}>
                         <p className="text-sm leading-relaxed">{m.text}</p>
                         <p className={`text-[9px] mt-2 font-bold uppercase tracking-widest ${m.self ? 'text-indigo-200' : 'text-slate-500'}`}>{m.time}</p>
                      </div>
                   </div>
                 ))}
                 {(messages[selectedChat.id] || []).length === 0 && (
                    <div className="h-full flex items-center justify-center text-slate-700 italic text-xs uppercase tracking-widest font-bold">
                       Start a meaningful conversation...
                    </div>
                 )}
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="p-6 bg-slate-900/50 border-t border-white/5">
                 <div className="flex gap-4">
                    <input 
                      type="text" 
                      placeholder={`Send a secure message to ${selectedChat.name}...`} 
                      className="input-field flex-1 h-12" 
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button type="submit" className="btn-primary w-12 h-12 flex items-center justify-center p-0 shadow-lg shadow-indigo-600/30">
                       <svg className="w-6 h-6 rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default ResourceCenter;
