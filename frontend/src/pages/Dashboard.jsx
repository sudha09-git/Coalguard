import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Mountain, ShieldCheck, AlertTriangle, CheckSquare, Bell, TrendingUp,
  Activity, Wind, Truck, Zap
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { dashboardAPI } from '../services/api'
import { KPICard, RiskBadge, LoadingPage, ErrorBanner, AITag, ScoreGauge, SectionCard } from '../components/UI'

const RISK_COLORS = { LOW: '#22c55e', MEDIUM: '#f59e0b', HIGH: '#ef4444', CRITICAL: '#dc2626' }
const PIE_COLORS = ['#22c55e', '#f59e0b', '#ef4444', '#dc2626']

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    dashboardAPI.getStats()
      .then(res => { setData(res.data); setError(null) })
      .catch(() => setError('Failed to load dashboard. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [refreshKey])

  // Auto-refresh every 30s
  useEffect(() => {
    const id = setInterval(() => setRefreshKey(k => k + 1), 30000)
    return () => clearInterval(id)
  }, [])

  if (loading) return <LoadingPage />
  if (error) return <ErrorBanner message={error} />

  const { 
    total_mines, active_mines, overall_compliance, high_risk_mines,
    critical_violations, open_corrective_actions, critical_alerts,
    safety_risk, environmental_risk, contractor_risk,
    ai_governance_risk_score, ai_risk_level, ai_situation_summary,
    compliance_trend, risk_distribution, mine_risk_summary
  } = data

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Executive Command Center</h1>
          <p className="text-slate-400 text-sm mt-0.5">Organization-wide AI governance intelligence</p>
        </div>
        <div className="flex items-center gap-2">
          <AITag>AI Risk Estimate</AITag>
          <span className="demo-badge">SIMULATED DATA</span>
        </div>
      </div>

      {/* AI Risk Score Hero */}
      <div className="card p-6 bg-gradient-to-br from-[#0d1530] to-[#111d3d]">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <ScoreGauge score={ai_governance_risk_score} size={100} />
            <div>
              <div className="text-xs text-slate-500 font-medium mb-1 uppercase tracking-wide">AI Governance Risk Score</div>
              <div className="text-3xl font-bold text-white">{ai_governance_risk_score}<span className="text-slate-500 text-lg">/100</span></div>
              <RiskBadge level={ai_risk_level} className="mt-1" />
              <p className="text-slate-500 text-xs mt-1">AI Risk Estimate — Simulated Data</p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-blue-400 font-medium mb-2 flex items-center gap-1">
              <Zap size={12} />
              AI SITUATION SUMMARY
            </div>
            <div className="space-y-2">
              {ai_situation_summary?.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="text-blue-400 mt-0.5">▸</span>
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KPICard title="Total Mines" value={total_mines} icon={Mountain} color="blue" />
        <KPICard title="Active Mines" value={active_mines} icon={Activity} color="green" />
        <KPICard title="Compliance %" value={`${overall_compliance}%`} icon={ShieldCheck} color={overall_compliance > 75 ? 'green' : 'amber'} />
        <KPICard title="High Risk Mines" value={high_risk_mines} icon={AlertTriangle} color="red" />
        <KPICard title="Critical Violations" value={critical_violations} icon={Bell} color="red" />
        <KPICard title="Open Actions" value={open_corrective_actions} icon={CheckSquare} color="amber" />
      </div>

      {/* Risk category cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Safety Risk', value: safety_risk, icon: AlertTriangle },
          { label: 'Environmental Risk', value: environmental_risk, icon: Wind },
          { label: 'Contractor Risk', value: contractor_risk, icon: Truck },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-4 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              value === 'HIGH' ? 'bg-red-500/10 text-red-400' :
              value === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400' :
              'bg-green-500/10 text-green-400'
            }`}>
              <Icon size={22} />
            </div>
            <div>
              <div className="text-slate-400 text-xs font-medium">{label}</div>
              <RiskBadge level={value} className="mt-1" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Compliance Trend */}
        <SectionCard title="Compliance Trend" subtitle="Last 6 months" className="md:col-span-2">
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <AreaChart data={compliance_trend}>
                <defs>
                  <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis domain={[40, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="compliance" stroke="#3b82f6" fill="url(#compGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Risk Distribution */}
        <SectionCard title="Mine Risk Distribution">
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={risk_distribution} dataKey="count" nameKey="level" cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4}>
                  {risk_distribution?.map((entry, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
                <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* Mine Risk Summary */}
      <SectionCard
        title="Mine Risk Summary"
        subtitle="Sorted by AI risk score"
        action={<AITag>AI Ranked</AITag>}
      >
        <div className="space-y-3">
          {mine_risk_summary?.map((mine) => (
            <div
              key={mine.name}
              className="flex items-center gap-4 p-3 rounded-lg bg-[#111d3d] hover:bg-[#1a2847] cursor-pointer transition-colors group"
              onClick={() => navigate('/mines')}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-slate-200 text-sm font-medium truncate">{mine.name}</span>
                  <RiskBadge level={mine.risk_level} />
                </div>
                <div className="mt-1 h-1.5 bg-[#1e3a5f] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${mine.ai_risk_score}%`,
                      backgroundColor: RISK_COLORS[mine.risk_level] || '#ef4444'
                    }}
                  />
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-white font-bold text-sm">{mine.ai_risk_score}</div>
                <div className="text-slate-500 text-xs">Risk Score</div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-blue-400 font-bold text-sm">{mine.compliance_score}%</div>
                <div className="text-slate-500 text-xs">Compliance</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
