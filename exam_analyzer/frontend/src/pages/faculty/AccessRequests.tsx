import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Users, CheckCircle, XCircle } from 'lucide-react'

interface Request {
  id: number
  from: string
  material: string
  course: string
  date: string
  status: 'Pending' | 'Approved' | 'Rejected'
}

const demoRequests: Request[] = [
  { id: 1, from: 'Dr. Alam', material: 'Lecture 4: Neural Networks Slides', course: 'CSE401', date: '2026-04-05', status: 'Pending' },
  { id: 2, from: 'Dr. Rahman', material: 'Chapter 1: Intro to AI', course: 'CSE401', date: '2026-04-03', status: 'Approved' },
  { id: 3, from: 'Dr. Karim', material: 'Midterm Grading Rubric', course: 'SWE311', date: '2026-04-01', status: 'Rejected' },
]

export default function AccessRequests() {
  const [requests, setRequests] = useState(demoRequests)

  const update = (id: number, status: 'Approved' | 'Rejected') => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Access Requests</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage requests from other faculty members to access your materials.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <Users size={18} className="text-purple-600" />
            Incoming Requests ({requests.filter((r) => r.status === 'Pending').length} pending)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-slate-50"
              >
                <div>
                  <div className="font-semibold text-slate-800">{req.from}</div>
                  <div className="text-sm text-slate-600 mt-0.5">
                    Requested: <span className="font-medium">{req.material}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {req.course} · {req.date}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {req.status === 'Pending' ? (
                    <>
                      <Button size="sm" variant="secondary" onClick={() => update(req.id, 'Approved')}>
                        <CheckCircle size={14} /> Approve
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => update(req.id, 'Rejected')}>
                        <XCircle size={14} /> Reject
                      </Button>
                    </>
                  ) : (
                    <span
                      className={[
                        'px-3 py-1 rounded-full text-xs font-semibold',
                        req.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-600',
                      ].join(' ')}
                    >
                      {req.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
