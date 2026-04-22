import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Activity, Search } from 'lucide-react'

const logs = [
  { id: 1, name: 'Dr. Admin Professor', email: 'admin@exam.edu', role: 'Faculty', time: '2026-04-07 09:30 AM', ip: '192.168.1.10', status: 'Success' },
  { id: 2, name: 'John Doe', email: 'student2023@exam.edu', role: 'Student', time: '2026-04-07 09:15 AM', ip: '192.168.1.25', status: 'Success' },
  { id: 3, name: 'Jane Smith', email: 'student2024@exam.edu', role: 'Student', time: '2026-04-06 08:45 PM', ip: '192.168.1.42', status: 'Failed' },
  { id: 4, name: 'Dr. Alam', email: 'alam@exam.edu', role: 'Faculty', time: '2026-04-06 02:10 PM', ip: '192.168.1.18', status: 'Success' },
  { id: 5, name: 'Sarah Khan', email: 'sarah2022@exam.edu', role: 'Student', time: '2026-04-06 11:05 AM', ip: '192.168.1.99', status: 'Success' },
  { id: 6, name: 'Dr. Rahman', email: 'rahman@exam.edu', role: 'Faculty', time: '2026-04-05 06:00 PM', ip: '192.168.1.55', status: 'Failed' },
]

export default function LoginLogs() {
  const [search, setSearch] = useState('')

  const filtered = logs.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase()) ||
      l.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Login Activity Logs</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track who logged in, when, and whether they are faculty or student.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
          <Activity size={16} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">Live Tracking Active</span>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative mb-5 max-w-sm">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
            <Input
              placeholder="Search by name, email, or role..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Login Time</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">IP Address</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{log.name}</div>
                      <div className="text-xs text-slate-400">{log.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={[
                        'px-2 py-0.5 text-xs font-semibold rounded-full',
                        log.role === 'Faculty'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-purple-100 text-purple-700',
                      ].join(' ')}>
                        {log.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{log.time}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{log.ip}</td>
                    <td className="px-4 py-3">
                      <span className={[
                        'flex items-center gap-1.5 text-xs font-medium',
                        log.status === 'Success' ? 'text-emerald-600' : 'text-red-500',
                      ].join(' ')}>
                        <span className={[
                          'w-1.5 h-1.5 rounded-full inline-block',
                          log.status === 'Success' ? 'bg-emerald-500' : 'bg-red-500',
                        ].join(' ')} />
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Showing {filtered.length} of {logs.length} records · Live data from Django backend
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
