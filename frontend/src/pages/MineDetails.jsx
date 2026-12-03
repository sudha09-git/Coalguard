import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Zap, Activity } from 'lucide-react'
import { minesAPI, complianceAPI, aiAPI } from '../services/api'
import { RiskBadge, ScoreGauge, LoadingPage, ErrorBanner, AITag, SectionCard, RiskMeter } from '../components/UI'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'

export default function MineDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [risk, setRisk] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      minesAPI.getSummary(id),
      minesAPI.getRiskScore(id),
      minesAPI.getComplianceForecast(id),
    ])
      .then(([s, r, f]) => {
        setSummary(s.data)
        setRisk(r.data)
        setForecast(f.data)
      })
      .catch(() => setError('Failed to load mine details'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingPage />
  if (error) return <ErrorBanner message={error} />
  if (!summary) return null

  const { mine, overdue_compliance, overdue_actions, total_inspections, unresolved_safety, active_alerts } = summary

  const radarData = [
    { subject: 'Compliance', value: mine.compliance_score },
    { subject: 'Safety', value: mine.safety_score },
    { subject: 'Environmental', value: mine.environmental_score },
    { subject: 'Inspection', value: mine.inspection_score || 75 },
    { subject: 'Operations', value: 100 - (risk?.operational_risk || 20) },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Back + header */}
      <div>
        <button onClick={() => navigate('/mines')} className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm mb-4 transition-colors">
          <ArrowLeft size={14} />
          Back to Mines
        </button>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-white">{mine.name}</h1>
              <RiskBadge level={mine.risk_level} />
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">{mine.mine_type}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-500 text-xs mt-1">
              <MapPin size={11} />
              {mine.location}
            </div>
          </div>
          <AITag>AI Mine Command Center</AITag>
        </div>
      </div>

      {/* AI Risk breakdown */}
      {risk && (
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap size={14} className="text-blue-400" />
            <h2 className="text-sm font-semibold text-slate-200">AI Risk Analysis</h2>
            <span className="text-xs text-slate-500">— {risk.label}</span>
          </div>
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex items-center gap-4">
              <ScoreGauge score={risk.ai_risk_score} size={90} />
              <div>
                <div className="text-2xl font-bold text-white">{risk.ai_risk_score}<span className="text-slate-500 text-base">/100</span></div>
                <RiskBadge level={risk.risk_level} />
                <div className="text-xs text-slate-500 mt-1">AI Risk Estimate</div>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-3">
              {[
                { label: 'Compliance Risk', value: risk.compliance_risk },
                { label: 'Safety Risk', value: risk.safety_risk },
                { label: 'Environmental Risk', value: risk.environmental_risk },
                { label: 'Contractor Risk', value: risk.contractor_risk },
                { label: 'Operational Risk', value: risk.operational_risk },
              ].map(({ label, value }) => (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-slate-300 font-medium">{value}</span>
                  </div>
                  <RiskMeter score={value} />
                </div>
              ))}
            </div>
          </div>

          {risk.contributing_factors?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#1e3a5f]/50">
              <div className="text-xs text-slate-500 mb-2 font-medium">TOP CONTRIBUTING FACTORS</div>
              <div className="flex flex-wrap gap-2">
                {risk.contributing_factors.map((f, i) => (
                  <span key={i} className="text-xs px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                    {i + 1}. {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {risk.recommended_action && (
            <div className="mt-3 px-4 py-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="text-xs text-blue-400 font-medium mb-1">AI RECOMMENDED ACTION</div>
              <p className="text-slate-300 text-sm">{risk.recommended_action}</p>
            </div>
          )}
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Overdue Compliance', value: overdue_compliance, color: 'text-red-400' },
          { label: 'Overdue Actions', value: overdue_actions, color: 'text-red-400' },
          { label: 'Total Inspections', value: total_inspections, color: 'text-blue-400' },
          { label: 'Unresolved Safety', value: unresolved_safety, color: 'text-amber-400' },
          { label: 'Active Alerts', value: active_alerts, color: 'text-orange-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4 text-center">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-slate-500 text-xs mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Radar + Forecast */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Radar chart */}
        <SectionCard title="Performance Radar" subtitle="Multi-dimensional mine health">
          <div style={{ height: 250 }}>
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e3a5f" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* Compliance Forecast */}
        <SectionCard title="Compliance Risk Forecast" badge={<AITag>Predictive</AITag>}>
          <div className="space-y-3">
            {forecast?.predictions?.slice(0, 6).map((p, i) => (
              <div key={i} className="p-3 rounded-lg bg-[#111d3d]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-slate-200 text-xs font-medium">{p.category}</span>
                  <RiskBadge level={p.risk_level} />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex-1 h-1 bg-[#1e3a5f] rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 rounded-full" style={{ width: `${p.escalation_probability}%` }} />
                  </div>
                  <span className="text-amber-400 text-xs font-bold">{p.escalation_probability}%</span>
                </div>
                {p.primary_drivers?.length > 0 && (
                  <div className="text-slate-500 text-xs">{p.primary_drivers[0]}</div>
                )}
              </div>
            ))}
            {!forecast?.predictions?.length && (
              <p className="text-slate-500 text-sm text-center py-4">No risk predictions available</p>
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
