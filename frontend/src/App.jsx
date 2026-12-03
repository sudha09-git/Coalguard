import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Mines from './pages/Mines'
import MineDetails from './pages/MineDetails'
import Compliance from './pages/Compliance'
import AIInsights from './pages/AIInsights'
import Inspections from './pages/Inspections'
import Safety from './pages/Safety'
import Environment from './pages/Environment'
import Contractors from './pages/Contractors'
import Production from './pages/Production'
import Workers from './pages/Workers'
import Grievances from './pages/Grievances'
import CorrectiveActions from './pages/CorrectiveActions'
import KnowledgeAssistant from './pages/KnowledgeAssistant'
import Reports from './pages/Reports'
import Alerts from './pages/Alerts'
import Settings from './pages/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* Protected app routes */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/mines" element={<Mines />} />
            <Route path="/mines/:id" element={<MineDetails />} />
            <Route path="/compliance" element={<Compliance />} />
            <Route path="/ai-insights" element={<AIInsights />} />
            <Route path="/inspections" element={<Inspections />} />
            <Route path="/safety" element={<Safety />} />
            <Route path="/environment" element={<Environment />} />
            <Route path="/contractors" element={<Contractors />} />
            <Route path="/production" element={<Production />} />
            <Route path="/workers" element={<Workers />} />
            <Route path="/grievances" element={<Grievances />} />
            <Route path="/corrective-actions" element={<CorrectiveActions />} />
            <Route path="/knowledge" element={<KnowledgeAssistant />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
