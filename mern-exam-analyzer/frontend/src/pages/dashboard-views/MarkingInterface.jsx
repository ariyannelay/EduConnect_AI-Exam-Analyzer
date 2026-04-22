import { useState } from 'react';

const MarkingInterface = ({ script, onSave, onCancel }) => {
  const [marks, setMarks] = useState(85);
  const [feedback, setFeedback] = useState("Strong logical flow in the first half. However, the complexity analysis for the recursive function was slightly inaccurate.");

  return (
    <div className="modal-overlay">
      <div className="modal-content !max-w-6xl h-[90vh] flex flex-col">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
          <div>
            <h3 className="text-xl font-bold text-white">Advanced Grade Review</h3>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Script ID: {script?.id || 'SCR-2023-01'}</p>
          </div>
          <button onClick={onCancel} className="text-slate-500 hover:text-white transition-all">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Script View */}
          <div className="flex-1 bg-slate-950 p-6 overflow-y-auto border-r border-white/5">
             <div className="aspect-[3/4] w-full bg-slate-900 rounded-xl border border-white/5 flex items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-t from-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end p-6">
                   <p className="text-xs text-white bg-indigo-500 px-3 py-1 rounded-full">Zoom in to view handwriting</p>
                </div>
                <div className="text-center p-10">
                   <svg className="w-16 h-16 text-slate-800 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                   <p className="text-slate-700 font-bold uppercase tracking-tighter text-2xl">[ STUDENT SCRIPT IMAGE ]</p>
                </div>
             </div>
          </div>

          {/* AI Analysis & Feedback */}
          <div className="w-[450px] bg-slate-900/30 p-8 overflow-y-auto space-y-8">
             <div>
               <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">AI Insight Breakdown</h4>
               <div className="space-y-4">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-xs font-bold text-slate-400">Semantic Accuracy</p>
                      <p className="text-emerald-400 font-bold text-sm">92%</p>
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 w-[92%]"></div>
                    </div>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-xs font-bold text-slate-400">Rubric Compliance</p>
                      <p className="text-orange-400 font-bold text-sm">78%</p>
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 w-[78%]"></div>
                    </div>
                  </div>
               </div>
             </div>

             <div>
               <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-4">Manual Marking</h4>
               <div className="flex items-center gap-6 mb-6">
                  <div className="flex-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Adjust Score</p>
                    <input 
                      type="number" 
                      value={marks} 
                      onChange={(e) => setMarks(e.target.value)}
                      className="input-field text-3xl font-bold text-indigo-400"
                    />
                  </div>
                  <div className="pt-6">
                    <p className="text-2xl font-bold text-slate-700">/ 100</p>
                  </div>
               </div>
               
               <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Faculty Feedback</p>
               <textarea 
                 rows="5"
                 value={feedback}
                 onChange={(e) => setFeedback(e.target.value)}
                 className="input-field resize-none text-sm leading-relaxed"
                 placeholder="Type your feedback for the student..."
               ></textarea>
             </div>

             <div className="pt-6">
                <button 
                  onClick={() => onSave({ marks, feedback })}
                  className="btn-primary w-full py-4 text-lg"
                >
                  Confirm & Publish Grade
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarkingInterface;
