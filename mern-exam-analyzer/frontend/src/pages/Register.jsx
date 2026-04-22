import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'student',
    className: '', section: '', studentId: '',
    department: '', employeeId: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('http://localhost:5000/api/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg-gradient)]">
      <div className="glass-card w-full max-w-xl p-8 transition-all duration-500">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white mb-2">Join EduConnect</h1>
          <p className="text-slate-400">Scale your academic journey with AI</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl mb-6 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-2">Select Your Role</label>
            <div className="flex gap-4">
              {['student', 'teacher'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setFormData({...formData, role})}
                  className={`flex-1 py-3 rounded-xl border transition-all ${
                    formData.role === role 
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-400 shadow-lg shadow-indigo-500/10' 
                    : 'bg-slate-900/50 border-slate-700/50 text-slate-500'
                  }`}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
            <input type="text" className="input-field" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
            <input type="email" className="input-field" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
            <input type="password" className="input-field" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
          </div>

          {formData.role === 'student' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Student ID</label>
                <input type="text" className="input-field" value={formData.studentId} onChange={(e) => setFormData({...formData, studentId: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Class Name</label>
                <input type="text" className="input-field" value={formData.className} onChange={(e) => setFormData({...formData, className: e.target.value})} />
              </div>
            </>
          )}

          {formData.role === 'teacher' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Employee ID</label>
                <input type="text" className="input-field" value={formData.employeeId} onChange={(e) => setFormData({...formData, employeeId: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Department</label>
                <input type="text" className="input-field" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} />
              </div>
            </>
          )}

          <div className="md:col-span-2 mt-4">
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? 'Creating Account...' : 'Get Started'}
            </button>
          </div>
        </form>

        <p className="text-center mt-8 text-slate-400 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
