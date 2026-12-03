import { useEffect, useState } from 'react'
import { workersAPI, minesAPI } from '../services/api'
import { LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { UserCheck, AlertTriangle } from 'lucide-react'

export default function Workers() {
  const [workers, setWorkers] = useState([])
  const [summary, setSummary] = useState(null)
  const [mines, setMines] = useState([])
  const [selectedMine, setSelectedMine] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([workersAPI.getSummary(), minesAPI.getAll()])
      .then(([s, m]) => { setSummary(s.data); setMines(m.data) })
      .catch(() => setError('Failed to load workers'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    workersAPI.getAll({ mine_id: selectedMine || undefined })
      .then(res => setWorkers(res.data))
      .catch(() => {})
  }, [selectedMine])

  if (loading) return <LoadingPage />

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="Worker & Attendance Monitoring" subtitle="Worker governance, certification and attendance tracking" />
      {error && <ErrorBanner message={error} />}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Workers', value: summary.total, color: 'text-blue-400' },
            { label: 'Training Pending', value: summary.training_pending, color: 'text-amber-400' },
            { label: 'Cert Expired', value: summary.cert_expired, color: 'text-red-400' },
            { label: 'Avg Attendance', value: `${summary.avg_attendance}%`, color: 'text-green-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-4 text-center">
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-slate-500 text-xs mt-1">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SectionCard title="By Shift">
          <div style={{ height: 180 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={summary?.by_shift || []} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70}>
                  {(summary?.by_shift || []).map((_, i) => (
                    <Cell key={i} fill={['#3b82f6', '#f59e0b', '#8b5cf6'][i % 3]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="By Department">
          <div style={{ height: 180 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={summary?.by_department || []} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70}>
                  {(summary?.by_department || []).map((_, i) => (
                    <Cell key={i} fill={['#3b82f6','#22c55e','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#f97316'][i % 8]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <div className="space-y-3">
          <div className="flex gap-2">
            <select value={selectedMine} onChange={e => setSelectedMine(e.target.value)} className="input-field w-full">
              <option value="">All Mines</option>
              {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="text-slate-400 text-xs font-medium mb-1">ATTENTION REQUIRED</div>
          {workers.filter(w => !w.training_completed || !w.safety_cert_valid).slice(0, 6).map(w => (
            <div key={w.id} className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
              <AlertTriangle size={12} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-slate-200 text-xs font-medium">{w.name}</div>
                <div className="text-slate-500 text-xs">{w.department} · {w.shift} shift</div>
                <div className="flex gap-2 mt-1">
                  {!w.training_completed && <span className="text-xs text-amber-400">Training pending</span>}
                  {!w.safety_cert_valid && <span className="text-xs text-red-400">Cert expired</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SectionCard title={`Workers (${workers.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e3a5f]/50">
                {['ID', 'Name', 'Department', 'Designation', 'Shift', 'Training', 'Cert', 'Attendance'].map(h => (
                  <th key={h} className="pb-2 text-slate-500 text-xs font-medium text-left pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {workers.slice(0, 50).map(w => (
                <tr key={w.id} className="border-b border-[#1e3a5f]/20 hover:bg-[#111d3d] transition-colors">
                  <td className="py-2.5 text-slate-500 text-xs pr-4">{w.worker_id}</td>
                  <td className="py-2.5 text-slate-200 text-xs pr-4">{w.name}</td>
                  <td className="py-2.5 text-slate-400 text-xs pr-4">{w.department}</td>
                  <td className="py-2.5 text-slate-400 text-xs pr-4">{w.designation}</td>
                  <td className="py-2.5 text-slate-400 text-xs pr-4">{w.shift}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs ${w.training_completed ? 'text-green-400' : 'text-amber-400'}`}>
                      {w.training_completed ? '✓ Done' : '⚠ Pending'}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs ${w.safety_cert_valid ? 'text-green-400' : 'text-red-400'}`}>
                      {w.safety_cert_valid ? '✓ Valid' : '✗ Expired'}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 h-1 bg-[#1e3a5f] rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${w.attendance_rate}%` }} />
                      </div>
                      <span className="text-xs text-slate-400">{w.attendance_rate}%</span>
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
