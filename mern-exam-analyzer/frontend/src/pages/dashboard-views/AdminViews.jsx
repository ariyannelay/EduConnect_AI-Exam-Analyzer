import { useState } from 'react';

export const ManageUsers = ({ type }) => {
  const [users, setUsers] = useState([
    { id: 1, name: 'Ariyana Ahmed', email: 'ariyan@example.com', role: type, status: 'Active' },
    { id: 2, name: 'Tanvir Rahman', email: 'tanvir@example.com', role: type, status: 'Active' }
  ]);

  const handleDelete = (id) => {
    if (window.confirm(`Are you sure you want to delete this ${type}?`)) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  return (
    <div className="glass-card p-8 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white uppercase tracking-wider">Manage {type}s</h3>
        <button className="btn-primary py-2 px-6 text-sm">+ Add {type}</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-white/5 text-slate-500 text-[10px] uppercase font-bold tracking-widest border-b border-white/5">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-white/5 transition-all group font-medium text-sm">
                <td className="px-6 py-4 text-white">{u.name}</td>
                <td className="px-6 py-4 text-slate-400">{u.email}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] border border-emerald-500/20">{u.status}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-indigo-400 hover:scale-110 transition-all font-bold px-2">✎</button>
                  <button onClick={() => handleDelete(u.id)} className="text-red-400 hover:scale-110 transition-all font-bold px-2">×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ManageCurriculum = () => {
   const [items, setItems] = useState([
     { id: 1, name: 'Computer Science', type: 'Department', code: 'CS' },
     { id: 2, name: 'Fall 2023', type: 'Semester', code: 'F23' },
     { id: 3, name: 'Data Structures', type: 'Course', code: 'CSE201' }
   ]);

   const handleDelete = (id) => {
     if (window.confirm("Remove this item from curriculum?")) {
       setItems(items.filter(i => i.id !== id));
     }
   };

   return (
     <div className="grid grid-cols-1 gap-8 animate-slide-up">
       <div className="flex gap-4 mb-4">
         <button className="btn-primary py-2 px-4 shadow-none">+ New Department</button>
         <button className="btn-primary py-2 px-4 shadow-none">+ New Semester</button>
         <button className="btn-primary py-2 px-4 shadow-none">+ New Course</button>
       </div>
       <div className="glass-card p-6">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {items.map(item => (
             <div key={item.id} className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-indigo-500/20 transition-all group relative">
               <button 
                 onClick={() => handleDelete(item.id)}
                 className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/10 text-red-500 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
               >
                 ×
               </button>
               <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">{item.type}</span>
               <h4 className="text-white font-bold text-lg mt-1">{item.name}</h4>
               <p className="text-indigo-400 font-mono text-xs mt-1">{item.code}</p>
             </div>
           ))}
         </div>
       </div>
     </div>
   );
};
