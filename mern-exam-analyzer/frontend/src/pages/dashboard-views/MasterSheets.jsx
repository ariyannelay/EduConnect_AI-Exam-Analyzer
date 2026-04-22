import { useState } from 'react';

const MasterSheets = () => {
  const [sheets, setSheets] = useState([
    { id: 1, course: 'Data Structures', code: 'CSE201', date: '2023-10-15', status: 'Active', fileName: 'ds_master_v1.pdf' },
    { id: 2, course: 'Algorithms', code: 'CSE202', date: '2023-10-10', status: 'Draft', fileName: 'algo_key.docx' }
  ]);
  const [editingSheet, setEditingSheet] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSheetData, setNewSheetData] = useState({ course: '', code: '', file: null });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreate = () => {
    if (!newSheetData.course || !newSheetData.code) return;
    const newSheet = { 
      id: Date.now(), 
      ...newSheetData, 
      date: new Date().toISOString().split('T')[0], 
      status: 'Active',
      fileName: newSheetData.file ? newSheetData.file.name : 'No file'
    };
    setSheets([newSheet, ...sheets]);
    setShowAddModal(false);
    setNewSheetData({ course: '', code: '', file: null });
    showToast("Master answer sheet uploaded successfully!");
  };

  const handleUpdate = () => {
    setSheets(sheets.map(s => s.id === editingSheet.id ? editingSheet : s));
    setEditingSheet(null);
    showToast("Master sheet updated!");
  };

  const handleDelete = () => {
    setSheets(sheets.filter(s => s.id !== showDeleteConfirm));
    setShowDeleteConfirm(null);
    showToast("Master sheet deleted.");
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {toast && (
        <div className="fixed top-24 right-10 z-[100] bg-indigo-600 text-white px-6 py-3 rounded-xl shadow-2xl animate-slide-up font-bold">
          {toast}
        </div>
      )}

      <div className="flex justify-between items-center bg-indigo-500/5 p-6 rounded-2xl border border-indigo-500/10">
        <div>
          <h3 className="text-xl font-bold text-white">Master Answer Repository</h3>
          <p className="text-slate-400 text-sm">Upload master solutions ( khata ) for automated matching.</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2 shadow-[0_0_20px_rgba(79,70,229,0.4)] animate-pulse hover:animate-none"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Upload Master Sheet (Khata)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sheets.map(sheet => (
          <div key={sheet.id} className="glass-card p-6 flex flex-col group hover:border-indigo-500/30 transition-all gap-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-white">{sheet.course}</h4>
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">{sheet.code}</span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Uploaded: {sheet.date}</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setEditingSheet(sheet)}
                  className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-white transition-all hover:bg-indigo-500/20"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(sheet.id)}
                  className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 hover:text-red-400 transition-all hover:bg-red-500/10"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
            
            <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex items-center justify-between group/file">
               <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2.5 bg-indigo-500/10 rounded-lg text-indigo-400 group-hover/file:bg-indigo-500 group-hover/file:text-white transition-all">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                  </div>
                  <div className="truncate">
                     <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none mb-1">Attached Solution</p>
                     <p className="text-sm font-semibold text-white truncate">{sheet.fileName}</p>
                  </div>
               </div>
               <button className="text-xs font-bold text-indigo-400 hover:text-white transition-all px-3 py-1.5 rounded-lg border border-indigo-500/20 hover:bg-indigo-500">
                  View
               </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content !max-w-md p-8">
            <h3 className="text-xl font-bold text-white mb-6">Upload Master Answer</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Course Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. Data Structures"
                  value={newSheetData.course}
                  onChange={e => setNewSheetData({...newSheetData, course: e.target.value})}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Course Code</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="e.g. CSE201"
                  value={newSheetData.code}
                  onChange={e => setNewSheetData({...newSheetData, code: e.target.value})}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Upload Answer Key (PDF/IMG)</label>
                <div className="relative">
                   <button className="w-full py-4 rounded-xl border border-dashed border-slate-700 text-slate-500 text-sm hover:border-indigo-500 hover:text-indigo-400 transition-all bg-slate-900 flex flex-col items-center justify-center gap-2">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                      {newSheetData.file ? newSheetData.file.name : 'Choose File or Drag here'}
                      <input 
                        type="file" 
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={e => setNewSheetData({...newSheetData, file: e.target.files[0]})}
                      />
                   </button>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setShowAddModal(false)} className="flex-1 py-3 text-slate-400 font-bold border border-slate-800 rounded-xl">Cancel</button>
                <button onClick={handleCreate} className="btn-primary flex-1">Create & Upload</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingSheet && (
        <div className="modal-overlay">
          <div className="modal-content !max-w-md p-8">
            <h3 className="text-xl font-bold text-white mb-6">Edit Master Sheet</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Course Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={editingSheet.course}
                  onChange={e => setEditingSheet({...editingSheet, course: e.target.value})}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Course Code</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={editingSheet.code}
                  onChange={e => setEditingSheet({...editingSheet, code: e.target.value})}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setEditingSheet(null)} className="flex-1 py-3 text-slate-400 font-bold border border-slate-800 rounded-xl">Cancel</button>
                <button onClick={handleUpdate} className="btn-primary flex-1">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content !max-w-sm p-8 text-center text-white">
            <h3 className="text-xl font-bold mb-2">Delete Master Sheet?</h3>
            <p className="text-slate-400 text-sm mb-8">This will remove the master solution for this subject permanently.</p>
            <div className="flex gap-3">
               <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-3 text-slate-400 font-bold border border-slate-800 rounded-xl">Cancel</button>
               <button onClick={handleDelete} className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterSheets;
