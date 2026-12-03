import { useEffect, useState } from 'react'
import { environmentAPI, minesAPI } from '../services/api'
import { LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Wind, Zap, AlertTriangle } from 'lucide-react'

const PARAM_COLORS = { AQI: '#ef4444', Dust: '#f59e0b', Noise: '#8b5cf6', 'Water Quality': '#3b82f6', Emissions: '#ec4899', Temperature: '#f97316', Groundwater: '#06b6d4' }

export default function Environment() {
  const [envSummary, setEnvSummary] = useState(null)
  const [trendData, setTrendData] = useState([])
  const [selectedParam, setSelectedParam] = useState('AQI')
  const [selectedMine, setSelectedMine] = useState('')
  const [mines, setMines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([environmentAPI.getSummary(), minesAPI.getAll()])
      .then(([s, m]) => { setEnvSummary(s.data); setMines(m.data) })
      .catch(() => setError('Failed to load environmental data'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    environmentAPI.getTrend({ parameter: selectedParam, mine_id: selectedMine || undefined })
      .then(res => {
        // Aggregate by date
        const byDate = {}
        res.data.forEach(r => {
          if (!byDate[r.date]) byDate[r.date] = { date: r.date, value: [], threshold: r.threshold }
          byDate[r.date].value.push(r.value)
        })
        const agg = Object.values(byDate).map(d => ({
          date: d.date.slice(5),
          value: Math.round(d.value.reduce((a, b) => a + b, 0) / d.value.length),
          threshold: d.threshold
        }))
        setTrendData(agg.slice(-30))
      })
      .catch(() => {})
  }, [selectedParam, selectedMine])

  if (loading) return <LoadingPage />

  const statusColor = { NORMAL: 'text-green-400', WARNING: 'text-amber-400', CRITICAL: 'text-red-400' }
  const statusBg = { NORMAL: 'bg-green-500/10 border-green-500/20', WARNING: 'bg-amber-500/10 border-amber-500/20', CRITICAL: 'bg-red-500/10 border-red-500/20' }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Environmental Monitoring" subtitle="AI-powered environmental anomaly detection & trend analysis" badge={<AITag>Anomaly Detection</AITag>} />
      {error && <ErrorBanner message={error} />}

      {/* AI Alerts */}
      {envSummary?.ai_alerts?.length > 0 && (
        <div className="space-y-2">
          {envSummary.ai_alerts.map((alert, i) => (
            <div key={i} className={`px-4 py-3 rounded-lg border flex items-start gap-3 ${alert.severity === 'CRITICAL' ? 'bg-red-500/10 border-red-500/20' : 'bg-amber-500/10 border-amber-500/20'}`}>
              <Zap size={14} className={alert.severity === 'CRITICAL' ? 'text-red-400 flex-shrink-0 mt-0.5' : 'text-amber-400 flex-shrink-0 mt-0.5'} />
              <div>
                <div className="text-sm font-medium text-white">{alert.message}</div>
                <div className="text-xs text-slate-400 mt-0.5">{alert.recommendation}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Parameter cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {envSummary?.parameters?.map(p => (
          <div
            key={p.parameter}
            className={`card p-3 cursor-pointer transition-all border ${selectedParam === p.parameter ? 'border-blue-500/50' : ''} ${statusBg[p.status]}`}
            onClick={() => setSelectedParam(p.parameter)}
          >
            <div className="text-xs text-slate-500 mb-1">{p.parameter}</div>
            <div className={`text-lg font-bold ${statusColor[p.status]}`}>{p.latest}</div>
            <div className="text-slate-600 text-xs">{p.unit}</div>
            <div className="text-slate-500 text-xs mt-1">Threshold: {p.threshold}</div>
            {p.anomaly_count > 0 && (
              <div className="text-red-400 text-xs font-medium mt-1">{p.anomaly_count} anomalies</div>
            )}
          </div>
        ))}
      </div>

      {/* Trend chart */}
      <SectionCard
        title={`${selectedParam} Trend — Last 30 Days`}
        badge={<AITag>AI Monitored</AITag>}
        action={
          <select value={selectedMine} onChange={e => setSelectedMine(e.target.value)} className="input-field w-40">
            <option value="">All Mines</option>
            {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        }
      >
        <div style={{ height: 250 }}>
          <ResponsiveContainer>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
              {trendData[0]?.threshold && (
                <ReferenceLine y={trendData[0].threshold} stroke="#ef4444" strokeDasharray="5 5" label={{ value: 'Threshold', fill: '#ef4444', fontSize: 10 }} />
              )}
              <Line
                type="monotone"
                dataKey="value"
                stroke={PARAM_COLORS[selectedParam] || '#3b82f6'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      {/* Label */}
      <div className="text-center text-slate-600 text-xs">{envSummary?.label}</div>
    </div>
  )
}
