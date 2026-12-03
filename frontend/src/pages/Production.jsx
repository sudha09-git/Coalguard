import { useEffect, useState } from 'react'
import { productionAPI, minesAPI } from '../services/api'
import { LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts'
import { TrendingDown, AlertTriangle } from 'lucide-react'

export default function Production() {
  const [summary, setSummary] = useState(null)
  const [records, setRecords] = useState([])
  const [mines, setMines] = useState([])
  const [selectedMine, setSelectedMine] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([productionAPI.getSummary(), productionAPI.getAll({ days: 30 }), minesAPI.getAll()])
      .then(([s, r, m]) => { setSummary(s.data); setRecords(r.data); setMines(m.data) })
      .catch(() => setError('Failed to load production data'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (selectedMine) {
      productionAPI.getAll({ mine_id: selectedMine, days: 30 })
        .then(res => setRecords(res.data))
        .catch(() => {})
    }
  }, [selectedMine])

  if (loading) return <LoadingPage />

  const chartData = records.slice(0, 30).reverse().map(r => ({
    date: new Date(r.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    actual: r.actual_production_mt,
    target: r.target_production_mt,
    anomaly: r.is_anomaly,
  }))

  const anomalies = records.filter(r => r.is_anomaly)

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Production Governance" subtitle="Production monitoring with anomaly detection" badge={<AITag>Anomaly Detection</AITag>} />
      {error && <ErrorBanner message={error} />}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Actual (MT)', value: summary.total_actual_mt?.toLocaleString(), color: 'text-blue-400' },
            { label: 'Target (MT)', value: summary.total_target_mt?.toLocaleString(), color: 'text-slate-300' },
            { label: 'Achievement', value: `${summary.achievement_pct}%`, color: summary.achievement_pct >= 90 ? 'text-green-400' : 'text-amber-400' },
            { label: 'Anomalies', value: summary.anomalies, color: 'text-red-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        <select value={selectedMine} onChange={e => setSelectedMine(e.target.value)} className="input-field w-48">
          <option value="">All Mines</option>
          {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      <SectionCard title="Production vs Target — Last 30 Days" badge={<AITag>Trend Analysis</AITag>}>
        <div style={{ height: 280 }}>
          <ResponsiveContainer>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 9 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8, color: '#f1f5f9' }} />
              <Legend formatter={v => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
              <Line type="monotone" dataKey="actual" stroke="#3b82f6" strokeWidth={2} dot={false} name="Actual" />
              <Line type="monotone" dataKey="target" stroke="#64748b" strokeWidth={1} strokeDasharray="5 5" dot={false} name="Target" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      {anomalies.length > 0 && (
        <SectionCard title="Production Anomalies Detected" badge={<AITag>AI Alert</AITag>}>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {anomalies.slice(0, 20).map(a => (
              <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <AlertTriangle size={14} className="text-red-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-sm text-slate-200">
                    Deviation: <span className={a.deviation_pct < 0 ? 'text-red-400' : 'text-amber-400'}>{a.deviation_pct}%</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(a.date).toLocaleDateString('en-IN')} · Actual: {a.actual_production_mt} MT · Target: {a.target_production_mt} MT
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  )
}
