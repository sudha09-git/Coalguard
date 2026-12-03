import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Mountain, ShieldCheck, AlertTriangle, Search,
  Wind, Users, Truck, BarChart2, UserCheck, MessageSquare,
  CheckSquare, Brain, FileText, Bell, Settings, Zap, LogOut,
  ChevronRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import clsx from 'clsx'

const NAV_ITEMS = [
  { label: 'Command Center', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Mine Intelligence', icon: Mountain, path: '/mines' },
  { label: 'Compliance', icon: ShieldCheck, path: '/compliance' },
  { label: 'AI Risk Engine', icon: Brain, path: '/ai-insights' },
  { label: 'Inspections', icon: Search, path: '/inspections' },
  { label: 'Safety', icon: AlertTriangle, path: '/safety' },
  { label: 'Environment', icon: Wind, path: '/environment' },
  { label: 'Contractors', icon: Truck, path: '/contractors' },
  { label: 'Production', icon: BarChart2, path: '/production' },
  { label: 'Workers', icon: UserCheck, path: '/workers' },
  { label: 'Grievances', icon: MessageSquare, path: '/grievances' },
  { label: 'Corrective Actions', icon: CheckSquare, path: '/corrective-actions' },
  { label: 'Knowledge AI', icon: Zap, path: '/knowledge' },
  { label: 'Reports', icon: FileText, path: '/reports' },
  { label: 'Alerts', icon: Bell, path: '/alerts' },
  { label: 'Settings', icon: Settings, path: '/settings' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <aside
      className={clsx(
        'flex flex-col h-screen bg-[#0d1530] border-r border-[#1e3a5f]/50 transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-[#1e3a5f]/50 min-h-[64px]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
          <ShieldCheck size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="text-white font-bold text-sm leading-tight">COALGUARD</div>
            <div className="text-blue-400 text-xs font-medium tracking-wide">AI PLATFORM</div>
          </div>
        )}
        <button
          onClick={onToggle}
          className="ml-auto text-slate-500 hover:text-slate-300 transition-colors flex-shrink-0"
        >
          <ChevronRight size={14} className={clsx('transition-transform', collapsed ? '' : 'rotate-180')} />
        </button>
      </div>

      {/* Demo badge */}
      {!collapsed && (
        <div className="mx-3 mt-3 mb-1 px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-400 live-dot flex-shrink-0" />
          <span className="text-amber-400 text-xs font-medium">DEMO MODE</span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-slate-400 hover:bg-[#1a2847] hover:text-slate-200'
              )
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={16} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-[#1e3a5f]/50 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center flex-shrink-0 text-xs font-bold text-white">
              {user?.full_name?.[0] || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <div className="text-slate-200 text-xs font-medium truncate">{user?.full_name || 'User'}</div>
              <div className="text-slate-500 text-xs truncate">{user?.role || 'VIEWER'}</div>
            </div>
            <button onClick={logout} className="text-slate-500 hover:text-red-400 transition-colors" title="Logout">
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button onClick={logout} className="w-full flex justify-center text-slate-500 hover:text-red-400 transition-colors" title="Logout">
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  )
}
