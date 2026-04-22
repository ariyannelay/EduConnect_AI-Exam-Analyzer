import os

base_dir = r"d:\AI Exam Analyzer\AI Exam Analyzer\exam_analyzer\frontend\src"

def write(filepath, content):
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)

# 1. Add missing Results.tsx page
write("pages/student/Results.tsx", """
import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'

export default function StudentResults() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 border-b pb-4">My Extracted ML Results</h1>
      <Card>
          <CardHeader>
              <CardTitle>Evaluated Khata (Scripts)</CardTitle>
          </CardHeader>
          <CardContent>
              <p className="text-slate-500 mb-4">Here you can see the partially marked answers that the ML engine and faculty processed.</p>
              <div className="bg-emerald-50 p-4 border border-emerald-100 rounded">
                 <strong>Software Engineering Final</strong>
                 <p className="text-sm mt-1">Status: Marks uploaded automatically by ID.</p>
                 <div className="mt-2 text-xl font-bold text-emerald-600">Score: 89/100</div>
              </div>
          </CardContent>
      </Card>
    </div>
  )
}
""")

# 2. Patch App.tsx to include Results.tsx and fix the fallback route
app_tsx_path = os.path.join(base_dir, "App.tsx")
with open(app_tsx_path, "r", encoding="utf-8") as f:
    app_tsx = f.read()

app_tsx = app_tsx.replace(
    "import StudentDashboard from './pages/student/Dashboard'",
    "import StudentDashboard from './pages/student/Dashboard'\nimport StudentResults from './pages/student/Results'"
)

app_tsx = app_tsx.replace(
    "<Route path=\"/student/dashboard\" element={<StudentDashboard />} />",
    "<Route path=\"/student/dashboard\" element={<StudentDashboard />} />\n          <Route path=\"/student/results\" element={<StudentResults />} />"
)

app_tsx = app_tsx.replace(
    "          <Route path=\"*\" element={<Navigate to=\"/login\" replace />} />",
    """          <Route path="*" element={<Navigate to="/faculty/dashboard" replace />} />"""
)
app_tsx = app_tsx.replace(
    "          <Route path=\"/\" element={<Navigate to=\"/login\" replace />} />",
    """          <Route path="/" element={<Navigate to="/faculty/dashboard" replace />} />"""
)

with open(app_tsx_path, "w", encoding="utf-8") as f:
    f.write(app_tsx)

# 3. Patch Login.tsx auto-redirect if already logged in!
login_tsx_path = os.path.join(base_dir, "pages/auth/Login.tsx")
with open(login_tsx_path, "r", encoding="utf-8") as f:
    login_tsx = f.read()

# Add auto-redirect effect
if "useEffect(" not in login_tsx:
    login_tsx = login_tsx.replace(
        "const navigate = useNavigate()",
        "const navigate = useNavigate()\n  const { user } = useAuthStore()\n  React.useEffect(() => {\n    if (user) {\n      if (user.role === 'STUDENT') navigate('/student/dashboard')\n      else navigate('/faculty/dashboard')\n    }\n  }, [user, navigate])"
    )
    with open(login_tsx_path, "w", encoding="utf-8") as f:
        f.write(login_tsx)

print("App fixes applied!")
