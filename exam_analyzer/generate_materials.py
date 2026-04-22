import os

base_dir = r"d:\AI Exam Analyzer\AI Exam Analyzer\exam_analyzer\frontend\src"

def write(filepath, content):
    full_path = os.path.join(base_dir, filepath)
    os.makedirs(os.path.dirname(full_path), exist_ok=True)
    with open(full_path, "w", encoding="utf-8") as f:
        f.write(content)

write("pages/faculty/Materials.tsx", """
import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Search, Upload, Filter, Download, MoreVertical } from 'lucide-react'

const initialMaterials = [
  { id: 1, title: 'Chapter 1: Intro to AI', type: 'PDF', date: '2025-10-01', state: 'Public' },
  { id: 2, title: 'Midterm Grading Rubric', type: 'CSV', date: '2025-10-15', state: 'Private' },
  { id: 3, title: 'Lecture 4 Slides (Neural Nets)', type: 'PPTX', date: '2025-11-02', state: 'Public' },
]

export default function FacultyMaterials() {
  const [search, setSearch] = useState('')
  const [materials, setMaterials] = useState(initialMaterials)

  const filteredMaterials = materials.filter(m => 
    m.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Materials</h1>
          <p className="text-slate-500">Upload, share, and request access to academic resources.</p>
        </div>
        <Button className="flex items-center gap-2"><Upload size={18} /> Upload New Material</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <Input 
                placeholder="Search materials..." 
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter size={18} /> Filter by Type
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 border-y border-slate-200 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3 font-medium">Title</th>
                  <th className="px-6 py-3 font-medium">Format</th>
                  <th className="px-6 py-3 font-medium">Access State</th>
                  <th className="px-6 py-3 font-medium">Uploaded Date</th>
                  <th className="px-6 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMaterials.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800">{item.title}</td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-semibold">
                        {item.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                        {item.state === 'Public' ? (
                           <span className="text-emerald-600 border border-emerald-200 bg-emerald-50 px-2 py-1 rounded-full text-xs font-medium">Public</span>
                        ) : (
                           <span className="text-amber-600 border border-amber-200 bg-amber-50 px-2 py-1 rounded-full text-xs font-medium">Private</span>
                        )}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{item.date}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Button variant="ghost" size="sm" className="px-2 text-blue-600"><Download size={16} /></Button>
                      <Button variant="ghost" size="sm" className="px-2 text-slate-400"><MoreVertical size={16} /></Button>
                    </td>
                  </tr>
                ))}
                {filteredMaterials.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-slate-400">
                      No materials found matching "{search}"
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
""")

# Route addition
with open(os.path.join(base_dir, "App.tsx"), "r", encoding="utf-8") as f:
    app_tsx = f.read()

app_tsx = app_tsx.replace(
    "import FacultyDashboard from './pages/faculty/Dashboard'",
    "import FacultyDashboard from './pages/faculty/Dashboard'\nimport FacultyMaterials from './pages/faculty/Materials'"
)

app_tsx = app_tsx.replace(
    "<Route path=\"/faculty/dashboard\" element={<FacultyDashboard />} />",
    "<Route path=\"/faculty/dashboard\" element={<FacultyDashboard />} />\n          <Route path=\"/faculty/materials\" element={<FacultyMaterials />} />"
)

with open(os.path.join(base_dir, "App.tsx"), "w", encoding="utf-8") as f:
    f.write(app_tsx)

print("Materials page added successfully.")
