import { useState } from 'react';

const EmptyRooms = () => {
  const [filter, setFilter] = useState('all');

  const rooms = [
    { id: '402', building: 'Engineering', status: 'Available', type: 'Lab', capacity: 45, till: '11:00 AM' },
    { id: '105', building: 'Arts & Social', status: 'Booked', type: 'Classroom', capacity: 60, till: '02:00 PM' },
    { id: 'Audit-A', building: 'Main Plaza', status: 'Available', type: 'Auditorium', capacity: 300, till: '04:00 PM' },
    { id: 'Seminar-2', building: 'Engineering', status: 'Available', type: 'Seminar', capacity: 25, till: '12:30 PM' }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="flex justify-between items-end border-b border-indigo-500/10 pb-6">
          <div>
             <h3 className="text-3xl font-bold text-white">Live Space Finder</h3>
             <p className="text-slate-500 text-sm mt-1">Real-time availability of classrooms and laboratories across the campus.</p>
          </div>
          <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-white/5">
             <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'all' ? 'bg-indigo-600' : 'text-slate-500'}`}>All</button>
             <button onClick={() => setFilter('Available')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'Available' ? 'bg-emerald-600' : 'text-slate-500'}`}>Empty Only</button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {rooms.filter(r => filter === 'all' || r.status === filter).map(room => (
             <div key={room.id} className="glass-card p-6 flex flex-col relative overflow-hidden group">
                {/* Status Dot */}
                <div className={`absolute top-0 right-0 p-4`}>
                   <div className={`w-2.5 h-2.5 rounded-full shadow-lg ${room.status === 'Available' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                </div>

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{room.building}</p>
                <h4 className="text-2xl font-black text-white mb-6">Room {room.id}</h4>
                
                <div className="space-y-3 mb-8 flex-1">
                   <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Type</span>
                      <span className="text-xs text-slate-300 font-bold">{room.type}</span>
                   </div>
                   <div className="flex justify-between items-center bg-white/5 p-2 rounded-lg">
                      <span className="text-[10px] text-slate-500 uppercase font-bold">Seats</span>
                      <span className="text-xs text-slate-300 font-bold">{room.capacity}</span>
                   </div>
                </div>

                <div className="mt-auto">
                   {room.status === 'Available' ? (
                     <div className="flex flex-col gap-3">
                        <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Free until {room.till}</p>
                        <button className="w-full btn-primary py-2 text-xs">Request Slot</button>
                     </div>
                   ) : (
                     <p className="text-[10px] text-red-400 font-bold uppercase py-2">Occupied by Batch 48</p>
                   )}
                </div>
             </div>
          ))}
       </div>

       {/* Map Placeholder */}
       <div className="glass-card p-2 rounded-[2rem] aspect-video relative overflow-hidden flex items-center justify-center grayscale opacity-50 group hover:grayscale-0 hover:opacity-100 transition-all duration-700">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <div className="relative text-center">
             <div className="w-20 h-20 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 mx-auto mb-4 border border-indigo-500/50">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7l5-2.5L19.553 7.276A1 1 0 0121 8.182v10.736a1 1 0 01-1.447.894L15 17l-6 3z" /></svg>
             </div>
             <p className="text-white font-bold text-xl uppercase tracking-tighter">Interactive Campus Map</p>
             <p className="text-slate-500 text-sm mt-1 uppercase tracking-widest font-medium">Coming Soon in Next Sync</p>
          </div>
       </div>
    </div>
  );
};

export default EmptyRooms;
