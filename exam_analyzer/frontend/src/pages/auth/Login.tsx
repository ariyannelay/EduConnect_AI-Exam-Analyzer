import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent } from '@/components/ui/Card'
import { BrainCircuit, BookOpen } from 'lucide-react'

interface LoginForm {
  email: string
  password: string
}

export default function Login() {
  const navigate = useNavigate()
  const { login, user } = useAuthStore()
  const [apiError, setApiError] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>()

  useEffect(() => {
    if (user) {
      if (user.role === 'STUDENT') navigate('/student/dashboard', { replace: true })
      else navigate('/faculty/dashboard', { replace: true })
    }
  }, [user, navigate])

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    setApiError('')
    try {
      const res = await axios.post('http://localhost:8000/api/auth/login/', data)
      login(res.data.access, res.data.user)
      if (res.data.user.role === 'STUDENT') {
        navigate('/student/dashboard', { replace: true })
      } else {
        navigate('/faculty/dashboard', { replace: true })
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setApiError(err.response?.data?.error || 'Login failed. Make sure the backend is running.')
      } else {
        setApiError('An unexpected error occurred.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl shadow-lg mb-4">
            <BrainCircuit size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Exam Analyzer</h1>
          <p className="text-blue-300 mt-1">AI-Powered Academic Platform</p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardContent className="pt-8 pb-6 px-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Sign in to your portal</h2>

            {apiError && (
              <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="your@email.edu"
                error={errors.email?.message}
                {...register('email', { required: 'Email is required' })}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password', { required: 'Password is required' })}
              />
              <Button type="submit" className="w-full h-11 text-base mt-2" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            {/* Demo credentials */}
            <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <BookOpen size={12} /> Demo Credentials
              </p>
              <div className="space-y-1">
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-blue-700">Faculty:</span> admin@exam.edu / password123
                </p>
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-emerald-700">Student:</span> student2023@exam.edu / password123
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
