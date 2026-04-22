import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Search, Upload, Download, MoreVertical, FileText, Lock, Unlock } from 'lucide-react'

interface Material {
  id: number
  title: string
  type: string
  course: string
  date: string
  visibility: 'Public' | 'Private'
}

const demoMaterials: Material[] = [
  { id: 1, title: 'Chapter 1: Intro to AI & Machine Learning', type: 'PDF', course: 'CSE401', date: '2025-10-01', visibility: 'Public' },
  { id: 2, title: 'Midterm Grading Rubric – SWE311', type: 'CSV', course: 'SWE311', date: '2025-10-15', visibility: 'Private' },
  { id: 3, title: 'Lecture 4: Neural Networks Slides', type: 'PPTX', course: 'CSE401', date: '2025-11-02', visibility: 'Public' },
  { id: 4, title: 'Assignment 2 Guidelines', type: 'PDF', course: 'CSE211', date: '2025-11-20', visibility: 'Private' },
  { id: 5, title: 'Semester Project Spec Sheet', type: 'DOCX', course: 'SWE311', date: '2025-12-01', visibility: 'Public' },
]

export default function FacultyMaterials() {
  const [search, setSearch] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [materials, setMaterials] = useState(demoMaterials)

  const filtered = materials.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.course.toLowerCase().includes(search.toLowerCase())
  )

  const toggleVisibility = (id: number) => {
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, visibility: m.visibility === 'Public' ? 'Private' : 'Public' }
          : m
      )
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Materials</h1>
          <p className="text-sm text-slate-500 mt-0.5">Upload slides, notes, and share with colleagues.</p>
        </div>
        <Button onClick={() => setShowUpload(!showUpload)}>
          <Upload size={16} /> Upload Material
        </Button>
      </div>

      {/* Upload form */}
      {showUpload && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-blue-900 mb-4">Upload New Material</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Title" placeholder="e.g. Chapter 5: Deep Learning" />
              <Input label="Course Code" placeholder="e.g. CSE401" />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">Visibility</label>
                <select className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option>Public (Faculty Shared)</option>
                  <option>Private (Only Me)</option>
                </select>
              </div>
              <Input label="File" type="file" />
            </div>
            <div className="flex gap-2 mt-4">
              <Button>Save & Upload</Button>
              <Button variant="outline" onClick={() => setShowUpload(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
              <Input
                placeholder="Search by title or course code..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Course</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Type</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Visibility</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Date</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-400">
                      <FileText size={32} className="mx-auto mb-2 opacity-40" />
                      No materials found
                    </td>
                  </tr>
                ) : (
                  filtered.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-800">{m.title}</td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded font-semibold">{m.course}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{m.type}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleVisibility(m.id)}
                          className={[
                            'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border transition-colors',
                            m.visibility === 'Public'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200',
                          ].join(' ')}
                        >
                          {m.visibility === 'Public' ? <Unlock size={11} /> : <Lock size={11} />}
                          {m.visibility}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{m.date}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm">
                          <Download size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
