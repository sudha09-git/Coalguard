import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mountain, MapPin, Users, AlertTriangle, Search, Filter } from 'lucide-react'
import { minesAPI } from '../services/api'
import { RiskBadge, ScoreGauge, LoadingPage, ErrorBanner, PageHeader, AITag } from '../components/UI'

export default function Mines() {
  const [mines, setMines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    minesAPI.getAll()
      .then(res => setMines(res.data))
      .catch(() => setError('Failed to load mines'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = mines.filter(m => {
    const matchName = m.name.toLowerCase().includes(filter.toLowerCase()) || m.location.toLowerCase().includes(filter.toLowerCase())
    const matchRisk = !riskFilter || m.risk_level === riskFilter
    return matchName && matchRisk
  })

  if (loading) return <LoadingPage />

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Mine Intelligence"
        subtitle="Real-time AI governance overview for all mine operations"
        badge={<AITag>AI Ranked by Risk</AITag>}
        actions={
          <div className="flex items-center gap-2">
            <input
              type="search"
              placeholder="Search mines..."
              value={filter}
              onChange={e => setFilter(e.target.value)}
              className="input-field w-40"
            />
            <select
              value={riskFilter}
              onChange={e => setRiskFilter(e.target.value)}
              className="input-field w-36"
            >
              <option value="">All Risk Levels</option>
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map(mine => (
          <div
            key={mine.id}
            className="card card-hover p-5 cursor-pointer"
            onClick={() => navigate(`/mines/${mine.id}`)}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-semibold text-base">{mine.name}</h3>
                  <RiskBadge level={mine.risk_level} />
                </div>
                <div className="flex items-center gap-1 text-slate-500 text-xs mt-1">
                  <MapPin size={11} />
                  {mine.location}
                </div>
              </div>
              <ScoreGauge score={mine.ai_risk_score} size={64} />
            </div>

            {/* Mine type & ID */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">{mine.mine_type}</span>
              <span className="text-slate-600 text-xs">{mine.mine_id}</span>
            </div>

            {/* Score bars */}
            <div className="space-y-2 mb-4">
              {[
                { label: 'Compliance', value: mine.compliance_score, color: '#3b82f6' },
                { label: 'Safety', value: mine.safety_score, color: '#22c55e' },
                { label: 'Environmental', value: mine.environmental_score, color: '#8b5cf6' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="text-slate-500 text-xs w-24 flex-shrink-0">{label}</span>
                  <div className="flex-1 h-1.5 bg-[#1e3a5f] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
                  </div>
                  <span className="text-slate-300 text-xs w-10 text-right">{value}%</span>
                </div>
              ))}
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#1e3a5f]/50">
              <div className="text-center">
                <div className="text-white font-bold text-sm">{mine.current_workforce?.toLocaleString()}</div>
                <div className="text-slate-500 text-xs">Workers</div>
              </div>
              <div className="text-center">
                <div className="text-red-400 font-bold text-sm">{mine.open_violations}</div>
                <div className="text-slate-500 text-xs">Violations</div>
              </div>
              <div className="text-center">
                <div className="text-amber-400 font-bold text-sm">{mine.pending_actions}</div>
                <div className="text-slate-500 text-xs">Actions</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
