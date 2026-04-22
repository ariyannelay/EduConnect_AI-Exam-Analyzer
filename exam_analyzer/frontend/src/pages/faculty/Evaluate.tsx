import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FileUp, BrainCircuit, CheckCircle, ListChecks, AlertCircle } from 'lucide-react'

interface EvalResult {
  extracted: string
  overlapScore: string
  suggestedMarks: string
  feedback: string
  studentId: string
}

export default function EvaluateExam() {
  const [studentId, setStudentId] = useState('2023-CS-101')
  const [rubric, setRubric] = useState('Singleton pattern, one instance, global point of access, thread safety, database connection')
  const [maxMarks, setMaxMarks] = useState('10')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<EvalResult | null>(null)
  const [published, setPublished] = useState(false)

  const handleAnalyze = () => {
    if (!studentId.trim() || !rubric.trim()) return
    setAnalyzing(true)
    setResult(null)
    setPublished(false)

    // Simulate ML pipeline (OCR + keyword matching + partial scoring)
    setTimeout(() => {
      const rubricWords = rubric.toLowerCase().split(',').map((w) => w.trim())
      const extractedWords = ['singleton', 'one instance', 'global point of access', 'useful for database']
      const matches = rubricWords.filter((w) => extractedWords.some((e) => e.includes(w.split(' ')[0])))
      const ratio = matches.length / rubricWords.length
      const score = (ratio * parseFloat(maxMarks || '10')).toFixed(1)

      setResult({
        extracted:
          'The singleton pattern ensures a class has only one instance and provides a global point of access to it. It is useful for database connections and configuration managers.',
        overlapScore: `${Math.round(ratio * 100)}%`,
        suggestedMarks: `${score} / ${maxMarks}`,
        feedback:
          'Matches: singleton, one instance, global access, database. Missing: explicit mention of thread-safety implementation. Partial credit awarded.',
        studentId,
      })
      setAnalyzing(false)
    }, 2200)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Script Evaluation</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Upload handwritten answer scripts. ML pipeline extracts text via OCR and scores using rubric matching.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload zone */}
        <Card className="border-2 border-dashed border-slate-300">
          <CardContent className="pt-6 min-h-64 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center">
              <FileUp size={32} className="text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-700">Upload Answer Script</h3>
              <p className="text-xs text-slate-400 mt-1">JPG, PNG or PDF — OCR extracts text automatically</p>
            </div>
            <Input type="file" className="max-w-xs" />
            <p className="text-xs text-amber-600 flex items-center gap-1">
              <AlertCircle size={12} /> Demo mode: OCR is simulated
            </p>
          </CardContent>
        </Card>

        {/* Rubric settings */}
        <Card>
          <CardHeader>
            <CardTitle>
              <ListChecks size={18} className="text-blue-600" />
              Marking Rubric
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Target Student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g. 2023-CS-101"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">
                Model Answer / Keywords
              </label>
              <textarea
                className="w-full text-sm p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none min-h-24"
                value={rubric}
                onChange={(e) => setRubric(e.target.value)}
              />
              <p className="text-xs text-slate-400">Separate keywords with commas</p>
            </div>
            <Input
              label="Maximum Marks"
              type="number"
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
            />
            <Button className="w-full" onClick={handleAnalyze} disabled={analyzing}>
              <BrainCircuit size={16} />
              {analyzing ? 'Running ML Pipeline...' : 'Analyze & Suggest Marks'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Result */}
      {result && (
        <Card className="border-emerald-200">
          <CardHeader className="bg-emerald-50 rounded-t-xl border-b border-emerald-100">
            <CardTitle className="text-emerald-800">
              <CheckCircle size={18} /> Analysis Complete — Student: {result.studentId}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-2">OCR Extracted Text</h4>
              <div className="bg-slate-100 p-4 rounded-lg text-sm text-slate-700 italic border border-slate-200 leading-relaxed">
                "{result.extracted}"
              </div>
              <div className="mt-3 text-xs text-slate-400">
                * In production, this text is extracted from the uploaded image using OCR + Handwriting Recognition ML models.
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-sm text-slate-600">Semantic Keyword Overlap</span>
                <span className="font-bold text-blue-600 text-lg">{result.overlapScore}</span>
              </div>
              <div className="flex justify-between items-center bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                <span className="text-sm font-semibold text-emerald-800">AI Suggested Marks</span>
                <span className="text-2xl font-bold text-emerald-700">{result.suggestedMarks}</span>
              </div>
              <div className="text-sm text-slate-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                <span className="font-semibold text-amber-800">Feedback: </span>
                {result.feedback}
              </div>

              {!published ? (
                <Button
                  className="w-full"
                  variant="secondary"
                  onClick={() => setPublished(true)}
                >
                  <CheckCircle size={16} />
                  Approve & Publish to Student ID
                </Button>
              ) : (
                <div className="w-full text-center p-3 bg-emerald-600 text-white rounded-lg text-sm font-semibold">
                  ✓ Marks published to {result.studentId}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
