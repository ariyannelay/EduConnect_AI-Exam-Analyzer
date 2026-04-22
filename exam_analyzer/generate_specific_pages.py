import os

base_dir = r"d:\AI Exam Analyzer\AI Exam Analyzer\exam_analyzer\frontend\src"

def write(filepath, content):
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)

# Login Logs Page
write("pages/faculty/LoginLogs.tsx", """
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Search, Activity } from 'lucide-react'

// Mock Data representing the required dataset
const mockLogs = [
  { id: 1, name: 'Dr. Admin Professor', email: 'admin@exam.edu', role: 'Faculty', time: '2026-04-07 09:30 AM', ip: '192.168.1.10', status: 'Success' },
  { id: 2, name: 'John Doe', email: 'student2023@exam.edu', role: 'Student', time: '2026-04-07 09:15 AM', ip: '192.168.1.25', status: 'Success' },
  { id: 3, name: 'Jane Smith', email: 'student2024@exam.edu', role: 'Student', time: '2026-04-06 08:45 PM', ip: '192.168.1.42', status: 'Failed' },
  { id: 4, name: 'Dr. Alam', email: 'alam@exam.edu', role: 'Faculty', time: '2026-04-06 02:10 PM', ip: '192.168.1.18', status: 'Success' },
]

export default function LoginLogs() {
  const [search, setSearch] = useState('')

  const filteredLogs = mockLogs.filter(log => 
    log.name.toLowerCase().includes(search.toLowerCase()) || 
    log.email.toLowerCase().includes(search.toLowerCase()) ||
    log.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">User Login Activity</h1>
          <p className="text-slate-500">Monitor platform access, login times, and roles (Admin/Faculty View).</p>
        </div>
        <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
            <Activity size={20} />
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative mb-6 max-w-md">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <Input 
              placeholder="Search by name, email, or role..." 
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold text-slate-700">User</th>
                  <th className="px-6 py-3 font-semibold text-slate-700">Role</th>
                  <th className="px-6 py-3 font-semibold text-slate-700">Timestamp</th>
                  <th className="px-6 py-3 font-semibold text-slate-700">IP Address</th>
                  <th className="px-6 py-3 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{log.name}</div>
                      <div className="text-xs text-slate-500">{log.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${log.role === 'Faculty' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                        {log.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{log.time}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">{log.ip}</td>
                    <td className="px-6 py-4">
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${log.status === 'Success' ? 'text-emerald-600' : 'text-red-500'}`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${log.status === 'Success' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                        {log.status}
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
""")

# Evaluation Page Placeholder
write("pages/faculty/Evaluate.tsx", """
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FileUp, BrainCircuit, CheckCircle, ListChecks } from 'lucide-react'

export default function EvaluateExam() {
  const [analyzing, setAnalyzing] = useState(false)
  const [results, setResults] = useState<any>(null)

  const handleSimulateML = () => {
    setAnalyzing(true)
    setTimeout(() => {
      setAnalyzing(false)
      setResults({
        extracted: "The singleton pattern ensures a class has only one instance and provides a global point of access to it. It is useful for database connections.",
        overlapScore: "85%",
        suggestedMarks: "8.5 / 10",
        feedback: "Matches core concepts (single instance, global access). Missing mention of thread-safety."
      })
    }, 2000)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">AI Script Evaluation</h1>
        <p className="text-slate-500">Upload handwritten exam scripts for ML-based processing and partial grading.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-dashed border-2 border-slate-300">
          <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[300px] text-center">
             <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4">
                 <FileUp size={32} />
             </div>
             <h3 className="text-lg font-semibold text-slate-700">Upload Answer Script Image</h3>
             <p className="text-sm text-slate-500 mb-6 max-w-xs">Supports JPG, PNG, PDF. Our ML model will run OCR to extract text.</p>
             <Input type="file" className="max-w-xs cursor-pointer" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ListChecks size={20} /> Marking Rubric Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <Input label="Student ID Target" placeholder="e.g. 2023-CS-101" defaultValue="2023-CS-101" />
             <div className="space-y-1.5">
               <label className="text-sm font-medium text-slate-700">Model Answer / Keywords (Demo Rules)</label>
               <textarea 
                  className="w-full text-sm p-3 rounded-md border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
                  defaultValue="Singleton pattern, one instance, single instance, global point of access, thread safety"
               />
             </div>
             <Input label="Max Marks Available" type="number" defaultValue="10" />
             
             <Button 
                onClick={handleSimulateML}
                className="w-full mt-4 flex items-center gap-2"
                disabled={analyzing}
             >
                {analyzing ? <span className="animate-pulse">Running Transformers Model...</span> : <><BrainCircuit size={18}/> Analyze & Extract Marks</>}
             </Button>
          </CardContent>
        </Card>
      </div>

      {results && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-emerald-200 bg-white">
                <CardHeader className="bg-emerald-50 rounded-t-xl border-b border-emerald-100 pb-4">
                    <CardTitle className="text-emerald-800 flex items-center gap-2"><CheckCircle size={20} /> Analysis Complete</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">OCR Extracted Text</h4>
                        <div className="bg-slate-100 p-4 rounded-md text-sm text-slate-700 italic border border-slate-200">
                           "{results.extracted}"
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center bg-slate-50 p-3 rounded border border-slate-100">
                            <span className="text-sm font-medium text-slate-600">Semantic Overlap</span>
                            <span className="font-bold text-blue-600">{results.overlapScore}</span>
                        </div>
                        <div className="flex justify-between items-center bg-emerald-50 p-3 rounded border border-emerald-100">
                            <span className="text-sm font-medium text-emerald-800">Suggested Marks</span>
                            <span className="text-xl font-bold text-emerald-600">{results.suggestedMarks}</span>
                        </div>
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">AI Feedback</h4>
                            <p className="text-sm text-slate-600">{results.feedback}</p>
                        </div>
                        <Button className="w-full mt-2">Approve & Publish to Student ID</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      )}
    </div>
  )
}
""")

# Route update
app_tsx_path = os.path.join(base_dir, "App.tsx")
with open(app_tsx_path, "r", encoding="utf-8") as f:
    app_tsx = f.read()

app_tsx = app_tsx.replace(
    "import FacultyDashboard from './pages/faculty/Dashboard'",
    "import FacultyDashboard from './pages/faculty/Dashboard'\nimport LoginLogs from './pages/faculty/LoginLogs'\nimport EvaluateExam from './pages/faculty/Evaluate'"
)
app_tsx = app_tsx.replace(
    "<Route path=\"/faculty/materials\" element={<FacultyMaterials />} />",
    "<Route path=\"/faculty/materials\" element={<FacultyMaterials />} />\n          <Route path=\"/faculty/logs\" element={<LoginLogs />} />\n          <Route path=\"/faculty/evaluate\" element={<EvaluateExam />} />"
)

with open(app_tsx_path, "w", encoding="utf-8") as f:
    f.write(app_tsx)

sidebar_path = os.path.join(base_dir, "components/layout/Sidebar.tsx")
with open(sidebar_path, "r", encoding="utf-8") as f:
    sidebar = f.read()
sidebar = sidebar.replace(
    "{ name: 'Manage Materials', to: '/faculty/materials', icon: UploadCloud },",
    "{ name: 'Manage Materials', to: '/faculty/materials', icon: UploadCloud },\n    { name: 'Login Logs', to: '/faculty/logs', icon: FileText },"
)
with open(sidebar_path, "w", encoding="utf-8") as f:
    f.write(sidebar)

print("Pages generated and App.tsx / Sidebar.tsx updated.")
