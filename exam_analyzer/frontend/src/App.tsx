import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'

// Auth
import Login from './pages/auth/Login'

// Faculty pages
import FacultyDashboard from './pages/faculty/Dashboard'
import FacultyMaterials from './pages/faculty/Materials'
import AccessRequests from './pages/faculty/AccessRequests'
import EvaluateExam from './pages/faculty/Evaluate'
import FacultyAIHelper from './pages/faculty/AIHelper'
import LoginLogs from './pages/faculty/LoginLogs'

// Student pages
import StudentDashboard from './pages/student/Dashboard'
import StudentResults from './pages/student/Results'
import StudentQBank from './pages/student/QBank'
import StudentBuddy from './pages/student/StudyBuddy'
import StudentNotifications from './pages/student/Notifications'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected - all inside AppLayout which checks auth */}
        <Route element={<AppLayout />}>
          {/* Faculty */}
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          <Route path="/faculty/materials" element={<FacultyMaterials />} />
          <Route path="/faculty/access-requests" element={<AccessRequests />} />
          <Route path="/faculty/evaluate" element={<EvaluateExam />} />
          <Route path="/faculty/ai-helper" element={<FacultyAIHelper />} />
          <Route path="/faculty/logs" element={<LoginLogs />} />

          {/* Student */}
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/results" element={<StudentResults />} />
          <Route path="/student/qbank" element={<StudentQBank />} />
          <Route path="/student/buddy" element={<StudentBuddy />} />
          <Route path="/student/notifications" element={<StudentNotifications />} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
