import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import {
  FileText, Users, CheckCircle, BarChart2,
  UploadCloud, BrainCircuit, Clock, TrendingUp,
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useNavigate } from 'react-router-dom'

const performanceData = [
  { exam: 'Fall 24 Mid', avg: 64 },
  { exam: 'Fall 24 Final', avg: 71 },
  { exam: 'Spr 25 Mid', avg: 68 },
  { exam: 'Spr 25 Final', avg: 79 },
]

const recentEvals = [
  { student: '2023-CS-101', exam: 'SWE311 Final', score: '83/100', status: 'Published' },
  { student: '2023-CS-102', exam: 'SWE311 Final', score: '91/100', status: 'Published' },
  { student: '2024-CS-010', exam: 'CSE211 Mid', score: '—', status: 'Pending' },
]

export default function FacultyDashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.first_name || 'Professor'} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Here is your academic management overview.</p>
        </div>
        <Button onClick={() => navigate('/faculty/evaluate')} className="hidden sm:flex">
          <UploadCloud size={16} /> Evaluate Script
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Uploaded Materials', value: '18', icon: FileText, color: 'bg-blue-50 text-blue-600' },
          { label: 'Pending Scripts', value: '7', icon: CheckCircle, color: 'bg-amber-50 text-amber-600' },
          { label: 'Access Requests', value: '3', icon: Users, color: 'bg-purple-50 text-purple-600' },
          { label: 'Results Published', value: '42', icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon size={20} />
              </div>
              <div className="text-2xl font-bold text-slate-900">{value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <BarChart2 size={18} className="text-blue-600" />
              Class Performance Trend
            </CardTitle>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="exam" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }}
                />
                <Line type="monotone" dataKey="avg" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#2563eb' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card>
          <CardHeader>
            <CardTitle>
              <Clock size={18} className="text-slate-500" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Upload Material', path: '/faculty/materials', icon: UploadCloud, color: 'text-blue-600' },
              { label: 'Evaluate Script', path: '/faculty/evaluate', icon: CheckCircle, color: 'text-emerald-600' },
              { label: 'AI Assistant', path: '/faculty/ai-helper', icon: BrainCircuit, color: 'text-purple-600' },
              { label: 'View Logs', path: '/faculty/logs', icon: Users, color: 'text-amber-600' },
            ].map(({ label, path, icon: Icon, color }) => (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="flex items-center gap-3 w-full p-2.5 rounded-lg hover:bg-slate-50 transition-colors text-left"
              >
                <Icon size={16} className={color} />
                <span className="text-sm font-medium text-slate-700">{label}</span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent evaluations */}
      <Card>
        <CardHeader>
          <CardTitle>
            <CheckCircle size={18} className="text-emerald-600" />
            Recent Evaluations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Student ID</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Exam</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Score</th>
                  <th className="text-left py-2 px-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentEvals.map((row, i) => (
                  <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono text-xs text-slate-600">{row.student}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{row.exam}</td>
                    <td className="py-3 px-3 font-semibold text-blue-700">{row.score}</td>
                    <td className="py-3 px-3">
                      <span className={[
                        'px-2 py-0.5 rounded-full text-xs font-semibold',
                        row.status === 'Published'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700',
                      ].join(' ')}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
