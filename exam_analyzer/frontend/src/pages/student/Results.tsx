import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const results = [
  { course: 'SWE311', name: 'Software Engineering', midterm: 82, final: 89, grade: 'A', points: 4.0 },
  { course: 'CSE211', name: 'Data Structures', midterm: 68, final: 74, grade: 'B+', points: 3.5 },
  { course: 'CSE401', name: 'AI Fundamentals', midterm: 91, final: 95, grade: 'A+', points: 4.0 },
  { course: 'MAT201', name: 'Discrete Mathematics', midterm: 75, final: 78, grade: 'A-', points: 3.7 },
]

const barData = results.map((r) => ({ course: r.course, Midterm: r.midterm, Final: r.final }))

export default function StudentResults() {
  const cgpa = (results.reduce((s, r) => s + r.points, 0) / results.length).toFixed(2)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Academic Results</h1>
          <p className="text-sm text-slate-500 mt-0.5">Published marks from all evaluated exams.</p>
        </div>
        <div className="text-right bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
          <div className="text-xs text-slate-500">Calculated CGPA</div>
          <div className="text-2xl font-bold text-emerald-600">{cgpa}</div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <TrendingUp size={18} className="text-blue-600" />
            Score Comparison by Course
          </CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="course" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }} />
              <Bar dataKey="Midterm" fill="#93c5fd" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Final" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200">
                <tr>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase">Course</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase">Midterm</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase">Final</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase">Grade</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-slate-500 uppercase">Grade Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.course} className="hover:bg-slate-50">
                    <td className="px-3 py-3">
                      <div className="font-semibold text-slate-800">{r.course}</div>
                      <div className="text-xs text-slate-400">{r.name}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{r.midterm}/100</td>
                    <td className="px-3 py-3 font-semibold text-blue-700">{r.final}/100</td>
                    <td className="px-3 py-3">
                      <span className={[
                        'px-2 py-0.5 rounded text-xs font-bold',
                        r.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700',
                      ].join(' ')}>
                        {r.grade}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-700">{r.points}</td>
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
