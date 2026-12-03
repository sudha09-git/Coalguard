import { useEffect, useState } from 'react'
import { alertsAPI } from '../services/api'
import { RiskBadge, LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { Bell, CheckCircle, Eye } from 'lucide-react'
import clsx from 'clsx'

const ALERT_COLORS = {
  CRITICAL: 'bg-red-500/10 border-red-500/30 text-red-400',
  HIGH: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
  MEDIUM: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  INFO: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState({ type: '', resolved: false })

  useEffect(() => {
    alertsAPI.getAll({ resolved: false })
      .then(res => setAlerts(res.data))
      .catch(() => setError('Failed to load alerts'))
      .finally(() => setLoading(false))
  }, [])

  const handleAck = async (id) => {
    await alertsAPI.acknowledge(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
  }

  const handleResolve = async (id) => {
    await alertsAPI.resolve(id)
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  const filtered = alerts.filter(a => !filter.type || a.alert_type === filter.type)

  const counts = {
    CRITICAL: alerts.filter(a => a.alert_type === 'CRITICAL').length,
    HIGH: alerts.filter(a => a.alert_type === 'HIGH').length,
    MEDIUM: alerts.filter(a => a.alert_type === 'MEDIUM').length,
    INFO: alerts.filter(a => a.alert_type === 'INFO').length,
  }

  if (loading) return <LoadingPage />

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Alert Center" subtitle="Centralized AI governance alert management" badge={<AITag>AI Monitored</AITag>} />
      {error && <ErrorBanner message={error} />}

      {/* Alert type counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(counts).map(([type, count]) => (
          <button
            key={type}
            onClick={() => setFilter(f => ({ ...f, type: f.type === type ? '' : type }))}
            className={clsx(
              'card p-4 text-center transition-all',
              filter.type === type ? 'border-blue-500/50' : ''
            )}
          >
            <div className={`text-2xl font-bold ${
              type === 'CRITICAL' ? 'text-red-400' :
              type === 'HIGH' ? 'text-orange-400' :
              type === 'MEDIUM' ? 'text-amber-400' : 'text-blue-400'
            }`}>{count}</div>
            <div className="text-slate-500 text-xs mt-1">{type}</div>
          </button>
        ))}
      </div>

      <SectionCard title={`Active Alerts (${filtered.length})`}>
        <div className="space-y-3 max-h-[560px] overflow-y-auto">
          {filtered.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <Bell size={32} className="mx-auto mb-3 opacity-50" />
              <p>No alerts matching current filter</p>
            </div>
          )}
          {filtered.map(alert => (
            <div key={alert.id} className={clsx('p-4 rounded-xl border', ALERT_COLORS[alert.alert_type] || ALERT_COLORS.INFO)}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-semibold text-white">{alert.title}</span>
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium border', ALERT_COLORS[alert.alert_type])}>
                      {alert.alert_type}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#111d3d] text-slate-400 border border-[#1e3a5f]">{alert.category}</span>
                    {alert.acknowledged && <span className="text-xs text-green-400">✓ Acknowledged</span>}
                  </div>
                  <p className="text-sm text-slate-300">{alert.message}</p>
                  <div className="text-xs text-slate-500 mt-1">
                    {new Date(alert.created_at).toLocaleString('en-IN')}
                    {alert.assigned_to && ` · Assigned: ${alert.assigned_to}`}
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 flex-shrink-0">
                  {!alert.acknowledged && (
                    <button onClick={() => handleAck(alert.id)} className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
                      <Eye size={10} /> Ack
                    </button>
                  )}
                  <button onClick={() => handleResolve(alert.id)} className="btn-primary text-xs px-2 py-1 flex items-center gap-1">
                    <CheckCircle size={10} /> Resolve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
