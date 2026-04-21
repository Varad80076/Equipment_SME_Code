import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const API_URL = '/api/echo'

function extractFinalText(data) {
  try {
    let result = data
    if (result?.body) {
      result = typeof result.body === 'string' ? JSON.parse(result.body) : result.body
    }
    let text = result?.response ?? result
    if (typeof text === 'string') {
      try { const p = JSON.parse(text); if (typeof p === 'string') text = p } catch { }
    }
    return String(text)
  } catch { return String(data) }
}

function cleanText(t) {
  return t.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim()
}

function TypingDots() {
  return (
    <div className="flex gap-1.5 items-center">
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 8, height: 8, borderRadius: '50%', background: '#6b7280',
          display: 'inline-block',
          animation: `typingBounce 1.2s ${i * 0.18}s infinite`
        }} />
      ))}
    </div>
  )
}

export default function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'
  }, [input])

  const send = async (promptText) => {
    const prompt = (promptText ?? input).trim()
    if (!prompt || loading) return
    setMessages(prev => [...prev, { role: 'user', content: prompt }])
    setHistory(prev => [prompt.slice(0, 55), ...prev].slice(0, 15))
    setInput('')
    setLoading(true)
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: prompt }),
      })
      if (!res.ok) throw new Error(`Status ${res.status}`)
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.result }])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: `**Error:** ${e.message}` }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#212121', fontFamily: "'Inter',sans-serif", color: '#ececec' }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: sidebarOpen ? 260 : 0,
        minWidth: sidebarOpen ? 260 : 0,
        overflow: 'hidden',
        transition: 'width 0.25s, min-width 0.25s',
        background: '#171717',
        borderRight: '1px solid #2a2a2a',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}>
        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 16px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>⚡</span>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 18, whiteSpace: 'nowrap' }}>VertaxSnow AI</span>
          </div>
          <button onClick={() => setSidebarOpen(false)}
            style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 18, padding: '2px 6px' }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>«</button>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: '#2a2a2a', margin: '0 16px 12px' }} />

        {/* History label */}
        <div style={{ padding: '0 16px 8px', fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Recent History
        </div>

        {/* History items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 12px' }}>
          {history.length === 0
            ? <div style={{ color: '#4b5563', fontSize: 13, padding: '8px 10px' }}>No recent history yet</div>
            : history.map((h, i) => (
              <div key={i} onClick={() => { setInput(h); textareaRef.current?.focus() }}
                style={{
                  padding: '10px 12px', borderRadius: 10, margin: '4px 0',
                  fontSize: 14, color: '#ececec', cursor: 'pointer',
                  background: '#212121', border: '1px solid #2a2a2a',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#2a2a2a'}
                onMouseLeave={e => e.currentTarget.style.background = '#212121'}>
                {h}
              </div>
            ))
          }
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

        {/* Top bar */}
        <div style={{
          height: 56, display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 20px', background: '#0b1220',
          borderBottom: '1px solid #1f2937', flexShrink: 0,
        }}>
          {!sidebarOpen && (
            <button onClick={() => setSidebarOpen(true)}
              style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: 20, padding: '4px 6px' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}>☰</button>
          )}
          <span style={{ fontSize: 20 }}>⚡</span>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>VertaxSnow AI Assistant</span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              fontSize: 12, padding: '4px 12px', borderRadius: 999,
              background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', color: '#fb923c'
            }}>varad</span>
          </div>
        </div>

        {/* Chat area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 0' }}>
          <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Welcome */}
            {messages.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>⚡</div>
                <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 700, marginBottom: 10 }}>VertaxSnow AI Assistant</h2>
                <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.6, maxWidth: 380 }}>
                  Enterprise AI-Powered Expert System for Predictive Maintenance &amp; Downtime Reduction
                </p>
              </div>
            )}

            {/* Messages */}
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-start' }}>

                {m.role === 'assistant' && (
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#f97316,#fb923c)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, flexShrink: 0, marginTop: 2,
                  }}>⚡</div>
                )}

                <div style={m.role === 'user' ? {
                  maxWidth: '72%', padding: '12px 16px',
                  background: '#2d2d2d', border: '1px solid #3a3a3a',
                  borderRadius: 18, borderBottomRightRadius: 6,
                  fontSize: 15, color: '#e5e7eb', lineHeight: 1.6, wordBreak: 'break-word',
                } : {
                  flex: 1, minWidth: 0, overflow: 'hidden', padding: '14px 18px',
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 18, borderBottomLeftRadius: 6,
                  fontSize: 15, color: '#d1d5db', lineHeight: 1.6, wordBreak: 'break-word',
                }}>
                  {m.role === 'assistant' ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                      p: ({ children }) => <p style={{ marginBottom: 8, color: '#d1d5db' }}>{children}</p>,
                      h1: ({ children }) => <h1 style={{ fontSize: 20, fontWeight: 700, color: '#fff', margin: '16px 0 8px' }}>{children}</h1>,
                      h2: ({ children }) => <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', margin: '12px 0 6px' }}>{children}</h2>,
                      h3: ({ children }) => <h3 style={{ fontSize: 15, fontWeight: 600, color: '#fb923c', margin: '10px 0 4px' }}>{children}</h3>,
                      ul: ({ children }) => <ul style={{ paddingLeft: 20, margin: '8px 0' }}>{children}</ul>,
                      ol: ({ children }) => <ol style={{ paddingLeft: 20, margin: '8px 0' }}>{children}</ol>,
                      li: ({ children }) => <li style={{ color: '#9ca3af', marginBottom: 4 }}>{children}</li>,
                      strong: ({ children }) => <strong style={{ color: '#fff', fontWeight: 600 }}>{children}</strong>,
                      code: ({ inline, children }) => inline
                        ? <code style={{ background: 'rgba(249,115,22,0.1)', color: '#fb923c', padding: '2px 6px', borderRadius: 4, fontSize: 13, fontFamily: 'monospace' }}>{children}</code>
                        : <code style={{ color: '#9ca3af', fontSize: 13, fontFamily: 'monospace' }}>{children}</code>,
                      pre: ({ children }) => (
                        <pre style={{
                          background: '#161616', border: '1px solid #2a2a2a',
                          borderRadius: 12, padding: 16,
                          overflowX: 'auto', overflowY: 'auto',
                          maxHeight: 320, margin: '10px 0', fontSize: 13,
                          whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                          maxWidth: '100%',
                        }}>{children}</pre>
                      ),
                    }}>
                      {m.content}
                    </ReactMarkdown>
                  ) : m.content}
                </div>
              </div>
            ))}

            {/* Typing */}
            {loading && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#f97316,#fb923c)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>⚡</div>
                <div style={{ padding: '14px 18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, borderBottomLeftRadius: 6 }}>
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* Input bar */}
        <div style={{ flexShrink: 0, padding: '12px 24px 20px', background: '#212121', borderTop: '1px solid #2a2a2a' }}>
          <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <div style={{
              display: 'flex', alignItems: 'flex-end', gap: 12,
              background: '#2d2d2d', border: '1px solid #3a3a3a',
              borderRadius: 16, padding: '10px 14px',
            }}>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Message VertaxSnow AI..."
                rows={1}
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: '#e5e7eb', fontSize: 15, resize: 'none', maxHeight: 160,
                  overflowY: 'auto', lineHeight: 1.5, fontFamily: 'inherit',
                  caretColor: '#f97316', height: '29px',
                }}
              />
              <button onClick={() => send()} disabled={!input.trim() || loading}
                style={{
                  width: 36, height: 36, borderRadius: 10, border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                  flexShrink: 0, transition: 'all 0.2s',
                  background: input.trim() && !loading ? 'linear-gradient(135deg,#f97316,#fb923c)' : '#333',
                  color: input.trim() && !loading ? '#fff' : '#4b5563',
                  boxShadow: input.trim() && !loading ? '0 0 14px rgba(249,115,22,0.35)' : 'none',
                }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 19V5M5 12l7-7 7 7" />
                </svg>
              </button>
            </div>
            <p style={{ textAlign: 'center', fontSize: 12, color: '#374151', marginTop: 8 }}>
              VertaxSnow AI can make mistakes. Please verify critical responses.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
