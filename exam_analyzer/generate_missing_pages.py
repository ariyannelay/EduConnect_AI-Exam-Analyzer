import os

base_dir = r"d:\AI Exam Analyzer\AI Exam Analyzer\exam_analyzer\frontend\src"

def write(filepath, content):
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)

# 1. Faculty AI Helper
write("pages/faculty/AIHelper.tsx", """
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { BrainCircuit, UploadCloud, FileText } from 'lucide-react'

export default function FacultyAIHelper() {
  const [analyzing, setAnalyzing] = useState(false)
  const [brief, setBrief] = useState('')

  const handleUpload = () => {
    setAnalyzing(true)
    setTimeout(() => {
        setBrief("Brief Summary of the Uploaded Slide: \n1. Introduction to Machine Learning. \n2. Differences between Supervised and Unsupervised Learning. \n3. Common Algorithms: Linear Regression, K-Means. \n\nKey takeaway: Ensure students understand the gradient descent concept before the midterm.")
        setAnalyzing(false)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Faculty AI Assistant</h1>
        <p className="text-slate-500">Get automatic brief summaries from your big slides and help with documentation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-blue-100">
           <CardHeader>
               <CardTitle className="text-blue-700 flex items-center gap-2"><UploadCloud size={20}/> Upload Slide for Brief</CardTitle>
           </CardHeader>
           <CardContent className="space-y-4">
               <p className="text-sm text-slate-500">Upload a large PPTX or PDF. The AI will extract the core concepts and summarize it into a brief note.</p>
               <Input type="file" />
               <Button className="w-full" onClick={handleUpload} disabled={analyzing}>
                   {analyzing ? 'Generating Brief...' : 'Generate Brief'}
               </Button>
           </CardContent>
        </Card>
        
        {brief && (
            <Card className="bg-slate-50 border-slate-200">
                <CardHeader pb-2>
                    <CardTitle className="text-slate-700 flex items-center gap-2"><FileText size={18}/> Generated AI Brief</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="whitespace-pre-wrap text-sm text-slate-600 bg-white p-4 rounded border border-slate-200 shadow-sm leading-relaxed">
                        {brief}
                    </div>
                </CardContent>
            </Card>
        )}
      </div>

      <Card>
          <CardHeader>
              <CardTitle className="flex items-center gap-2"><BrainCircuit size={20}/> Ask for Documentation Help</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="flex gap-2">
                 <Input className="flex-1" placeholder="e.g. Help me structure a quiz for chapter 4..." />
                 <Button variant="secondary">Send to AI</Button>
             </div>
          </CardContent>
      </Card>
    </div>
  )
}
""")

# 2. Student Question Bank Community
write("pages/student/QBank.tsx", """
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Search, MessagesSquare, Upload, Star } from 'lucide-react'

const dummyQuestions = [
  { id: 1, text: "Explain the Singleton Design Pattern with code.", year: '2023 Final', course: 'SWE 311', answer: "Shared by: student2023 (Upvotes: 12)" },
  { id: 2, text: "What is Time Complexity of Bubble Sort?", year: '2024 Mid', course: 'CSE 211', answer: "No community answers yet. Be the first!" },
]

export default function StudentQBank() {
  const [search, setSearch] = useState('')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Community Question Bank</h1>
          <p className="text-slate-500">Access previous year questions, see community answers, and upload your own.</p>
        </div>
        <Button variant="secondary" className="flex items-center gap-2"><Upload size={18}/> Share Answer</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
           <div className="relative mb-6">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <Input 
              placeholder="Search past questions by course code or topic..." 
              className="pl-10 h-12 text-lg"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="space-y-4">
             {dummyQuestions.map(q => (
                 <Card key={q.id} className="border border-slate-100 shadow-none hover:border-slate-300 transition-colors">
                     <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                         <div className="md:col-span-3">
                             <div className="flex items-center gap-2 mb-1">
                                 <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded">{q.course}</span>
                                 <span className="text-slate-400 text-xs">{q.year}</span>
                             </div>
                             <h4 className="font-medium text-slate-800 text-lg">{q.text}</h4>
                             <p className="text-sm text-slate-500 mt-2 flex items-center gap-1.5">
                                 <MessagesSquare size={14}/> {q.answer}
                             </p>
                         </div>
                         <div className="md:col-span-1 flex md:flex-col gap-2 justify-end">
                            <Button variant="outline" size="sm" className="w-full">View Discussion</Button>
                            <Button variant="ghost" size="sm" className="w-full flex gap-1.5 text-amber-600"><Star size={14}/> Save</Button>
                         </div>
                     </CardContent>
                 </Card>
             ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
""")

