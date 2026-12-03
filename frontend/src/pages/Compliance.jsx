import { useEffect, useState } from 'react'
import { ShieldCheck, Filter, Upload, CheckCircle } from 'lucide-react'
import { complianceAPI, minesAPI } from '../services/api'
import { RiskBadge, StatusBadge, LoadingPage, ErrorBanner, PageHeader, AITag, SectionCard } from '../components/UI'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

export default function Compliance() {
  const [records, setRecords] = useState([])
  const [summary, setSummary] = useState(null)
  const [mines, setMines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({ mine_id: '', status: '', category: '' })
  const [search, setSearch] = useState('')

  useEffect(() => {
    Promise.all([
      complianceAPI.getAll(),
      complianceAPI.getSummary(),
      minesAPI.getAll(),
    ])
      .then(([r, s, m]) => { setRecords(r.data); setSummary(s.data); setMines(m.data) })
      .catch(() => setError('Failed to load compliance data'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = records.filter(r => {
    const q = search.toLowerCase()
    return (
      (!filters.mine_id || r.mine_id == filters.mine_id) &&
      (!filters.status || r.status === filters.status) &&
      (!filters.category || r.category === filters.category) &&
      (!q || r.regulation.toLowerCase().includes(q) || r.assigned_officer.toLowerCase().includes(q))
    )
  })

  const handleEvidence = async (id) => {
    await complianceAPI.uploadEvidence(id)
    setRecords(prev => prev.map(r => r.id === id ? { ...r, evidence_uploaded: true } : r))
  }

  if (loading) return <LoadingPage />

  const STATUS_COLORS = { COMPLIANT: '#22c55e', DUE_SOON: '#f59e0b', OVERDUE: '#ef4444', CRITICAL: '#dc2626' }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Compliance Intelligence"
        subtitle="AI-prioritized compliance tracking across all mines"
        badge={<AITag>AI Prioritized</AITag>}
      />
      {error && <ErrorBanner message={error} />}

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Compliant', value: summary.compliant, color: 'text-green-400' },
            { label: 'Due Soon', value: summary.due_soon, color: 'text-amber-400' },
            { label: 'Overdue', value: summary.overdue, color: 'text-red-400' },
            { label: 'Critical', value: summary.critical, color: 'text-red-300' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SectionCard title="Status Distribution">
            <div style={{ height: 180 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={[
                    { name: 'Compliant', value: summary.compliant, color: '#22c55e' },
                    { name: 'Due Soon', value: summary.due_soon, color: '#f59e0b' },
                    { name: 'Overdue', value: summary.overdue, color: '#ef4444' },
                    { name: 'Critical', value: summary.critical, color: '#dc2626' },
                  ]} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={75}>
                    {[0,1,2,3].map(i => (
                      <Cell key={i} fill={['#22c55e','#f59e0b','#ef4444','#dc2626'][i]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
          <SectionCard title="By Category">
            <div style={{ height: 180 }}>
              <ResponsiveContainer>
                <BarChart data={summary.by_category}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input type="search" placeholder="Search regulations..." value={search} onChange={e => setSearch(e.target.value)} className="input-field w-48" />
        <select value={filters.status} onChange={e => setFilters(f => ({...f, status: e.target.value}))} className="input-field w-36">
          <option value="">All Status</option>
          <option value="COMPLIANT">Compliant</option>
          <option value="DUE_SOON">Due Soon</option>
          <option value="OVERDUE">Overdue</option>
          <option value="CRITICAL">Critical</option>
        </select>
        <select value={filters.mine_id} onChange={e => setFilters(f => ({...f, mine_id: e.target.value}))} className="input-field w-44">
          <option value="">All Mines</option>
          {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <SectionCard title={`Compliance Records (${filtered.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-[#1e3a5f]/50">
                {['ID','Regulation','Category','Mine','Officer','Due Date','Status','Severity','Evidence','AI Score'].map(h => (
                  <th key={h} className="pb-3 text-slate-500 text-xs font-medium pr-4 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 50).map(r => (
                <tr key={r.id} className="border-b border-[#1e3a5f]/20 hover:bg-[#111d3d] transition-colors">
                  <td className="py-3 text-slate-500 text-xs pr-4">{r.compliance_id}</td>
                  <td className="py-3 pr-4 max-w-[200px]">
                    <div className="text-slate-200 text-xs truncate" title={r.regulation}>{r.regulation}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-400 text-xs whitespace-nowrap">{r.category}</td>
                  <td className="py-3 pr-4 text-slate-400 text-xs whitespace-nowrap">Mine #{r.mine_id}</td>
                  <td className="py-3 pr-4 text-slate-400 text-xs whitespace-nowrap">{r.assigned_officer}</td>
                  <td className="py-3 pr-4 text-slate-400 text-xs whitespace-nowrap">
                    {new Date(r.due_date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-3 pr-4"><StatusBadge status={r.status} /></td>
                  <td className="py-3 pr-4"><RiskBadge level={r.severity} /></td>
                  <td className="py-3 pr-4">
                    {r.evidence_uploaded ? (
                      <span className="flex items-center gap-1 text-green-400 text-xs"><CheckCircle size={12}/>Yes</span>
                    ) : (
                      <button onClick={() => handleEvidence(r.id)} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                        <Upload size={11}/> Upload
                      </button>
                    )}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-1">
                      <div className="w-16 h-1.5 bg-[#1e3a5f] rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${r.ai_priority_score}%` }} />
                      </div>
                      <span className="text-purple-400 text-xs">{Math.round(r.ai_priority_score)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}
