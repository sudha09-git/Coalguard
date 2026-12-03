import { useAuth } from '../context/AuthContext'
import { PageHeader, SectionCard } from '../components/UI'
import { Settings as SettingsIcon, User, Database, Shield, Zap, Info } from 'lucide-react'

export default function Settings() {
  const { user, logout } = useAuth()

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Settings & Administration" subtitle="Platform configuration and user management" />

      {/* User info */}
      <SectionCard title="Current User">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
            {user?.full_name?.[0] || 'U'}
          </div>
          <div>
            <div className="text-white font-semibold">{user?.full_name}</div>
            <div className="text-slate-400 text-sm">@{user?.username}</div>
            <div className="text-blue-400 text-xs mt-0.5">{user?.role}</div>
          </div>
          <button onClick={logout} className="ml-auto btn-danger text-sm">Sign Out</button>
        </div>
      </SectionCard>

      {/* Platform info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SectionCard title="Platform Information" badge={<span className="ai-tag">v1.0.0</span>}>
          <div className="space-y-3">
            {[
              { label: 'Platform', value: 'CoalGuard AI' },
              { label: 'Problem Statement', value: 'SIH 2026 — 26024' },
              { label: 'Mode', value: 'DEMO / SIMULATED DATA' },
              { label: 'AI Architecture', value: 'Multi-Agent + RAG' },
              { label: 'IBM Integration', value: 'IBM Granite · watsonx' },
              { label: 'Backend', value: 'FastAPI + PostgreSQL' },
              { label: 'Frontend', value: 'React + Vite + Tailwind' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-slate-500">{label}</span>
                <span className="text-slate-200 font-medium">{value}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Demo Credentials">
          <div className="space-y-2">
            {[
              { role: 'SUPER_ADMIN', user: 'admin', pass: 'admin123' },
              { role: 'MANAGER', user: 'manager', pass: 'manager123' },
              { role: 'INSPECTOR', user: 'inspector', pass: 'inspector123' },
              { role: 'SAFETY_OFFICER', user: 'safety', pass: 'safety123' },
              { role: 'ENVIRONMENT_OFFICER', user: 'enviro', pass: 'enviro123' },
              { role: 'VIEWER', user: 'viewer', pass: 'viewer123' },
            ].map(({ role, user, pass }) => (
              <div key={user} className="flex items-center justify-between p-2.5 rounded-lg bg-[#111d3d]">
                <div>
                  <span className="text-slate-200 text-xs font-medium">{user}</span>
                  <span className="text-slate-500 text-xs ml-2">/ {pass}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">{role}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="IBM AI Architecture" badge={<span className="ai-tag">IBM Granite</span>}>
        <div className="space-y-2 text-sm text-slate-400">
          <p>The platform is designed around IBM's AI ecosystem:</p>
          <ul className="space-y-1 mt-2">
            <li>• <span className="text-white">IBM Granite</span> — Natural language reasoning, report generation, compliance summarization</li>
            <li>• <span className="text-white">IBM watsonx</span> — AI model serving via REST API</li>
            <li>• <span className="text-white">RAG Pipeline</span> — Document ingestion → Chunking → Embedding → Vector DB → Retriever → Granite</li>
            <li>• <span className="text-white">Multi-Agent Architecture</span> — 8 specialized governance agents with IBM-compatible orchestration</li>
          </ul>
          <p className="mt-3 text-slate-500 text-xs">
            Configure IBM_CLOUD_API_KEY and IBM_PROJECT_ID in .env to enable live IBM Granite responses.
            The platform works in demo mode without IBM credentials.
          </p>
        </div>
      </SectionCard>
    </div>
  )
}
