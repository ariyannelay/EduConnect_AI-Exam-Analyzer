import { useState } from 'react';

const UploadExam = () => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, processing, done

  const handleFile = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      startSimulation();
    }
  };

  const startSimulation = () => {
    setStatus('uploading');
    setTimeout(() => {
      setStatus('processing');
      setTimeout(() => setStatus('done'), 3000);
    }, 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-10 py-10 animate-fade-in">
      <div className="text-center">
        <h3 className="text-3xl font-extrabold text-white mb-2">Deploy AI Exam Analyzer</h3>
        <p className="text-slate-400">Upload handwritten scripts for automated semantic grading.</p>
      </div>

      <div 
        className={`glass-card p-16 border-2 border-dashed transition-all flex flex-col items-center justify-center text-center gap-6 ${
          dragActive ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer); }}
      >
        {status === 'idle' && (
          <>
            <div className="w-20 h-20 rounded-2xl bg-slate-900 flex items-center justify-center text-slate-500">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            </div>
            <div>
              <p className="text-white font-bold text-lg mb-1">Drag and drop scripts here</p>
              <p className="text-slate-500 text-sm">PNG, JPG, or PDF up to 20MB</p>
            </div>
            <label className="btn-primary cursor-pointer">
              Browse Files
              <input type="file" className="hidden" onChange={handleFile} accept="image/*,.pdf" />
            </label>
          </>
        )}

        {status !== 'idle' && (
          <div className="w-full space-y-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-indigo-400 font-bold uppercase tracking-widest text-xs">
                {status === 'uploading' ? 'Uploading Script...' : status === 'processing' ? 'Running OCR & AI Analysis...' : 'Analysis Complete'}
              </span>
              <span className="text-slate-500 text-xs font-bold">{status === 'done' ? '100%' : '65%'}</span>
            </div>
            <div className="h-3 bg-slate-900 rounded-full overflow-hidden">
              <div className={`h-full bg-indigo-500 transition-all duration-1000 ${status === 'uploading' ? 'w-1/3' : status === 'processing' ? 'w-2/3' : 'w-full'}`}></div>
            </div>
            {status === 'done' && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl animate-zoom-in">
                <div className="flex gap-4 items-start text-left">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <div>
                    <h5 className="font-bold text-white">Suggested Marks: 85/100</h5>
                    <p className="text-sm text-slate-400 mt-1">OCR successfully extracted 420 words with 94% confidence. AI detected strong logic in Q1 but weak syntax in Q3.</p>
                    <button className="mt-4 text-indigo-400 font-bold text-sm hover:underline">View Detailed Breakdown</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadExam;
