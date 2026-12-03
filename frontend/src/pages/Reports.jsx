import { useState } from 'react'
import { aiAPI, minesAPI } from '../services/api'
import { LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { FileText, Download, RefreshCw } from 'lucide-react'
import { useEffect } from 'react'

const REPORT_TYPES = [
  { id: 'executive', label: 'Executive Governance Report', desc: 'High-level org risk summary', icon: '📊' },
  { id: 'compliance', label: 'Compliance Report', desc: 'Detailed compliance status', icon: '✅' },
  { id: 'safety', label: 'Safety Report', desc: 'Safety observations & incidents', icon: '⛑️' },
  { id: 'environmental', label: 'Environmental Report', desc: 'Env. readings & anomalies', icon: '🌿' },
  { id: 'contractor', label: 'Contractor Report', desc: 'Contractor risk & violations', icon: '🏗️' },
  { id: 'daily', label: 'Daily Mine Report', desc: 'Per-mine daily summary', icon: '📅' },
]

export default function Reports() {
  const [mines, setMines] = useState([])
  const [selectedMine, setSelectedMine] = useState('')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [selectedType, setSelectedType] = useState(null)

  useEffect(() => {
    minesAPI.getAll().then(res => setMines(res.data)).catch(() => {})
  }, [])

  const generateReport = async (type) => {
    setSelectedType(type)
    setLoading(true)
    try {
      const res = await aiAPI.generateReport(type, selectedMine || undefined)
      setReport(res.data)
    } catch {
      setReport(null)
    } finally {
      setLoading(false)
    }
  }

  const handlePrintDownload = () => {
    if (!report) return
    const content = `
COALGUARD AI — ${report.report_type.toUpperCase()} REPORT
Generated: ${new Date(report.generated_at).toLocaleString('en-IN')}
${report.label}

EXECUTIVE SUMMARY
${report.executive_summary}

KEY RISKS
${report.key_risks?.map((r, i) => `${i+1}. ${r}`).join('\n')}

AI INSIGHTS
${report.ai_insights?.map((i, j) => `${j+1}. ${i}`).join('\n')}

RECOMMENDED ACTIONS
${report.recommended_actions?.map((a, k) => `${k+1}. ${a}`).join('\n')}

MINES SUMMARY
${report.mines_summary?.map(m => `${m.name}: Compliance ${m.compliance}% | Safety ${m.safety}% | AI Risk ${m.ai_score}/100 (${m.risk})`).join('\n')}
    `.trim()

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `coalguard-${report.report_type}-report-${new Date().toISOString().slice(0,10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="AI Report Generator" subtitle="Generate AI-powered governance reports" badge={<AITag>AI Generated</AITag>} />

      <div className="flex items-center gap-3 mb-2">
        <select value={selectedMine} onChange={e => setSelectedMine(e.target.value)} className="input-field w-52">
          <option value="">All Mines</option>
          {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {REPORT_TYPES.map(rt => (
          <button
            key={rt.id}
            onClick={() => generateReport(rt.id)}
            disabled={loading}
            className={`card card-hover p-5 text-left transition-all ${selectedType === rt.id ? 'border-blue-500/50' : ''}`}
          >
            <div className="text-2xl mb-3">{rt.icon}</div>
            <h3 className="text-white font-semibold text-sm mb-1">{rt.label}</h3>
            <p className="text-slate-500 text-xs">{rt.desc}</p>
            {loading && selectedType === rt.id && (
              <div className="mt-2 text-blue-400 text-xs flex items-center gap-1">
                <RefreshCw size={10} className="animate-spin" /> Generating...
              </div>
            )}
          </button>
        ))}
      </div>

      {report && (
        <SectionCard
          title={`${report.report_type.charAt(0).toUpperCase() + report.report_type.slice(1)} Report`}
          action={
            <button onClick={handlePrintDownload} className="btn-secondary flex items-center gap-2 text-sm">
              <Download size={14} /> Download
            </button>
          }
        >
          <div className="space-y-4">
            <div className="text-xs text-slate-500">
              Generated: {new Date(report.generated_at).toLocaleString('en-IN')} · {report.label}
            </div>

            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="text-xs text-blue-400 font-medium mb-1">EXECUTIVE SUMMARY</div>
              <p className="text-slate-300 text-sm">{report.executive_summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-red-400 font-medium mb-2">KEY RISKS</div>
                <ul className="space-y-1">
                  {report.key_risks?.map((r, i) => (
                    <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                      <span className="text-red-400">▸</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs text-amber-400 font-medium mb-2">RECOMMENDED ACTIONS</div>
                <ul className="space-y-1">
                  {report.recommended_actions?.map((a, i) => (
                    <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                      <span className="text-amber-400">▸</span>{a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="text-xs text-purple-400 font-medium mb-2">AI INSIGHTS</div>
              <ul className="space-y-1">
                {report.ai_insights?.map((insight, i) => (
                  <li key={i} className="text-slate-300 text-sm flex items-start gap-2">
                    <span className="text-purple-400">⚡</span>{insight}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs text-slate-500 font-medium mb-2">MINES SUMMARY</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#1e3a5f]/50">
                      {['Mine', 'Compliance %', 'Safety %', 'AI Risk', 'Risk Level'].map(h => (
                        <th key={h} className="pb-2 text-slate-500 text-left pr-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.mines_summary?.map(m => (
                      <tr key={m.name} className="border-b border-[#1e3a5f]/20">
                        <td className="py-2 text-slate-200 pr-4">{m.name}</td>
                        <td className="py-2 text-blue-400 pr-4">{m.compliance}%</td>
                        <td className="py-2 text-green-400 pr-4">{m.safety}%</td>
                        <td className="py-2 text-white pr-4">{m.ai_score}</td>
                        <td className="py-2"><span className={`font-semibold ${m.risk === 'CRITICAL' ? 'text-red-300' : m.risk === 'HIGH' ? 'text-red-400' : m.risk === 'MEDIUM' ? 'text-amber-400' : 'text-green-400'}`}>{m.risk}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </SectionCard>
      )}
    </div>
  )
}
