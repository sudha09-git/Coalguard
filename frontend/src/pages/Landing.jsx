import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Brain, Activity, Wind, Truck, BarChart2, ArrowRight, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { icon: Brain, title: 'AI Risk Engine', desc: 'Multi-agent AI computes real-time governance risk scores across all mines.' },
  { icon: ShieldCheck, title: 'Compliance Intelligence', desc: 'AI-prioritized compliance tracking with predictive escalation alerts.' },
  { icon: Activity, title: 'Safety Monitoring', desc: 'AI hotspot detection, incident pattern analysis and safety forecasting.' },
  { icon: Wind, title: 'Environmental Tracking', desc: 'Live sensor anomaly detection for dust, AQI, noise and emissions.' },
  { icon: Truck, title: 'Contractor Risk', desc: 'Automated risk scoring for all contractors with compliance monitoring.' },
  { icon: BarChart2, title: 'Production Analytics', desc: 'Anomaly detection and performance analysis for mine production.' },
]

export default function Landing() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      {/* Navbar */}
      <nav className="relative flex items-center justify-between px-8 py-4 border-b border-[#1e3a5f]/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <ShieldCheck size={18} className="text-white" />
          </div>
          <div>
            <div className="text-white font-bold text-sm leading-tight">COALGUARD AI</div>
            <div className="text-blue-400 text-xs">AI Mine Governance</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            SIH 2026 · PS-26024
          </span>
          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Sign In'}
            <ArrowRight size={14} />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 py-24">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-6">
          <Zap size={12} />
          AI-Powered · Multi-Agent · IBM Granite Architecture
        </div>

        <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-4 max-w-4xl">
          Smart Governance &amp;
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400"> Compliance Intelligence</span>
          <br />for Coal Mines
        </h1>

        <p className="text-slate-400 text-lg max-w-2xl mb-10">
          CoalGuard AI delivers real-time risk scoring, predictive compliance monitoring, and multi-agent governance
          intelligence across all mine operations — powered by IBM Granite and watsonx.
        </p>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            className="btn-primary px-8 py-3 text-base flex items-center gap-2 shadow-lg shadow-blue-500/20"
          >
            {isAuthenticated ? 'Open Dashboard' : 'Get Started'}
            <ArrowRight size={16} />
          </button>
          <span className="text-slate-500 text-sm">Demo mode · No setup required</span>
        </div>

        {/* Demo badge */}
        <div className="mt-8 px-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
          SIMULATED DATA — All mine data is seeded demo content for demonstration purposes
        </div>
      </section>

      {/* Features */}
      <section className="px-8 pb-20">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center text-xl font-bold text-white mb-2">Platform Capabilities</h2>
          <p className="text-center text-slate-500 text-sm mb-10">AI-driven governance across the full mine operations lifecycle</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-5 card-hover">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4">
                  <Icon size={20} className="text-blue-400" />
                </div>
                <h3 className="text-white font-semibold text-sm mb-1">{title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1e3a5f]/40 py-6 text-center text-slate-600 text-xs">
        CoalGuard AI · SIH 2026 · Problem Statement 26024 · AI-Powered Mine Governance Platform
      </footer>
    </div>
  )
}
