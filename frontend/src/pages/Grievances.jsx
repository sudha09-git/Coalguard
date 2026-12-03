import { useEffect, useState } from 'react'
import { grievancesAPI, minesAPI } from '../services/api'
import { RiskBadge, StatusBadge, LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag, Modal } from '../components/UI'
import { MessageSquare, Plus } from 'lucide-react'

export default function Grievances() {
  const [grievances, setGrievances] = useState([])
  const [mines, setMines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ mine_id: '', category: 'Safety', description: '', submitted_by: '', priority: 'MEDIUM' })
  const [submitting, setSubmitting] = useState(false)
  const [filter, setFilter] = useState({ status: '', category: '' })

  useEffect(() => {
    Promise.all([grievancesAPI.getAll(), minesAPI.getAll()])
      .then(([g, m]) => { setGrievances(g.data); setMines(m.data) })
      .catch(() => setError('Failed to load grievances'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.mine_id) return
    setSubmitting(true)
    try {
      const res = await grievancesAPI.create({ ...form, mine_id: parseInt(form.mine_id) })
      setGrievances(prev => [res.data, ...prev])
      setShowModal(false)
      setForm({ mine_id: '', category: 'Safety', description: '', submitted_by: '', priority: 'MEDIUM' })
    } finally {
      setSubmitting(false)
    }
  }

  const filtered = grievances.filter(g =>
    (!filter.status || g.status === filter.status) &&
    (!filter.category || g.category === filter.category)
  )

  if (loading) return <LoadingPage />

  const cats = ['Safety', 'Environment', 'Labour', 'Contractor', 'Infrastructure', 'Payment', 'Other']

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Grievance Management"
        subtitle="Worker and stakeholder grievance tracking with AI classification"
        badge={<AITag>AI Classified</AITag>}
        actions={
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={14} />
            New Grievance
          </button>
        }
      />
      {error && <ErrorBanner message={error} />}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: grievances.length, color: 'text-blue-400' },
          { label: 'Open', value: grievances.filter(g => g.status === 'OPEN').length, color: 'text-amber-400' },
          { label: 'In Progress', value: grievances.filter(g => g.status === 'IN_PROGRESS').length, color: 'text-blue-400' },
          { label: 'Resolved', value: grievances.filter(g => g.status === 'RESOLVED').length, color: 'text-green-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4 text-center">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-slate-500 text-xs mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <select value={filter.status} onChange={e => setFilter(f => ({...f, status: e.target.value}))} className="input-field w-36">
          <option value="">All Status</option>
          {['OPEN','IN_PROGRESS','RESOLVED','ESCALATED','CLOSED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filter.category} onChange={e => setFilter(f => ({...f, category: e.target.value}))} className="input-field w-36">
          <option value="">All Categories</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <SectionCard title={`Grievances (${filtered.length})`}>
        <div className="space-y-3 max-h-[480px] overflow-y-auto">
          {filtered.map(g => (
            <div key={g.id} className="p-4 rounded-xl bg-[#111d3d] hover:bg-[#1a2847] transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">{g.category}</span>
                    <StatusBadge status={g.status} />
                    <RiskBadge level={g.priority} />
                    {g.ai_category && <AITag>AI: {g.ai_category}</AITag>}
                  </div>
                  <p className="text-slate-300 text-sm mt-2">{g.description}</p>
                  <div className="text-slate-500 text-xs mt-1">
                    By: {g.submitted_by} · SLA: {g.sla_days} days · {new Date(g.created_at).toLocaleDateString('en-IN')}
                  </div>
                  {g.assigned_officer && (
                    <div className="text-slate-500 text-xs">Assigned: {g.assigned_officer}</div>
                  )}
                </div>
                <div className="text-slate-600 text-xs flex-shrink-0">{g.grievance_id}</div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Submit Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Submit New Grievance">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-slate-400 text-xs mb-1.5">Mine</label>
            <select required value={form.mine_id} onChange={e => setForm(f => ({...f, mine_id: e.target.value}))} className="input-field">
              <option value="">Select Mine</option>
              {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Category</label>
              <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))} className="input-field">
                {cats.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">Priority</label>
              <select value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value}))} className="input-field">
                {['LOW','MEDIUM','HIGH','CRITICAL'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-slate-400 text-xs mb-1.5">Submitted By</label>
            <input required value={form.submitted_by} onChange={e => setForm(f => ({...f, submitted_by: e.target.value}))} className="input-field" placeholder="Your name or ID" />
          </div>
          <div>
            <label className="block text-slate-400 text-xs mb-1.5">Description</label>
            <textarea required value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} className="input-field h-24 resize-none" placeholder="Describe the grievance..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Submitting...' : 'Submit Grievance'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
