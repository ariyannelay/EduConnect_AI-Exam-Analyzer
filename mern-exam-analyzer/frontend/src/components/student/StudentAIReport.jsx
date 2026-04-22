import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { BrainCircuit, BookOpen, AlertTriangle, TrendingUp } from 'lucide-react';

export default function StudentAIReport() {
  const radarData = [
    { subject: 'Data Structures', A: 85, fullMark: 100 },
    { subject: 'Algorithms', A: 65, fullMark: 100 },
    { subject: 'Networking', A: 90, fullMark: 100 },
    { subject: 'Databases', A: 75, fullMark: 100 },
    { subject: 'OS', A: 88, fullMark: 100 },
    { subject: 'Math', A: 70, fullMark: 100 },
  ];

  const pieData = [
    { name: 'Strong Topics', value: 65 },
    { name: 'Moderate Topics', value: 20 },
    { name: 'Weak Topics', value: 15 },
  ];
  
  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center space-x-3 text-emerald-800 mb-6">
        <BrainCircuit className="w-8 h-8" />
        <h2 className="text-3xl font-bold tracking-tight">AI Personalized Study Report</h2>
      </div>

      {/* AI Recommendations Alert */}
      <div className="bg-emerald-50 border-l-4 border-emerald-500 p-6 rounded-r-xl shadow-sm">
        <div className="flex">
          <BookOpen className="h-6 w-6 text-emerald-600 mr-3 mt-1 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-bold text-emerald-800">AI Study Suggestion Insights</h3>
            <p className="mt-2 text-emerald-700 leading-relaxed">
              Based on your latest parsed answer scripts, you show excellent mastery in <span className="font-bold">Networking</span> and <span className="font-bold">Data Structures</span>. However, your responses frequently missed marks in <span className="font-bold">Algorithms</span> and <span className="font-bold">Mathematics</span>.
              <br/><br/>
              <span className="font-semibold text-emerald-900">Recommendation:</span> Focus studying dynamic programming models and recursive proofs this week. Re-read Chapter 4 and complete the practice sets on linked-list sorting.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Skills Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <h3 className="text-lg font-bold text-gray-800 w-full mb-4">Subject Competency Mapping</h3>
          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#4b5563', fontSize: 13, fontWeight: 500}} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{fill: '#9ca3af'}} />
                <Radar name="My Score" dataKey="A" stroke="#10b981" fill="#34d399" fillOpacity={0.5} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
              <TrendingUp className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-gray-500 text-sm font-medium">Overall Growth</p>
              <h4 className="text-2xl font-bold text-gray-800">+12%</h4>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 text-center">
              <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
              <p className="text-gray-500 text-sm font-medium">Critical Weaknesses</p>
              <h4 className="text-2xl font-bold text-gray-800">2 Topics</h4>
            </div>
          </div>

          {/* Breakdown Pie Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
            <h3 className="text-lg font-bold text-gray-800 w-full">Knowledge Retention Distribution</h3>
            <div className="w-full h-48 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex space-x-6 mt-4">
              {pieData.map((entry, index) => (
                <div key={index} className="flex items-center text-sm text-gray-600 font-medium">
                  <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index] }}></span>
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
