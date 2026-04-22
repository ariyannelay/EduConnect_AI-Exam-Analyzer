import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { BrainCircuit, UploadCloud, Target, Sparkles, Send, MessageCircle, AlertTriangle } from 'lucide-react'

const weakTopics = [
  { topic: 'Algorithm Time Complexity', course: 'CSE211', severity: 'High' },
  { topic: 'Database Normalization 3NF', course: 'CSE301', severity: 'Medium' },
  { topic: 'Design Patterns (GoF)', course: 'SWE311', severity: 'Low' },
]

interface ChatMsg {
  from: 'user' | 'ai'
  text: string
}

export default function StudentBuddy() {
  const [courses, setCourses] = useState('SWE311, CSE211')
  const [analyzing, setAnalyzing] = useState(false)
  const [advice, setAdvice] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [chatHistory, setChatHistory] = useState<ChatMsg[]>([
    {
      from: 'ai',
      text: "Hello! I am your AI Study Buddy. Based on your results, you have been doing great in AI/ML. I noticed your CSE211 midterm score was a bit low — let me help you improve! Ask me anything.",
    },
  ])
  const [briefLoading, setBriefLoading] = useState(false)
  const [brief, setBrief] = useState('')

  const handlePredict = () => {
    if (!courses.trim()) return
    setAnalyzing(true)
    setTimeout(() => {
      setAdvice(
        `Study Plan for: ${courses}\n\n` +
        `SWE311 — Based on 3 years of question data:\n` +
        `  1. Design Patterns (Singleton, Factory, Observer) — appears in 85% of finals\n` +
        `  2. UML Diagrams — present in all midterms\n` +
        `  3. Software Testing (unit vs integration) — 70% frequency\n\n` +
        `CSE211 — Based on 3 years of question data:\n` +
        `  1. Graph Traversal (BFS, DFS) — present in every exam\n` +
        `  2. Merge Sort & Quick Sort complexity — very common\n` +
        `  3. Trees (BST, AVL rotation) — high frequency\n\n` +
        `Recommended approach:\n` +
        `  Week 1: Focus on Design Patterns + Graphs\n` +
        `  Week 2: Sorting algorithms + UML\n` +
        `  Week 3: Mock exam using past papers from community bank`
      )
      setAnalyzing(false)
    }, 2000)
  }

  const handleChat = () => {
    if (!chatInput.trim()) return
    const userMsg: ChatMsg = { from: 'user', text: chatInput }
    setChatHistory((h) => [...h, userMsg])
    setChatInput('')
    setTimeout(() => {
      const aiMsg: ChatMsg = {
        from: 'ai',
        text:
          'Great question! Here is a simple approach to understand Database Normalization:\n\n' +
          '1. Start with understanding what anomalies mean (Insert, Update, Delete)\n' +
          '2. Apply 1NF: eliminate repeating groups\n' +
          '3. Apply 2NF: remove partial dependencies\n' +
          '4. Apply 3NF: eliminate transitive dependencies\n\n' +
          'Practice with 2-3 example tables and you will get it quickly. You can do this! 💪',
      }
      setChatHistory((h) => [...h, aiMsg])
    }, 1000)
  }

  const handleBrief = () => {
    setBriefLoading(true)
    setTimeout(() => {
      setBrief(
        'Slide Brief Summary:\n' +
        '• Chapter covers: Machine Learning fundamentals\n' +
        '• Supervised learning: labeled data, output prediction\n' +
        '• Unsupervised learning: pattern discovery, clustering\n' +
        '• Key algorithm: Gradient Descent — adjusts weights to minimize loss\n' +
        '• Exam focus: Overfitting, Regularization, Cross-validation'
      )
      setBriefLoading(false)
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Study Buddy</h1>
        <p className="text-sm text-slate-500 mt-0.5">Your personal academic assistant — guides, motivates, and tracks your progress.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Main features */}
        <div className="lg:col-span-2 space-y-6">
          {/* Topic predictor */}
          <Card className="border-emerald-200">
            <CardHeader className="bg-emerald-50 rounded-t-xl border-b border-emerald-100">
              <CardTitle className="text-emerald-800">
                <Sparkles size={18} />
                Course Topic Predictor
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5 space-y-4">
              <p className="text-sm text-slate-600">
                Enter your registered course codes. AI will analyze past question patterns and build you a personalized study plan.
              </p>
              <Input
                label="Registered Courses (comma separated)"
                value={courses}
                onChange={(e) => setCourses(e.target.value)}
                placeholder="e.g. SWE311, CSE211, CSE401"
              />
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 w-full"
                onClick={handlePredict}
                disabled={analyzing}
              >
                <Sparkles size={16} />
                {analyzing ? 'Analyzing 3 years of exam data...' : 'Generate My Study Plan'}
              </Button>
              {advice && (
                <div className="whitespace-pre-wrap text-sm text-emerald-900 bg-emerald-50 p-4 rounded-lg border border-emerald-100 leading-relaxed">
                  {advice}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Chat */}
          <Card>
            <CardHeader>
              <CardTitle>
                <MessageCircle size={18} className="text-blue-600" />
                Chat with Buddy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1 mb-3">
                {chatHistory.map((msg, i) => (
                  <div
                    key={i}
                    className={['flex', msg.from === 'user' ? 'justify-end' : 'justify-start'].join(' ')}
                  >
                    <div
                      className={[
                        'max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
                        msg.from === 'user'
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : 'bg-slate-100 text-slate-800 rounded-bl-sm',
                      ].join(' ')}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  className="flex-1"
                  placeholder="Ask anything about your studies..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                />
                <Button className="w-10 h-10 p-0 flex-shrink-0" onClick={handleChat}>
                  <Send size={16} />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Widgets */}
        <div className="space-y-6">
          {/* Waiver */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                <Target size={16} className="text-blue-600" />
                Waiver CGPA Target
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Target</span>
                <span className="font-bold text-blue-700">3.85</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '95%' }} />
              </div>
              <p className="text-xs text-slate-500 mt-2">Current: 3.82 — Need avg 87% in finals</p>
            </CardContent>
          </Card>

          {/* Weak areas */}
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="text-sm text-amber-800">
                <AlertTriangle size={16} />
                Weak Areas Detected
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {weakTopics.map((t) => (
                  <div key={t.topic} className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-700">{t.topic}</div>
                      <div className="text-xs text-slate-400">{t.course}</div>
                    </div>
                    <span className={[
                      'text-xs font-semibold px-1.5 py-0.5 rounded flex-shrink-0',
                      t.severity === 'High' ? 'bg-red-100 text-red-700' :
                      t.severity === 'Medium' ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700',
                    ].join(' ')}>
                      {t.severity}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Slide brief */}
          <Card className="border-blue-200">
            <CardContent className="pt-5">
              <h3 className="font-semibold text-blue-900 flex items-center gap-2 mb-2 text-sm">
                <UploadCloud size={16} /> Auto-Brief Generator
              </h3>
              <p className="text-xs text-slate-500 mb-3">Upload your lecture slide to get an instant key-point summary.</p>
              <Input type="file" className="text-xs mb-2" />
              <Button size="sm" className="w-full" onClick={handleBrief} disabled={briefLoading}>
                {briefLoading ? 'Generating...' : 'Generate Brief'}
              </Button>
              {brief && (
                <div className="whitespace-pre-wrap text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-200 mt-3 leading-relaxed">
                  {brief}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
