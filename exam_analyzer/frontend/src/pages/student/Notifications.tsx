import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Bell, CheckCircle, Clock, AlertTriangle } from 'lucide-react'

const notifications = [
  { id: 1, type: 'success', title: 'Result Published', body: 'Your SWE311 Final marks have been published by faculty.', time: '2 hours ago' },
  { id: 2, type: 'warning', title: 'Assignment Due Soon', body: 'CSE211 Assignment 3 is due in 3 days. Do not forget!', time: '5 hours ago' },
  { id: 3, type: 'info', title: 'Access Request Approved', body: 'Dr. Alam approved your request to access Chapter 5 slides.', time: '1 day ago' },
  { id: 4, type: 'warning', title: 'Exam Reminder', body: 'CSE401 Final Exam scheduled in 7 days. Study pattern analysis available in Buddy.', time: '2 days ago' },
  { id: 5, type: 'success', title: 'Community Answer Upvoted', body: 'Your answer on Singleton Pattern received 5 upvotes.', time: '3 days ago' },
]

const typeStyles: Record<string, { icon: typeof CheckCircle; bg: string; text: string }> = {
  success: { icon: CheckCircle, bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700' },
  warning: { icon: AlertTriangle, bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700' },
  info: { icon: Bell, bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700' },
}

export default function StudentNotifications() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-0.5">Your academic reminders, result alerts, and updates — all in one place.</p>
        </div>
        <div className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full">
          {notifications.filter((n) => n.type !== 'success').length} Unread
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <Bell size={18} className="text-purple-600" />
            All Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {notifications.map((n) => {
              const { icon: Icon, bg, text } = typeStyles[n.type]
              return (
                <div key={n.id} className={['flex gap-4 p-4 rounded-xl border', bg].join(' ')}>
                  <Icon size={20} className={[text, 'flex-shrink-0 mt-0.5'].join(' ')} />
                  <div className="flex-1 min-w-0">
                    <div className={['font-semibold text-sm', text].join(' ')}>{n.title}</div>
                    <div className="text-sm text-slate-600 mt-0.5">{n.body}</div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1.5">
                      <Clock size={11} /> {n.time}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500">
            <strong>Email & SMS:</strong> Notification delivery via Email (SMTP) and SMS (Twilio) is prepared in the backend architecture and can be activated with API keys. Current demo shows in-app notifications only.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