# 3. Student AI Buddy & Weakness Analysis
write("pages/student/StudyBuddy.tsx", """
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { BrainCircuit, UploadCloud, Target, ShieldAlert, Sparkles, Send } from 'lucide-react'

export default function StudentBuddy() {
  const [courses, setCourses] = useState("SWE311, CSE211")
  const [analyzing, setAnalyzing] = useState(false)
  const [advice, setAdvice] = useState('')

  const handlePredict = () => {
      setAnalyzing(true)
      setTimeout(() => {
          setAdvice("Based on previous year analysis for SWE311 and CSE211:\\n1. **Design Patterns** appears in 85% of finals.\\n2. **Graph Traversal (BFS/DFS)** is extremely common in CSE211.\\n\\nYour performance history shows weakness in Algorithm Analysis. You need to focus on O(n log n) complexities. Don't be demotivated, reviewing these 3 topics will strongly secure your target waiver CGPA! I am here to track it for you.")
          setAnalyzing(false)
      }, 1500)
  }

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold text-slate-900 border-b pb-4">AI Assistant Buddy</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 space-y-6">
            <Card className="border-emerald-200">
               <CardHeader className="bg-emerald-50 rounded-t-xl pb-4">
                   <CardTitle className="text-emerald-800 flex items-center gap-2"><Sparkles size={20}/> Course Upload & Target Predictor</CardTitle>
               </CardHeader>
               <CardContent className="pt-6 space-y-4">
                   <p className="text-sm text-slate-600">Enter your registered courses to let AI analyze previous questions and tell you exactly what is most common and how to study.</p>
                   <Input value={courses} onChange={e => setCourses(e.target.value)} label="Registered Course Codes (Comma Separated)" />
                   <Button onClick={handlePredict} className="bg-emerald-600 hover:bg-emerald-700 w-full" disabled={analyzing}>
                       {analyzing ? 'Analyzing Years of Data...' : 'Find My Common Topics & Routine'}
                   </Button>

                   {advice && (
                       <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg whitespace-pre-wrap text-sm text-emerald-900 leading-relaxed">
                           {advice}
                       </div>
                   )}
               </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle className="text-slate-700 flex items-center gap-2"><ShieldAlert size={20} className="text-amber-500"/> Weakness Tracker & Motivation</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex bg-slate-50 border border-slate-100 rounded-lg p-4 gap-4 items-start">
                        <img src="https://ui-avatars.com/api/?name=AI+Buddy&background=0284c7&color=fff" className="w-10 h-10 rounded-full" alt="bot" />
                        <div>
                            <p className="text-sm text-slate-700 font-medium">Hello there! Your recent mark in Midterm suggests you struggled with Database Normalization. Don't worry, here is a breakdown of how you should approach it step-by-step to improve. Also, I have set a reminder via SMS/Email for your next assignment due in 3 days. You can do this!</p>
                        </div>
                    </div>
                    <div className="flex gap-2 mt-4 pl-14">
                         <Input className="flex-1 text-sm h-10" placeholder="Ask Buddy for help..." />
                         <Button className="w-10 h-10 p-0"><Send size={16}/></Button>
                    </div>
                </CardContent>
            </Card>
         </div>

         <div className="space-y-6">
            <Card>
               <CardHeader>
                   <CardTitle className="text-sm text-slate-500 uppercase tracking-wide flex items-center gap-2"><Target size={16}/> Waiver Targets</CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                   <div>
                       <div className="flex justify-between text-sm mb-1">
                           <span className="font-semibold text-slate-700">Target CGPA (Waiver Lock)</span>
                           <span className="font-bold text-blue-600">3.85</span>
                       </div>
                       <div className="w-full bg-slate-100 rounded-full h-2">
                           <div className="bg-blue-600 h-2 rounded-full" style={{width: "90%"}}></div>
                       </div>
                       <p className="text-xs text-slate-500 mt-2">You need average 85% marks in your remaining finals to cross 3.85.</p>
                   </div>
               </CardContent>
            </Card>

            <Card className="border-blue-100">
               <CardContent className="pt-6">
                   <h3 className="font-semibold text-blue-800 flex items-center gap-2 mb-2"><UploadCloud size={18}/> Slide Brief Generator</h3>
                   <p className="text-xs text-slate-500 mb-4">Upload class slides to instantly get the gist without reading 100 pages.</p>
                   <Input type="file" className="text-xs mb-2"/>
                   <Button size="sm" className="w-full text-xs">Generate Brief</Button>
               </CardContent>
            </Card>
         </div>
      </div>
    </div>
  )
}
""")

# 4. Route Hookups
app_tsx_path = os.path.join(base_dir, "App.tsx")
with open(app_tsx_path, "r", encoding="utf-8") as f:
    app_tsx = f.read()

app_tsx = app_tsx.replace(
    "import EvaluateExam from './pages/faculty/Evaluate'",
    "import EvaluateExam from './pages/faculty/Evaluate'\nimport FacultyAIHelper from './pages/faculty/AIHelper'\nimport StudentQBank from './pages/student/QBank'\nimport StudentBuddy from './pages/student/StudyBuddy'"
)

app_tsx = app_tsx.replace(
    "<Route path=\"/faculty/evaluate\" element={<EvaluateExam />} />",
    "<Route path=\"/faculty/evaluate\" element={<EvaluateExam />} />\n          <Route path=\"/faculty/ai-helper\" element={<FacultyAIHelper />} />"
)

app_tsx = app_tsx.replace(
    "<Route path=\"/student/dashboard\" element={<StudentDashboard />} />",
    "<Route path=\"/student/dashboard\" element={<StudentDashboard />} />\n          <Route path=\"/student/qbank\" element={<StudentQBank />} />\n          <Route path=\"/student/buddy\" element={<StudentBuddy />} />"
)

with open(app_tsx_path, "w", encoding="utf-8") as f:
    f.write(app_tsx)

print("Missing specific pages fully scaffolded!")
