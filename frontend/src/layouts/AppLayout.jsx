import { useState } from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { Bell, RefreshCw } from 'lucide-react'

export default function AppLayout() {
  const { isAuthenticated } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0f1e]">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-3 bg-[#0d1530] border-b border-[#1e3a5f]/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 live-dot" />
              <span className="text-green-400 text-xs font-medium">LIVE</span>
            </div>
            <span className="text-slate-500 text-xs">
              Updated {Math.floor((new Date() - lastRefresh) / 1000)}s ago
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-medium">
              DEMO / SIMULATED DATA
            </span>
            <button
              onClick={() => setLastRefresh(new Date())}
              className="text-slate-500 hover:text-slate-300 transition-colors"
              title="Refresh"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </header>
        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
