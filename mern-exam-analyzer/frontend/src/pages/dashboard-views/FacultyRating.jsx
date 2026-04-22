import { useState } from 'react';

const FacultyRating = () => {
  const [reviews, setReviews] = useState([
    { faculty: 'Dr. Sarah Johnson', subject: 'Data Structures', initial: 'SRJ', status: 'Pending' },
    { faculty: 'Prof. Michael Chen', subject: 'Algorithms', initial: 'MHC', status: 'Reviewed' }
  ]);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    setReviews(reviews.map(r => r.initial === selectedFaculty.initial ? { ...r, status: 'Reviewed' } : r));
    setSelectedFaculty(null);
    setComment('');
    alert("Thank you for your feedback! It will help the faculty improve.");
  };

  return (
    <div className="space-y-8 animate-fade-in">
       <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-white">Course Evaluation</h3>
          <p className="text-slate-500 text-sm italic">Your feedback is anonymous and helps improve teaching quality.</p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((r, i) => (
             <div key={i} className="glass-card p-8 flex justify-between items-center group">
                <div>
                   <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{r.subject}</span>
                   <h4 className="text-xl font-bold text-white mt-1">{r.faculty}</h4>
                   <p className="text-slate-500 font-mono text-xs">{r.initial}</p>
                </div>
                <button 
                  onClick={() => setSelectedFaculty(r)}
                  disabled={r.status === 'Reviewed'}
                  className={`px-6 py-2.5 rounded-xl font-bold transition-all ${
                     r.status === 'Reviewed' 
                     ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                     : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20'
                  }`}
                >
                   {r.status === 'Reviewed' ? 'Evaluated' : 'Give Feedback'}
                </button>
             </div>
          ))}
       </div>

       {selectedFaculty && (
         <div className="modal-overlay">
            <div className="modal-content !max-w-xl p-10">
               <h3 className="text-2xl font-bold text-white mb-2">Rate {selectedFaculty.faculty}</h3>
               <p className="text-slate-500 text-sm mb-8">Subject: {selectedFaculty.subject}</p>
               
               <div className="space-y-8">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase mb-4 block">Overall Performance</label>
                    <div className="flex gap-4">
                       {[1,2,3,4,5].map(star => (
                          <button 
                            key={star} 
                            onClick={() => setRating(star)}
                            className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all ${
                               rating >= star ? 'bg-amber-500 text-white' : 'bg-slate-800 text-slate-500'
                            }`}
                          >
                             ★
                          </button>
                       ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase mb-4 block">Detailed Comments</label>
                    <textarea 
                      className="input-field h-32 resize-none"
                      placeholder="What did you like? What can be improved? (Be constructive)"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                  </div>

                  <div className="flex gap-4 pt-4">
                     <button onClick={() => setSelectedFaculty(null)} className="flex-1 py-4 text-slate-400 font-bold border border-slate-800 rounded-xl">Discard</button>
                     <button onClick={handleSubmit} className="btn-primary flex-1">Submit Analysis</button>
                  </div>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default FacultyRating;
