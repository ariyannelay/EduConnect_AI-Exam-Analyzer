import { useState } from 'react';
import axios from 'axios';

export default function UploadScript() {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('');
  const [examName, setExamName] = useState('');
  const [studentIdentified, setStudentIdentified] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);
    formData.append('examName', examName);
    formData.append('studentIdentified', studentIdentified);

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/teacher/upload-answer-script', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setMessage('Upload successful: ' + response.data.message);
      setFile(null);
      setSubject('');
      setExamName('');
      setStudentIdentified('');
    } catch (error) {
      setMessage('Upload failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 max-w-2xl">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Upload Answer Script</h2>
      {message && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
          <input type="text" required value={subject} onChange={e => setSubject(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Exam Name</label>
          <input type="text" required value={examName} onChange={e => setExamName(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Student Name / ID (Optional)</label>
          <input type="text" value={studentIdentified} onChange={e => setStudentIdentified(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">File (PDF/Image)</label>
          <input type="file" onChange={e => setFile(e.target.files[0])}
            className="w-full px-4 py-2 border rounded-lg" required />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white font-medium py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50">
          {loading ? 'Uploading...' : 'Upload Script'}
        </button>
      </form>
    </div>
  );
}
