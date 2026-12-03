import { useEffect, useState } from 'react'
import { contractorsAPI } from '../services/api'
import { RiskBadge, LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag, ScoreGauge } from '../components/UI'
import { Truck } from 'lucide-react'

export default function Contractors() {
  const [contractors, setContractors] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [riskFilter, setRiskFilter] = useState('')

  useEffect(() => {
    Promise.all([contractorsAPI.getAll(), contractorsAPI.getSummary()])
      .then(([c, s]) => { setContractors(c.data); setSummary(s.data) })
      .catch(() => setError('Failed to load contractors'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = contractors.filter(c => !riskFilter || c.risk_level === riskFilter)

  if (loading) return <LoadingPage />

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Contractor Governance" subtitle="Contractor risk intelligence & compliance tracking" badge={<AITag>AI Risk Score</AITag>} />
      {error && <ErrorBanner message={error} />}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Contractors', value: summary.total, color: 'text-blue-400' },
            { label: 'Active', value: summary.active, color: 'text-green-400' },
            { label: 'High Risk', value: summary.high_risk, color: 'text-red-400' },
            { label: 'Total Violations', value: summary.total_violations, color: 'text-amber-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <select value={riskFilter} onChange={e => setRiskFilter(e.target.value)} className="input-field w-40">
          <option value="">All Risk Levels</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(c => (
          <div key={c.id} className="card card-hover p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold text-sm">{c.name}</span>
                  <RiskBadge level={c.risk_level} />
                </div>
                <div className="text-slate-500 text-xs mt-0.5">{c.contract_type} · {c.contract_status}</div>
              </div>
              <ScoreGauge score={c.risk_score} size={56} />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <div className="text-slate-500 text-xs">Workforce</div>
                <div className="text-white font-bold">{c.workforce_count}</div>
              </div>
              <div>
                <div className="text-slate-500 text-xs">Violations</div>
                <div className="text-red-400 font-bold">{c.violations_count}</div>
              </div>
            </div>

            <div className="space-y-2">
              {[
                { label: 'Safety Compliance', value: c.safety_compliance, color: '#22c55e' },
                { label: 'Training Compliance', value: c.training_compliance, color: '#3b82f6' },
                { label: 'Attendance Rate', value: c.attendance_rate, color: '#f59e0b' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="text-slate-500 text-xs w-28 flex-shrink-0">{label}</span>
                  <div className="flex-1 h-1.5 bg-[#1e3a5f] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
                  </div>
                  <span className="text-slate-300 text-xs w-8 text-right">{Math.round(value)}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
