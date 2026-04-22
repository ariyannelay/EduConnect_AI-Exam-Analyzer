import os

base_dir = r"d:\AI Exam Analyzer\AI Exam Analyzer\exam_analyzer\frontend\src"

def write(filepath, content):
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)

# 1. UI Components
write("components/ui/Button.tsx", """
import React from 'react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const baseStyle = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none"
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700",
      secondary: "bg-emerald-600 text-white hover:bg-emerald-700",
      outline: "border border-slate-300 bg-transparent hover:bg-slate-50 text-slate-700",
      ghost: "bg-transparent hover:bg-slate-100 text-slate-700",
      danger: "bg-red-600 text-white hover:bg-red-700",
    }
    const sizes = {
      sm: "h-9 px-3 text-sm",
      md: "h-10 py-2 px-4 whitespace-nowrap",
      lg: "h-11 px-8 text-lg",
    }
    return (
      <button ref={ref} className={cn(baseStyle, variants[variant], sizes[size], className)} {...props} />
    )
  }
)
Button.displayName = "Button"
""")

write("components/ui/Input.tsx", """
import React from 'react'
import { cn } from './Button'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && <label className="text-sm font-medium text-slate-700" htmlFor={props.id}>{label}</label>}
        <input
          className={cn(
            "flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-red-500 focus:ring-red-500",
            className
          )}
          ref={ref}
          {...props}
        />
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>
    )
  }
)
Input.displayName = "Input"
""")

write("components/ui/Card.tsx", """
import React from 'react'
import { cn } from './Button'

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm", className)} {...props} />
}
export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
}
export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props} />
}
export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-0", className)} {...props} />
}
""")

# 2. Layouts
write("components/layout/Sidebar.tsx", """
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { LogOut, LayoutDashboard, FileText, UploadCloud, TrendingUp, CheckCircle, BrainCircuit } from 'lucide-react'
import { cn } from '../ui/Button'

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const facultyLinks = [
    { name: 'Dashboard', to: '/faculty/dashboard', icon: LayoutDashboard },
    { name: 'Evaluate Scripts', to: '/faculty/evaluate', icon: CheckCircle },
    { name: 'Manage Materials', to: '/faculty/materials', icon: UploadCloud },
    { name: 'AI Helper', to: '/faculty/ai-helper', icon: BrainCircuit },
  ]
  const studentLinks = [
    { name: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { name: 'My Results', to: '/student/results', icon: TrendingUp },
    { name: 'Question Bank', to: '/student/qbank', icon: FileText },
    { name: 'Study Buddy', to: '/student/buddy', icon: BrainCircuit },
  ]

  const links = user?.role === 'FACULTY' || user?.role === 'ADMIN' ? facultyLinks : studentLinks

  return (
    <aside className="w-64 bg-slate-900 flex flex-col text-slate-300">
      <div className="h-16 flex items-center px-6 text-white font-bold text-xl border-b border-slate-800">
        Exam Analyzer
      </div>
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-3">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors font-medium text-sm",
                isActive ? "bg-blue-600 text-white" : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon size={18} />
              {link.name}
            </NavLink>
          )
        })}
      </div>
      <div className="p-4 border-t border-slate-800">
        <div className="text-xs font-semibold text-slate-500 mb-2 truncate">Logged in as: {user?.email}</div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors w-full p-2 rounded-md hover:bg-slate-800"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  )
}
""")

write("components/layout/AppLayout.tsx", """
import { Outlet, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const { user, token } = useAuthStore()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
""")

# 3. Store
write("store/authStore.ts", """
import { create } from 'zustand'

export interface User {
  id: number;
  email: string;
  role: 'FACULTY' | 'STUDENT' | 'ADMIN';
  username: string;
  first_name: string;
  last_name: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  logout: () => void;
  login: (token: string, user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('access_token') || null,
  user: JSON.parse(localStorage.getItem('user_details') || 'null'),
  login: (token, user) => {
    localStorage.setItem('access_token', token)
    localStorage.setItem('user_details', JSON.stringify(user))
    set({ token, user })
  },
  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_details')
    set({ token: null, user: null })
  }
}))
""")

# 4. Pages (Auth, Faculty Dashboard, Student Dashboard)
write("pages/auth/Login.tsx", """
import React from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { BrainCircuit } from 'lucide-react'

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm()
  const { login } = useAuthStore()
  const navigate = useNavigate()
  const [apiError, setApiError] = React.useState('')

  const onSubmit = async (data: any) => {
    try {
      const res = await axios.post('http://localhost:8000/api/auth/login/', data)
      login(res.data.access, res.data.user)
      if (res.data.user.role === 'STUDENT') navigate('/student/dashboard')
      else navigate('/faculty/dashboard')
    } catch (err: any) {
      setApiError(err.response?.data?.error || 'Login failed, check the backend is running')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
            <BrainCircuit size={24} />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-800">Exam Analyzer</CardTitle>
          <p className="text-sm text-slate-500 mt-1">Sign in to your academic portal</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {apiError && <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">{apiError}</div>}
            <Input 
              label="Email Address" 
              placeholder="faculty@exam.edu or student@exam.edu"
              type="email"
              {...register('email', { required: 'Email is required' })}
              error={errors.email?.message as string}
            />
            <Input 
              label="Password" 
              type="password"
              placeholder="••••••••"
              {...register('password', { required: 'Password is required' })}
              error={errors.password?.message as string}
            />
            <Button type="submit" className="w-full h-11 text-base mt-2">Sign In</Button>
          </form>
          <div className="mt-6 text-center text-xs text-slate-400">
             To test: Use admin@exam.edu / password123 
             <br/> Or student2023@exam.edu / password123 (Setup via backend script)
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
""")

