import { useEffect, useState } from 'react'
import { inspectionsAPI } from '../services/api'
import { RiskBadge, StatusBadge, LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { CheckCircle, Clock, AlertTriangle, Search } from 'lucide-react'

export default function Inspections() {
  const [inspections, setInspections] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    Promise.all([inspectionsAPI.getAll(), inspectionsAPI.getSummary()])
      .then(([i, s]) => { setInspections(i.data); setSummary(s.data) })
      .catch(() => setError('Failed to load inspections'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = inspections.filter(i =>
    !filter || i.title.toLowerCase().includes(filter.toLowerCase()) || i.inspector_name.toLowerCase().includes(filter.toLowerCase())
  )

  if (loading) return <LoadingPage />

  const chartData = [
    { name: 'Scheduled', count: summary?.scheduled || 0, color: '#3b82f6' },
    { name: 'In Progress', count: summary?.in_progress || 0, color: '#f59e0b' },
    { name: 'Completed', count: summary?.completed || 0, color: '#22c55e' },
  ]

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Inspection & Audit Management" subtitle="Schedule, conduct, and track mine inspections" />
      {error && <ErrorBanner message={error} />}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Inspections', value: summary.total, color: 'text-blue-400' },
            { label: 'Completed', value: summary.completed, color: 'text-green-400' },
            { label: 'Total Findings', value: summary.total_findings, color: 'text-amber-400' },
            { label: 'Critical Findings', value: summary.critical_findings, color: 'text-red-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SectionCard title="Inspection Status" className="md:col-span-1">
          <div style={{ height: 160 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} width={70} />
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <div className="md:col-span-2 space-y-4">
          <div className="flex gap-2">
            <input type="search" placeholder="Search inspections..." value={filter} onChange={e => setFilter(e.target.value)} className="input-field w-48" />
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filtered.slice(0, 30).map(insp => (
              <div key={insp.id} className="card p-4 hover:bg-[#111d3d] transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-slate-200 text-sm font-medium truncate">{insp.title}</h3>
                      <StatusBadge status={insp.status} />
                    </div>
                    <div className="text-slate-500 text-xs mt-1">
                      Inspector: {insp.inspector_name} · {new Date(insp.scheduled_date).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-white text-sm font-bold">{insp.findings_count}</div>
                    <div className="text-slate-500 text-xs">Findings</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-red-400 text-sm font-bold">{insp.critical_findings}</div>
                    <div className="text-slate-500 text-xs">Critical</div>
                  </div>
                </div>
                {insp.score && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-[#1e3a5f] rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: `${insp.score}%` }} />
                    </div>
                    <span className="text-green-400 text-xs">{Math.round(insp.score)}%</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
