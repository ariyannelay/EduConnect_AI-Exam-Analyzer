import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { BookOpen, Search, Upload, Star, MessageCircle, TrendingUp } from 'lucide-react'

const questions = [
  {
    id: 1,
    q: 'Explain the Singleton Design Pattern with a real-world example.',
    course: 'SWE311',
    year: '2024 Final',
    answers: 3,
    frequency: 'High',
  },
  {
    id: 2,
    q: 'What is the time complexity of Merge Sort? Derive it.',
    course: 'CSE211',
    year: '2023 Final',
    answers: 5,
    frequency: 'Very High',
  },
  {
    id: 3,
    q: 'Differentiate between supervised and unsupervised machine learning.',
    course: 'CSE401',
    year: '2024 Mid',
    answers: 2,
    frequency: 'High',
  },
  {
    id: 4,
    q: 'Explain 1NF, 2NF, and 3NF with examples.',
    course: 'CSE301',
    year: '2023 Mid, 2024 Final',
    answers: 4,
    frequency: 'Very High',
  },
  {
    id: 5,
    q: 'What is gradient descent? How does the learning rate affect it?',
    course: 'CSE401',
    year: '2023 Final',
    answers: 1,
    frequency: 'Medium',
  },
]

const freqColor: Record<string, string> = {
  'Very High': 'bg-red-100 text-red-700',
  High: 'bg-amber-100 text-amber-700',
  Medium: 'bg-blue-100 text-blue-700',
}

export default function StudentQBank() {
  const [search, setSearch] = useState('')
  const [course, setCourse] = useState('')

  const filtered = questions.filter((q) => {
    const matchSearch = q.q.toLowerCase().includes(search.toLowerCase())
    const matchCourse = course === '' || q.course === course
    return matchSearch && matchCourse
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Community Question Bank</h1>
          <p className="text-sm text-slate-500 mt-0.5">Previous year questions with community answers and frequency analysis.</p>
        </div>
        <Button variant="secondary">
          <Upload size={16} /> Share My Answer
        </Button>
      </div>

      {/* Frequency insight */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-5 flex gap-4 items-center">
          <TrendingUp size={24} className="text-blue-600 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-blue-900">AI Pattern Analysis</h3>
            <p className="text-sm text-blue-700 mt-0.5">
              Based on 3 years of data: <strong>Database Normalization</strong> and <strong>Merge Sort complexity</strong> appear in every final exam. Design Patterns questions appear in 85% of SWE311 finals.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
              <Input
                placeholder="Search questions..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              {['', 'SWE311', 'CSE211', 'CSE401', 'CSE301'].map((c) => (
                <button
                  key={c}
                  onClick={() => setCourse(c)}
                  className={[
                    'px-3 py-2 text-xs font-semibold rounded-lg border transition-colors',
                    course === c
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400',
                  ].join(' ')}
                >
                  {c === '' ? 'All' : c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <BookOpen size={32} className="mx-auto mb-2 opacity-40" />
                No questions found
              </div>
            ) : (
              filtered.map((q) => (
                <Card key={q.id} className="border-slate-200 shadow-none hover:border-blue-300 transition-colors">
                  <CardContent className="py-4 px-4 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded">{q.course}</span>
                        <span className="text-xs text-slate-400">{q.year}</span>
                        <span className={['text-xs font-semibold px-2 py-0.5 rounded', freqColor[q.frequency]].join(' ')}>
                          {q.frequency} Frequency
                        </span>
                      </div>
                      <p className="font-medium text-slate-800">{q.q}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                        <MessageCircle size={12} />
                        {q.answers} community answer{q.answers !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button size="sm" variant="outline">View Answers</Button>
                      <Button size="sm" variant="ghost">
                        <Star size={14} className="text-amber-500" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
