import { useEffect, useState } from 'react'
import { safetyAPI } from '../services/api'
import { RiskBadge, LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { AlertTriangle, Zap } from 'lucide-react'

export default function Safety() {
  const [obs, setObs] = useState([])
  const [summary, setSummary] = useState(null)
  const [hotspots, setHotspots] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    Promise.all([
      safetyAPI.getAll({ resolved: false }),
      safetyAPI.getSummary(),
      safetyAPI.getHotspots(),
    ])
      .then(([o, s, h]) => { setObs(o.data); setSummary(s.data); setHotspots(h.data) })
      .catch(() => setError('Failed to load safety data'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingPage />

  const filtered = obs.filter(o => !filter || o.observation_type === filter)

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Safety Intelligence" subtitle="AI-powered safety monitoring & hotspot detection" badge={<AITag>AI Hotspot Detection</AITag>} />
      {error && <ErrorBanner message={error} />}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Obs.', value: summary.total, color: 'text-blue-400' },
            { label: 'Unresolved', value: summary.unresolved, color: 'text-red-400' },
            { label: 'Critical', value: summary.critical, color: 'text-red-300' },
            { label: 'Near Misses', value: summary.near_misses, color: 'text-amber-400' },
            { label: 'Incidents', value: summary.incidents, color: 'text-red-400' },
            { label: 'PPE Violations', value: summary.ppe_violations, color: 'text-orange-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* AI Hotspots */}
        <SectionCard title="AI Safety Hotspots" badge={<AITag>AI Detected</AITag>}>
          <div className="space-y-3">
            {hotspots.length === 0 && <p className="text-slate-500 text-sm text-center py-4">No hotspots detected</p>}
            {hotspots.map((h, i) => (
              <div key={i} className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <Zap size={12} className="text-red-400" />
                    <span className="text-slate-200 text-sm font-medium">{h.zone}</span>
                  </div>
                  <RiskBadge level={h.max_severity} />
                </div>
                <div className="text-slate-500 text-xs mb-2">{h.count} observation(s) · Mine #{h.mine_id}</div>
                <div className="text-blue-400 text-xs">{h.recommendation}</div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Charts */}
        <SectionCard title="By Type" className="md:col-span-1">
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={summary?.by_type || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis type="category" dataKey="type" tick={{ fill: '#64748b', fontSize: 10 }} width={90} />
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
                <Bar dataKey="count" fill="#f59e0b" radius={[0,3,3,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="By Severity">
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={summary?.by_severity || []} dataKey="count" nameKey="severity" cx="50%" cy="50%" innerRadius={55} outerRadius={80}>
                  {(summary?.by_severity || []).map((_, i) => (
                    <Cell key={i} fill={['#22c55e','#f59e0b','#ef4444','#dc2626'][i % 4]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* Observations list */}
      <SectionCard title={`Unresolved Safety Observations (${filtered.length})`}>
        <div className="flex gap-3 mb-4">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="input-field w-40">
            <option value="">All Types</option>
            {['Near Miss','Incident','Hazard','PPE Violation','Safety Observation','Equipment Defect'].map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {filtered.slice(0, 50).map(o => (
            <div key={o.id} className="flex items-start gap-3 p-3 rounded-lg bg-[#111d3d] hover:bg-[#1a2847] transition-colors">
              <AlertTriangle size={14} className={o.severity === 'CRITICAL' ? 'text-red-400' : o.severity === 'HIGH' ? 'text-orange-400' : 'text-amber-400'} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-slate-200 text-xs font-medium">{o.observation_type}</span>
                  <RiskBadge level={o.severity} />
                  {o.ai_hotspot_flag && <AITag>Hotspot</AITag>}
                </div>
                <div className="text-slate-400 text-xs mt-0.5">{o.description}</div>
                <div className="text-slate-600 text-xs mt-0.5">Zone: {o.zone} · By: {o.reported_by}</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
