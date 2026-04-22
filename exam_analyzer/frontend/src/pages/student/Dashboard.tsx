import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { TrendingUp, BookOpen, BrainCircuit, Bell, AlertTriangle, Star } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useNavigate } from 'react-router-dom'

const cgpaData = [
  { semester: 'S1', cgpa: 3.2 },
  { semester: 'S2', cgpa: 3.4 },
  { semester: 'S3', cgpa: 3.5 },
  { semester: 'S4', cgpa: 3.7 },
  { semester: 'S5', cgpa: 3.82 },
]

const recentResults = [
  { course: 'SWE311', name: 'Software Engineering Final', score: 89, total: 100, grade: 'A' },
  { course: 'CSE211', name: 'Data Structures Midterm', score: 74, total: 100, grade: 'B+' },
  { course: 'CSE401', name: 'AI/ML Quiz 2', score: 95, total: 100, grade: 'A+' },
]

export default function StudentDashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Hello, {user?.first_name || 'Student'} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Your academic performance at a glance.</p>
        </div>
        <div className="text-right bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
          <div className="text-xs text-slate-500 font-medium">Current CGPA</div>
          <div className="text-3xl font-bold text-emerald-600">3.82</div>
          <div className="text-xs text-slate-400">out of 4.00</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* CGPA Chart */}
          <Card>
            <CardHeader>
              <CardTitle>
                <TrendingUp size={18} className="text-emerald-600" />
                CGPA Progression
              </CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cgpaData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="semester" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[3.0, 4.0]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }}
                  />
                  <Line type="monotone" dataKey="cgpa" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent results */}
          <Card>
            <CardHeader>
              <CardTitle>
                <Star size={18} className="text-blue-600" />
                Recent Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentResults.map((r) => (
                  <div key={r.course} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div>
                      <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded mr-2">{r.course}</span>
                      <span className="text-sm font-medium text-slate-700">{r.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-slate-600">{r.score}/{r.total}</span>
                      <span className={[
                        'text-sm font-bold px-2 py-0.5 rounded',
                        r.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700',
                      ].join(' ')}>
                        {r.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full"
                onClick={() => navigate('/student/results')}
              >
                View All Results
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* AI Buddy */}
          <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
            <CardHeader>
              <CardTitle className="text-emerald-800">
                <BrainCircuit size={18} />
                AI Study Buddy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-emerald-700 leading-relaxed">
                You are doing great! Based on your recent marks, review 
                <strong> Design Patterns</strong> next — it appears in 85% of SWE311 finals. 
                Also, your CSE211 score is improving steadily. Keep it up!
              </p>
              <Button
                size="sm"
                className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={() => navigate('/student/buddy')}
              >
                Open Study Buddy
              </Button>
            </CardContent>
          </Card>

          {/* Waiver tracker */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                <TrendingUp size={16} className="text-blue-600" />
                Waiver Target
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Target CGPA</span>
                <span className="font-bold text-blue-600">3.85</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5">
                <div className="bg-blue-500 h-2.5 rounded-full transition-all" style={{ width: '96%' }} />
              </div>
              <p className="text-xs text-slate-500 mt-2">
                You need avg <strong>87%</strong> in remaining finals to achieve waiver.
              </p>
            </CardContent>
          </Card>

          {/* Weak areas */}
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="text-amber-800 text-sm">
                <AlertTriangle size={16} />
                Needs Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  Algorithm Time Complexity (CSE211)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  Database Normalization (CSE301)
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  Assignment 3 deadline in 3 days
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                <Bell size={16} className="text-purple-600" />
                Recent Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="p-2 bg-blue-50 rounded border border-blue-100">📢 SWE311 Final results published</div>
                <div className="p-2 bg-amber-50 rounded border border-amber-100">⏰ CSE211 Assignment due in 3 days</div>
                <div className="p-2 bg-emerald-50 rounded border border-emerald-100">✅ Access request approved by Dr. Alam</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
