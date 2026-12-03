import { useState } from 'react'
import { aiAPI, minesAPI } from '../services/api'
import { LoadingPage, ErrorBanner, PageHeader, SectionCard, AITag } from '../components/UI'
import { Zap, Send, Book, Database } from 'lucide-react'
import { useEffect } from 'react'

const SUGGESTED_QUERIES = [
  "What compliance actions are pending for Gevra Mine?",
  "Why is Singrauli Mine high risk?",
  "Which inspections are overdue?",
  "What evidence is required for compliance items?",
  "Summarize overdue corrective actions.",
  "List environmental anomalies detected.",
]

export default function KnowledgeAssistant() {
  const [question, setQuestion] = useState('')
  const [selectedMine, setSelectedMine] = useState('')
  const [mines, setMines] = useState([])
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      answer: "Hello! I'm CoalGuard AI's Regulatory Knowledge Assistant. I can help you understand compliance status, identify risks, and answer governance questions about your mine operations.\n\nAll responses are grounded in your operational data. Ask me anything about compliance, inspections, safety, or risk.",
      sources: ['CoalGuard AI Knowledge Base'],
      confidence: 1.0,
    }
  ])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    minesAPI.getAll().then(res => setMines(res.data)).catch(() => {})
  }, [])

  const handleSend = async (q) => {
    const query = q || question
    if (!query.trim()) return
    setQuestion('')

    setMessages(prev => [...prev, { role: 'user', question: query }])
    setLoading(true)

    try {
      const res = await aiAPI.queryKnowledge(query, selectedMine ? parseInt(selectedMine) : undefined)
      setMessages(prev => [...prev, { role: 'assistant', ...res.data }])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        answer: 'Unable to process your query. Please check that the backend server is running.',
        sources: [],
        confidence: 0,
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
      <PageHeader
        title="Regulatory Knowledge Assistant"
        subtitle="RAG-powered AI assistant grounded in mine governance data"
        badge={<AITag>IBM Granite · RAG</AITag>}
      />

      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="flex items-center gap-3">
          <select value={selectedMine} onChange={e => setSelectedMine(e.target.value)} className="input-field w-52">
            <option value="">All Mines (Org-wide)</option>
            {mines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <span className="text-slate-500 text-xs">Context: {selectedMine ? mines.find(m => m.id == selectedMine)?.name : 'Organization'}</span>
        </div>

        {/* Suggested queries */}
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUERIES.map(q => (
            <button
              key={q}
              onClick={() => handleSend(q)}
              className="text-xs px-3 py-1.5 rounded-full bg-[#111d3d] border border-[#1e3a5f] text-slate-400 hover:text-slate-200 hover:border-blue-500/40 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat */}
        <SectionCard title="AI Knowledge Session" className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 max-h-[400px] mb-4">
            {messages.map((msg, i) => (
              <div key={i}>
                {msg.role === 'user' ? (
                  <div className="flex justify-end">
                    <div className="max-w-[80%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-blue-600 text-white text-sm">
                      {msg.question}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <Zap size={12} className="text-white" />
                    </div>
                    <div className="flex-1 max-w-[90%]">
                      <div className="card p-4">
                        <pre className="text-slate-200 text-sm whitespace-pre-wrap font-sans">{msg.answer}</pre>
                        {msg.sources?.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-[#1e3a5f]/50">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Database size={10} className="text-slate-500" />
                              <span className="text-slate-500 text-xs font-medium">SOURCES</span>
                            </div>
                            {msg.sources.map((s, j) => (
                              <div key={j} className="flex items-center gap-1 text-slate-500 text-xs">
                                <span className="text-blue-500">•</span> {s}
                              </div>
                            ))}
                          </div>
                        )}
                        {msg.confidence !== undefined && (
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex-1 h-1 bg-[#1e3a5f] rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${msg.confidence * 100}%` }} />
                            </div>
                            <span className="text-slate-500 text-xs">{Math.round(msg.confidence * 100)}% confidence</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Zap size={12} className="text-white" />
                </div>
                <div className="card px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex gap-3">
            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              className="input-field flex-1"
              placeholder="Ask about compliance, risks, inspections, or regulations..."
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !question.trim()}
              className="btn-primary px-4 flex items-center gap-2 disabled:opacity-50"
            >
              <Send size={14} />
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
