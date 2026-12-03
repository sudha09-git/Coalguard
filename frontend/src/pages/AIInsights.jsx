import { useEffect, useState } from 'react'
import { Brain, Zap, Activity } from 'lucide-react'
import { aiAPI, minesAPI } from '../services/api'
import { RiskBadge, ScoreGauge, LoadingPage, ErrorBanner, PageHeader, AITag, SectionCard, RiskMeter } from '../components/UI'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'

export default function AIInsights() {
  const [orgRisk, setOrgRisk] = useState(null)
  const [insights, setInsights] = useState([])
  const [agents, setAgents] = useState([])
  const [mines, setMines] = useState([])
  const [selectedMine, setSelectedMine] = useState(null)
  const [mineRisk, setMineRisk] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      aiAPI.getOrgRisk(),
      aiAPI.getInsights(),
      aiAPI.getAgentStatus(),
      minesAPI.getAll(),
    ])
      .then(([o, i, a, m]) => { setOrgRisk(o.data); setInsights(i.data); setAgents(a.data.agents); setMines(m.data) })
      .catch(() => setError('Failed to load AI insights'))
      .finally(() => setLoading(false))
  }, [])

  const loadMineRisk = async (mineId) => {
    setSelectedMine(mineId)
    const res = await aiAPI.getMineRisk(mineId)
    setMineRisk(res.data)
  }

  if (loading) return <LoadingPage />

  const radarData = orgRisk?.mine_risk_breakdown?.slice(0, 6).map(m => ({
    subject: m.mine_name.replace(' Mine', ''),
    score: m.score,
  })) || []

  const agentStatusColor = { ACTIVE: 'text-green-400 bg-green-500/10', IDLE: 'text-slate-400 bg-slate-500/10' }

  return (
    <div className="p-6 space-y-6">
      <PageHeader title="AI Risk Engine" subtitle="Multi-agent governance intelligence & explainable AI insights" badge={<AITag>IBM Granite Architecture</AITag>} />
      {error && <ErrorBanner message={error} />}

      {/* Org Risk */}
      {orgRisk && (
        <div className="card p-6 bg-gradient-to-br from-[#0d1530] to-[#111d3d]">
          <div className="flex flex-col md:flex-row items-start gap-6">
            <div className="flex items-center gap-4">
              <ScoreGauge score={orgRisk.ai_governance_risk_score} size={96} />
              <div>
                <div className="text-xs text-slate-500 font-medium mb-1">ORGANIZATION AI GOVERNANCE RISK</div>
                <div className="text-3xl font-bold text-white">{orgRisk.ai_governance_risk_score}<span className="text-slate-500 text-lg">/100</span></div>
                <RiskBadge level={orgRisk.risk_level} className="mt-1" />
                <p className="text-slate-600 text-xs mt-1">{orgRisk.label}</p>
              </div>
            </div>
            <div className="flex-1">
              <div className="text-xs text-blue-400 font-medium mb-2 flex items-center gap-1"><Zap size={12} />AI SITUATION SUMMARY</div>
              {orgRisk.ai_situation_summary?.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-slate-300 mb-1">
                  <span className="text-blue-400">▸</span>{s}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mine selector + risk */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SectionCard title="Mine Risk Breakdown" className="md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <select className="input-field w-48" onChange={e => e.target.value && loadMineRisk(e.target.value)}>
              <option value="">Select Mine for Details</option>
              {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          {mineRisk ? (
            <div className="space-y-3">
              <div className="flex items-center gap-4 mb-3">
                <ScoreGauge score={mineRisk.ai_risk_score} size={72} />
                <div>
                  <div className="text-xl font-bold text-white">{mineRisk.ai_risk_score}/100</div>
                  <RiskBadge level={mineRisk.risk_level} />
                  <div className="text-slate-500 text-xs mt-1">Confidence: {Math.round(mineRisk.confidence * 100)}%</div>
                </div>
              </div>
              {[
                ['Compliance Risk', mineRisk.compliance_risk],
                ['Safety Risk', mineRisk.safety_risk],
                ['Environmental Risk', mineRisk.environmental_risk],
                ['Contractor Risk', mineRisk.contractor_risk],
                ['Operational Risk', mineRisk.operational_risk],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-slate-300">{value}</span>
                  </div>
                  <RiskMeter score={value} />
                </div>
              ))}
              {mineRisk.contributing_factors?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#1e3a5f]/50">
                  <div className="text-xs text-slate-500 mb-2">CONTRIBUTING FACTORS</div>
                  <div className="space-y-1">
                    {mineRisk.contributing_factors.map((f, i) => (
                      <div key={i} className="text-xs text-red-400 flex items-start gap-1">
                        <span>{i+1}.</span><span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {mineRisk.recommended_action && (
                <div className="mt-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm text-slate-300">
                  <div className="text-xs text-blue-400 font-medium mb-1">AI RECOMMENDATION</div>
                  {mineRisk.recommended_action}
                </div>
              )}
            </div>
          ) : (
            <div style={{ height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={orgRisk?.mine_risk_breakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
                  <XAxis dataKey="mine_name" tick={{ fill: '#64748b', fontSize: 9 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0d1530', border: '1px solid #1e3a5f', borderRadius: 8 }} />
                  <Bar dataKey="score" fill="#ef4444" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </SectionCard>

        <SectionCard title="Multi-Agent Status" badge={<AITag>IBM Architecture</AITag>}>
          <div className="space-y-2">
            {agents?.map((agent) => (
              <div key={agent.name} className="flex items-center justify-between p-2 rounded-lg bg-[#111d3d]">
                <div className="flex-1 min-w-0">
                  <div className="text-slate-200 text-xs font-medium truncate">{agent.name}</div>
                  <div className="text-slate-500 text-xs">{agent.last_run} · {agent.tasks_completed} tasks</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${agentStatusColor[agent.status] || 'text-slate-400'}`}>
                  {agent.status}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* AI Insights */}
      <SectionCard title="AI Governance Insights" badge={<AITag>Explainable AI</AITag>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.slice(0, 6).map(ins => (
            <div key={ins.id} className="p-4 rounded-xl bg-[#111d3d] border border-[#1e3a5f]/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-500 font-medium uppercase">{ins.insight_type}</span>
                {ins.risk_score && <ScoreGauge score={ins.risk_score} size={48} />}
              </div>
              <h3 className="text-slate-200 text-sm font-semibold mb-2">{ins.title}</h3>
              <p className="text-slate-400 text-xs mb-3">{ins.summary}</p>
              {ins.contributing_factors?.length > 0 && (
                <div className="space-y-0.5">
                  {ins.contributing_factors.slice(0, 3).map((f, i) => (
                    <div key={i} className="text-xs text-slate-500">• {f}</div>
                  ))}
                </div>
              )}
              {ins.recommended_action && (
                <div className="mt-2 pt-2 border-t border-[#1e3a5f]/30 text-xs text-blue-400">
                  ⚡ {ins.recommended_action}
                </div>
              )}
              {ins.confidence && (
                <div className="mt-2 text-xs text-slate-600">Confidence: {Math.round(ins.confidence * 100)}%</div>
              )}
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}