write("pages/faculty/Dashboard.tsx", """
import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Users, FileText, Activity } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuthStore } from '@/store/authStore'
import axios from 'axios'

const data = [
  { name: 'Fall 24 Mid', avg_score: 65 },
  { name: 'Fall 24 Final', avg_score: 72 },
  { name: 'Spring 25 Mid', avg_score: 68 },
  { name: 'Spring 25 Final', avg_score: 78 },
];

export default function FacultyDashboard() {
  const { user } = useAuthStore()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Faculty Dashboard</h1>
        <p className="text-slate-500">Welcome back, {user?.first_name || 'Professor'}. Here is your academic overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Pending Scripts</CardTitle>
            <FileText className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">24</div>
            <p className="text-xs text-slate-400 mt-1">8 evaluated today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Access Requests</CardTitle>
            <Users className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">3</div>
            <p className="text-xs text-slate-400 mt-1">Pending approval</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">System Activity</CardTitle>
            <Activity className="w-4 h-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">Normal</div>
            <p className="text-xs text-slate-400 mt-1">No outstanding alerts</p>
          </CardContent>
        </Card>
      </div>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>Class Performance Trend</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Line type="monotone" dataKey="avg_score" stroke="#2563eb" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Quick Demo Panel</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-slate-600 mb-4">Because this is a capstone MVP, detailed views are in progress. You can access the backend at http://localhost:8000/admin for full data management.</p>
        </CardContent>
      </Card>
    </div>
  )
}
""")

write("pages/student/Dashboard.tsx", """
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { GraduationCap, TrendingUp, AlertTriangle } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuthStore } from '@/store/authStore'

const data = [
  { semester: 'S1', cgpa: 3.2 },
  { semester: 'S2', cgpa: 3.4 },
  { semester: 'S3', cgpa: 3.5 },
  { semester: 'S4', cgpa: 3.7 },
  { semester: 'S5', cgpa: 3.82 },
];

export default function StudentDashboard() {
  const { user } = useAuthStore()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-slate-900">Student Portal</h1>
            <p className="text-slate-500">Welcome, {user?.first_name || 'Student'}. Keep up the great work.</p>
        </div>
        <div className="text-right">
            <div className="text-sm font-semibold text-slate-500">Current CGPA</div>
            <div className="text-3xl font-bold text-emerald-600">3.82</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <Card>
            <CardHeader>
                <CardTitle>Cumulative GPA Progression</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis dataKey="semester" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <YAxis domain={[0, 4.0]} axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="cgpa" stroke="#10b981" strokeWidth={3} />
                </LineChart>
                </ResponsiveContainer>
            </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Evaluations</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center border-b pb-3 border-slate-100">
                            <div>
                                <div className="font-semibold text-slate-800">Software Engineering Design Midterm</div>
                                <div className="text-xs text-slate-500">Evaluated by AI Engine + Faculty</div>
                            </div>
                            <div className="text-lg font-bold text-emerald-600">89/100</div>
                        </div>
                        <div className="flex justify-between items-center border-b pb-3 border-slate-100">
                            <div>
                                <div className="font-semibold text-slate-800">Advanced AI Basics Notes Quiz</div>
                                <div className="text-xs text-slate-500">Evaluated by Auto-Score</div>
                            </div>
                            <div className="text-lg font-bold text-emerald-600">95/100</div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
            <Card className="border-emerald-200 bg-emerald-50">
            <CardHeader>
                <CardTitle className="text-emerald-800 flex items-center gap-2"><GraduationCap size={20}/> AI Study Buddy</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-emerald-700 leading-relaxed">
                    Based on your recent scores, you are doing great in SWE architecture. Consider reviewing **Design Patterns** next week, as it will likely appear in your finals.
                </p>
                <button className="mt-4 text-sm font-semibold bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 w-full transition-colors">Chat with Helper</button>
            </CardContent>
            </Card>

            <Card className="border-amber-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-800"><AlertTriangle size={18}/> Needs Attention</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="text-sm space-y-2 text-slate-600">
                        <li>• Algorithm Analysis concepts</li>
                        <li>• Incomplete Assignment 3</li>
                    </ul>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
""")

# 5. Routing
write("App.tsx", """
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Login from './pages/auth/Login'
import FacultyDashboard from './pages/faculty/Dashboard'
import StudentDashboard from './pages/student/Dashboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<AppLayout />}>
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          
          {/* Default fallback */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
""")

print("Frontend structure generated.")
