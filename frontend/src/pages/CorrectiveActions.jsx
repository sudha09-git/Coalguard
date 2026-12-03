import { useEffect, useState } from 'react'
import { actionsAPI, minesAPI } from '../services/api'
import { RiskBadge, StatusBadge, LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { CheckSquare, Clock, AlertTriangle, Zap } from 'lucide-react'

export default function CorrectiveActions() {
  const [actions, setActions] = useState([])
  const [summary, setSummary] = useState(null)
  const [mines, setMines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState({ status: '', priority: '', mine_id: '' })

  useEffect(() => {
    Promise.all([actionsAPI.getAll(), actionsAPI.getSummary(), minesAPI.getAll()])
      .then(([a, s, m]) => { setActions(a.data); setSummary(s.data); setMines(m.data) })
      .catch(() => setError('Failed to load corrective actions'))
      .finally(() => setLoading(false))
  }, [])

  const handleUpdateStatus = async (id, status) => {
    await actionsAPI.updateStatus(id, status)
    setActions(prev => prev.map(a => a.id === id ? { ...a, status } : a))
  }

  const now = new Date()
  const filtered = actions.filter(a =>
    (!filter.status || a.status === filter.status) &&
    (!filter.priority || a.priority === filter.priority) &&
    (!filter.mine_id || a.mine_id == filter.mine_id)
  )

  const overdue = filtered.filter(a =>
    ['OPEN','IN_PROGRESS'].includes(a.status) && new Date(a.deadline) < now
  )
  const other = filtered.filter(a => !overdue.find(o => o.id === a.id))

  if (loading) return <LoadingPage />

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Corrective Action Management" subtitle="AI-recommended corrective workflow tracking" badge={<AITag>Corrective Copilot</AITag>} />
      {error && <ErrorBanner message={error} />}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total', value: summary.total, color: 'text-blue-400' },
            { label: 'Open', value: summary.open, color: 'text-amber-400' },
            { label: 'In Progress', value: summary.in_progress, color: 'text-blue-400' },
            { label: 'Overdue', value: summary.overdue, color: 'text-red-400' },
            { label: 'Completed', value: summary.completed, color: 'text-green-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={filter.status} onChange={e => setFilter(f => ({...f, status: e.target.value}))} className="input-field w-40">
          <option value="">All Status</option>
          {['OPEN','IN_PROGRESS','PENDING_VERIFICATION','COMPLETED','OVERDUE'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filter.priority} onChange={e => setFilter(f => ({...f, priority: e.target.value}))} className="input-field w-36">
          <option value="">All Priority</option>
          {['LOW','MEDIUM','HIGH','CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={filter.mine_id} onChange={e => setFilter(f => ({...f, mine_id: e.target.value}))} className="input-field w-44">
          <option value="">All Mines</option>
          {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      {/* Overdue */}
      {overdue.length > 0 && (
        <SectionCard title={`⚠ Overdue Actions (${overdue.length})`}>
          <div className="space-y-3">
            {overdue.map(a => <ActionCard key={a.id} action={a} overdue onUpdate={handleUpdateStatus} />)}
          </div>
        </SectionCard>
      )}

      {/* Other */}
      <SectionCard title={`Corrective Actions (${other.length})`}>
        <div className="space-y-3 max-h-[480px] overflow-y-auto">
          {other.map(a => <ActionCard key={a.id} action={a} onUpdate={handleUpdateStatus} />)}
        </div>
      </SectionCard>
    </div>
  )
}

function ActionCard({ action: a, overdue, onUpdate }) {
  const daysLeft = Math.round((new Date(a.deadline) - new Date()) / (1000 * 60 * 60 * 24))

  return (
    <div className={`p-4 rounded-xl border transition-colors ${overdue ? 'bg-red-500/10 border-red-500/20' : 'bg-[#111d3d] border-[#1e3a5f]/30 hover:bg-[#1a2847]'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-slate-200 text-sm font-semibold">{a.title}</h3>
            <RiskBadge level={a.priority} />
            <StatusBadge status={a.status} />
          </div>
          <p className="text-slate-400 text-xs">{a.description}</p>
          <div className="text-slate-500 text-xs mt-1">
            {a.assigned_to} · {a.department} · Deadline: {new Date(a.deadline).toLocaleDateString('en-IN')}
            {overdue && <span className="text-red-400 font-medium"> ({Math.abs(daysLeft)}d overdue)</span>}
            {!overdue && daysLeft >= 0 && <span className="text-amber-400"> ({daysLeft}d remaining)</span>}
          </div>
          {a.ai_recommendation && (
            <div className="mt-2 flex items-start gap-1.5">
              <Zap size={11} className="text-purple-400 flex-shrink-0 mt-0.5" />
              <span className="text-purple-400 text-xs">{a.ai_recommendation}</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1 flex-shrink-0">
          {a.status === 'OPEN' && (
            <button onClick={() => onUpdate(a.id, 'IN_PROGRESS')} className="btn-secondary text-xs px-2 py-1">Start</button>
          )}
          {a.status === 'IN_PROGRESS' && (
            <button onClick={() => onUpdate(a.id, 'PENDING_VERIFICATION')} className="btn-secondary text-xs px-2 py-1">Submit</button>
          )}
          {a.status === 'PENDING_VERIFICATION' && (
            <button onClick={() => onUpdate(a.id, 'COMPLETED')} className="btn-primary text-xs px-2 py-1">Verify</button>
          )}
        </div>
      </div>
    </div>
  )
}
