import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import {
  LayoutDashboard, FileText, UploadCloud, CheckCircle,
  BrainCircuit, TrendingUp, LogOut, BookOpen, Users,
  ScrollText, Activity,
} from 'lucide-react'

const facultyLinks = [
  { name: 'Dashboard', to: '/faculty/dashboard', icon: LayoutDashboard },
  { name: 'My Materials', to: '/faculty/materials', icon: UploadCloud },
  { name: 'Access Requests', to: '/faculty/access-requests', icon: Users },
  { name: 'Evaluate Scripts', to: '/faculty/evaluate', icon: CheckCircle },
  { name: 'AI Helper', to: '/faculty/ai-helper', icon: BrainCircuit },
  { name: 'Login Logs', to: '/faculty/logs', icon: Activity },
]

const studentLinks = [
  { name: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
  { name: 'My Results', to: '/student/results', icon: TrendingUp },
  { name: 'Question Bank', to: '/student/qbank', icon: BookOpen },
  { name: 'Study Buddy', to: '/student/buddy', icon: BrainCircuit },
  { name: 'Notifications', to: '/student/notifications', icon: ScrollText },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isFaculty = user?.role === 'FACULTY' || user?.role === 'ADMIN'
  const links = isFaculty ? facultyLinks : studentLinks
  const portalLabel = isFaculty ? 'Faculty Portal' : 'Student Portal'
  const accentColor = isFaculty ? 'from-blue-700 to-blue-900' : 'from-emerald-700 to-emerald-900'

  return (
    <aside className="w-64 bg-slate-900 flex flex-col text-slate-300 flex-shrink-0">
      {/* Logo */}
      <div className={`p-5 bg-gradient-to-r ${accentColor}`}>
        <div className="text-white font-bold text-lg">Exam Analyzer</div>
        <div className="text-xs mt-0.5 opacity-70">{portalLabel}</div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-0.5">
        {links.map(({ name, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white',
              ].join(' ')
            }
          >
            <Icon size={17} />
            {name}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {(user?.first_name?.[0] || user?.email?.[0] || 'U').toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{user?.first_name || 'User'}</div>
            <div className="text-xs text-slate-500 truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-red-400 transition-colors w-full px-2 py-1.5"
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </aside>
  )
}
