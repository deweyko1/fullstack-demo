import { useState, useEffect } from 'react'

interface Greeting { id: number; name: string; message: string }

const avatarColors = ['#667eea', '#00dc82', '#ff6b6b', '#ffd93d', '#4d96ff', '#764ba2']
function avatarColor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

interface Props {
  toast: { add: (msg: string, type: 'success' | 'error' | 'info') => void }
  onLog: (text: string) => void
}

export default function GreetingManager({ toast, onLog }: Props) {
  const [greetings, setGreetings] = useState<Greeting[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [sending, setSending] = useState(false)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  async function fetchGreetings() {
    setLoading(true)
    setError(false)
    try {
      const res = await fetch('http://localhost:8080/api/greetings')
      const data: Greeting[] = await res.json()
      setGreetings(data)
      onLog(`Loaded ${data.length} greetings`)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  async function addGreeting(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)

    const optimistic: Greeting = { id: Date.now(), name, message }
    setGreetings(prev => [optimistic, ...prev])

    try {
      await fetch('http://localhost:8080/api/greetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message })
      })
      toast.add(`Greeting from "${name}" saved!`, 'success')
      onLog(`Added greeting from "${name}"`)
      setName('')
      setMessage('')
      await fetchGreetings()
    } catch {
      setGreetings(prev => prev.filter(g => g.id !== optimistic.id))
      toast.add('Failed to save greeting', 'error')
    } finally {
      setSending(false)
    }
  }

  useEffect(() => { fetchGreetings() }, [])

  return (
    <div className="gm">
      <p className="section-desc">These greetings come from the Spring Boot + H2 database. Add your own!</p>

      <form className="add-form" onSubmit={addGreeting}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required maxLength={50} />
        <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Your greeting message" required maxLength={200} />
        <button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Add Greeting'}</button>
      </form>

      {loading && (
        <div className="skeleton-list">
          {[1,2,3].map(i => (
            <div key={i} className="skeleton-item">
              <div className="skeleton-avatar pulse"></div>
              <div className="skeleton-lines">
                <div className="skeleton-line pulse" style={{width:'40%'}}></div>
                <div className="skeleton-line pulse" style={{width:'70%'}}></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="error-msg">
          ⚠️ Failed to load greetings. Is the backend running?
          <button className="retry-btn" onClick={fetchGreetings}>Retry</button>
        </div>
      )}

      {!loading && !error && greetings.length === 0 && (
        <div className="empty-state-gm">
          <div className="empty-icon">💬</div>
          <p className="empty-title">No greetings yet</p>
          <p className="empty-hint">Be the first — fill in the form above and click <strong>Add Greeting</strong>!</p>
        </div>
      )}

      {!loading && !error && greetings.length > 0 && (
        <div className="greeting-list">
          {greetings.map(g => (
            <div key={g.id} className="greeting-item">
              <div className="greeting-avatar" style={{ background: avatarColor(g.name) }}>
                {g.name.charAt(0).toUpperCase()}
              </div>
              <div className="greeting-body">
                <span className="greeting-name">{g.name}</span>
                <span className="greeting-msg">{g.message}</span>
              </div>
              <span className="greeting-id">#{g.id}</span>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .gm { display: flex; flex-direction: column; gap: 20px; }
        .add-form { display: flex; gap: 10px; flex-wrap: wrap; }
        .add-form input {
          flex: 1; min-width: 150px; padding: 12px 14px;
          border: 1px solid var(--border-color); border-radius: 8px;
          background: var(--input-bg); color: var(--text-primary);
          font-size: 0.9rem; outline: none; transition: border-color 0.2s;
        }
        .add-form input:focus { border-color: var(--accent); }

        .skeleton-list { display: flex; flex-direction: column; gap: 8px; }
        .skeleton-item {
          display: flex; align-items: center; gap: 14px; padding: 14px 16px;
          background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px;
        }
        .skeleton-avatar { width: 40px; height: 40px; border-radius: 50%; background: var(--border-color); flex-shrink: 0; }
        .skeleton-lines { flex: 1; display: flex; flex-direction: column; gap: 8px; }
        .skeleton-line { height: 12px; border-radius: 6px; background: var(--border-color); }
        .pulse { animation: pulse 1.5s ease-in-out infinite; }
        @keyframes pulse { 0%,100% { opacity: 0.5; } 50% { opacity: 1; } }

        .error-msg { display: flex; align-items: center; gap: 12px; color: #d32f2f; background: #ffebee; padding: 12px 16px; border-radius: 8px; font-size: 0.9rem; }
        .retry-btn { padding: 6px 16px; font-size: 0.8rem; background: #d32f2f; color: white; border: none; border-radius: 6px; cursor: pointer; }

        .empty-state-gm { text-align: center; padding: 40px 20px; background: var(--card-bg); border: 1px dashed var(--border-color); border-radius: 12px; }
        .empty-icon { font-size: 3rem; margin-bottom: 12px; }
        .empty-title { font-size: 1.1rem; font-weight: 600; color: var(--text-primary); margin: 0 0 6px 0; }
        .empty-hint { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

        .greeting-list { display: flex; flex-direction: column; gap: 8px; }
        .greeting-item {
          display: flex; align-items: center; gap: 14px; padding: 14px 16px;
          background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px;
          transition: all 0.3s;
        }
        .greeting-item:hover { transform: translateX(4px); }
        .greeting-avatar { width: 40px; height: 40px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; flex-shrink: 0; }
        .greeting-body { flex: 1; display: flex; flex-direction: column; gap: 2px; }
        .greeting-name { font-weight: 600; color: var(--text-primary); font-size: 0.95rem; }
        .greeting-msg { color: var(--text-secondary); font-size: 0.85rem; }
        .greeting-id { color: #bbb; font-size: 0.75rem; }
      `}</style>
    </div>
  )
}
