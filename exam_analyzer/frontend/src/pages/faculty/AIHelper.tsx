import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { BrainCircuit, UploadCloud, FileText, Send } from 'lucide-react'

export default function FacultyAIHelper() {
  const [briefLoading, setBriefLoading] = useState(false)
  const [brief, setBrief] = useState('')
  const [question, setQuestion] = useState('')
  const [aiReply, setAiReply] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  const handleBrief = () => {
    setBriefLoading(true)
    setTimeout(() => {
      setBrief(
        'AI Brief Summary:\n\n' +
        '1. Introduction to Machine Learning principles.\n' +
        '2. Supervised vs. Unsupervised learning with practical differences.\n' +
        '3. Core algorithms: Linear Regression, Decision Trees, K-Means Clustering.\n' +
        '4. Model evaluation: Accuracy, Precision, Recall, F1-score.\n\n' +
        'Key Exam Pointers:\n' +
        '- Gradient descent concept — likely exam question.\n' +
        '- Overfitting vs underfitting trade-off — high frequency topic.\n' +
        '- Students should practice coding a simple linear regression from scratch.'
      )
      setBriefLoading(false)
    }, 1500)
  }

  const handleAsk = () => {
    if (!question.trim()) return
    setChatLoading(true)
    setTimeout(() => {
      setAiReply(
        'Suggested quiz structure for your question:\n\n' +
        '• Section A — MCQ (5 marks): Define overfitting. Which regularization prevents it?\n' +
        '• Section B — Short Answer (5 marks): Explain gradient descent in 3 sentences.\n' +
        '• Section C — Problem Solving (10 marks): Apply K-means to given dataset.\n\n' +
        'Recommended time: 45 minutes. Enable partial marking via rubric for Section C.'
      )
      setChatLoading(false)
    }, 1200)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Faculty AI Assistant</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Summarize big slides instantly, generate documentation, and get quiz ideas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Slide brief */}
        <Card>
          <CardHeader>
            <CardTitle>
              <UploadCloud size={18} className="text-blue-600" />
              Slide Auto-Brief Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-500">
              Upload a large PPTX or PDF — AI will extract core concepts into clear bullet points.
            </p>
            <Input type="file" />
            <Button className="w-full" onClick={handleBrief} disabled={briefLoading}>
              {briefLoading ? 'Generating Brief...' : 'Generate AI Brief'}
            </Button>
            {brief && (
              <div className="whitespace-pre-wrap text-sm text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200 leading-relaxed mt-2">
                {brief}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documentation helper */}
        <Card>
          <CardHeader>
            <CardTitle>
              <BrainCircuit size={18} className="text-purple-600" />
              Documentation AI Helper
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-500">
              Ask the AI to generate quiz structures, lesson outlines, or exam prep pointers.
            </p>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">Your Request</label>
              <textarea
                className="w-full text-sm p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none min-h-24"
                placeholder="e.g. Create a quiz outline for Chapter 4: Neural Networks..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            <Button
              variant="secondary"
              className="w-full"
              onClick={handleAsk}
              disabled={chatLoading}
            >
              <Send size={16} />
              {chatLoading ? 'Generating...' : 'Ask AI Assistant'}
            </Button>
            {aiReply && (
              <div className="whitespace-pre-wrap text-sm text-slate-700 bg-purple-50 p-4 rounded-lg border border-purple-100 leading-relaxed mt-2">
                {aiReply}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tips */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6 flex gap-4">
          <FileText size={24} className="text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900">Future ML Integration Note</h3>
            <p className="text-sm text-blue-700 mt-1 leading-relaxed">
              In the thesis version, this section will use a local LLM (e.g., LLaMA-3 or Mistral) 
              running through LangChain pipelines to generate context-aware summaries from actual slide content.
              The current demo simulates this behavior with rule-based responses.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
