import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { Users, FileText, CheckCircle, TrendingUp } from 'lucide-react';

export default function Analytics() {
  // Mock Real-time Data
  const stats = [
    { label: 'Total Scripts Uploaded', value: '142', icon: FileText, color: 'bg-blue-500' },
    { label: 'Scripts Evaluated (AI)', value: '128', icon: CheckCircle, color: 'bg-emerald-500' },
    { label: 'Total Students', value: '56', icon: Users, color: 'bg-purple-500' },
    { label: 'Class Average', value: '78%', icon: TrendingUp, color: 'bg-amber-500' },
  ];

  const performanceData = [
    { name: 'Exam 1', average: 65, highest: 90 },
    { name: 'Exam 2', average: 70, highest: 92 },
    { name: 'Exam 3', average: 68, highest: 88 },
    { name: 'Midterm', average: 75, highest: 95 },
    { name: 'Final', average: 82, highest: 98 },
  ];

  const weakTopicsData = [
    { topic: 'Data Structures', count: 45 },
    { topic: 'Algorithms', count: 32 },
    { topic: 'Databases', count: 20 },
    { topic: 'Networking', count: 15 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Analytics Overview</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium shadow hover:bg-indigo-700 transition">
          Export Report
        </button>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col hover:shadow-md transition">
            <div className={`w-12 h-12 ${item.color} rounded-lg flex items-center justify-center text-white mb-4`}>
              <item.icon className="w-6 h-6" />
            </div>
            <h3 className="text-3xl font-bold text-gray-800">{item.value}</h3>
            <p className="text-gray-500 text-sm font-medium mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Class Performance Over Time</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{stroke: '#e5e7eb', strokeWidth: 2}}
                />
                <Legend />
                <Area type="monotone" dataKey="average" name="Class Average" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorAvg)" />
                <Line type="monotone" dataKey="highest" name="Highest Score" stroke="#10b981" strokeWidth={3} dot={{r: 4}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weak Topics Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Frequently Identified Weak Topics</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weakTopicsData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                <YAxis dataKey="topic" type="category" axisLine={false} tickLine={false} tick={{fill: '#4b5563', fontWeight: 500}} />
                <Tooltip 
                  cursor={{fill: '#f3f4f6'}}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" name="Students Struggling" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
