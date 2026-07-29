import { useState, useEffect, forwardRef, useImperativeHandle } from 'react'

interface Stat {
  icon: string; label: string; value: number | string; color: string
}
interface LogItem {
  id: number; time: string; text: string
}

interface Props {
  onNavigate: (tab: string) => void
}

const tabGuide = [
  { id: 'greetings', icon: '💬', label: 'Greetings (DB)' },
  { id: 'todos', icon: '✅', label: 'Todos (local)' },
  { id: 'counter', icon: '🔢', label: 'Counter' },
  { id: 'search', icon: '🔍', label: 'Search' },
  { id: 'profile', icon: '👤', label: 'Profile Form' },
  { id: 'layout', icon: '📐', label: 'Layouts' },
]

const Dashboard = forwardRef<{ addLog: (text: string) => void; updateStat: (idx: number, val: number | string) => void }, Props>(
  function Dashboard(_, ref) {
    const [stats, setStats] = useState<Stat[]>([
      { icon: '💬', label: 'Greetings', value: 0, color: '#667eea' },
      { icon: '✅', label: 'Todos', value: 0, color: '#00dc82' },
      { icon: '🔢', label: 'Counter', value: 0, color: '#ff6b6b' },
      { icon: '⏱️', label: 'Uptime', value: '0s', color: '#ffd93d' },
    ])
    const [logs, setLogs] = useState<LogItem[]>([])
    let logId = 0
    const startTime = Date.now()

    useImperativeHandle(ref, () => ({
      addLog(text: string) {
        const now = new Date()
        const time = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds())
        setLogs(prev => [{ id: logId++, time, text }, ...prev].slice(0, 20))
      },
      updateStat(idx: number, val: number | string) {
        setStats(prev => prev.map((s, i) => i === idx ? { ...s, value: val } : s))
      }
    }))

    function pad(n: number) { return n.toString().padStart(2, '0') }

    useEffect(() => {
      const interval = setInterval(() => {
        const sec = Math.floor((Date.now() - startTime) / 1000)
        const m = Math.floor(sec / 60)
        const s = sec % 60
        setStats(prev => prev.map((st, i) => i === 3 ? { ...st, value: m > 0 ? `${m}m ${s}s` : `${s}s` } : st))
      }, 1000)
      return () => clearInterval(interval)
    }, [])

    return (
      <div className="dashboard-section">
        <div className="welcome-card">
          <div className="welcome-icon">👋</div>
          <div className="welcome-text">
            <h2>Welcome to the Fullstack Demo</h2>
            <p>Explore each tab to see React + Spring Boot + H2 in action.</p>
            <div className="welcome-tabs">
              {tabGuide.map(t => (
                <button key={t.id} className="welcome-tab-chip" onClick={() => props.onNavigate(t.id)}>
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                  <span className="chip-arrow">→</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map(stat => (
            <div key={stat.label} className="stat-card">
              <div className="stat-icon" style={{ background: stat.color }}>{stat.icon}</div>
              <div className="stat-info">
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="activity-section">
          <h3>Recent Activity</h3>
          {logs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p className="empty-title">No activity yet</p>
              <p className="empty-hint">Go to <strong>Greetings</strong>, <strong>Todos</strong>, or <strong>Counter</strong> to start logging!</p>
            </div>
          ) : (
            <div className="activity-list">
              {logs.map(log => (
                <div key={log.id} className="activity-item">
                  <span className="activity-time">{log.time}</span>
                  <span className="activity-desc">{log.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <style>{`
          .dashboard-section { display: flex; flex-direction: column; gap: 24px; }

          .welcome-card {
            display: flex; gap: 20px; align-items: flex-start; padding: 24px;
            background: linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08));
            border: 1px solid rgba(102,126,234,0.2); border-radius: 14px;
          }
          .welcome-icon { font-size: 2.5rem; flex-shrink: 0; }
          .welcome-text h2 { margin: 0 0 4px 0; color: var(--text-primary); font-size: 1.2rem; }
          .welcome-text > p { margin: 0 0 16px 0; color: var(--text-secondary); font-size: 0.9rem; }
          .welcome-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
          .welcome-tab-chip {
            display: inline-flex; align-items: center; gap: 6px;
            padding: 6px 14px 6px 10px; background: var(--card-bg);
            border: 1px solid var(--border-color); border-radius: 20px;
            font-size: 0.8rem; color: var(--text-secondary); cursor: pointer;
            transition: all 0.2s;
          }
          .welcome-tab-chip:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
          .chip-arrow { font-size: 0.7rem; opacity: 0; transition: opacity 0.2s; }
          .welcome-tab-chip:hover .chip-arrow { opacity: 1; }

          .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
          .stat-card {
            display: flex; align-items: center; gap: 16px; padding: 20px;
            background: var(--card-bg); border-radius: 12px;
            border: 1px solid var(--border-color); transition: all 0.3s;
          }
          .stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
          .stat-icon {
            width: 48px; height: 48px; border-radius: 12px;
            display: flex; align-items: center; justify-content: center; font-size: 1.4rem;
          }
          .stat-info { display: flex; flex-direction: column; gap: 2px; }
          .stat-value { font-size: 1.4rem; font-weight: 700; color: var(--text-primary); }
          .stat-label { font-size: 0.8rem; color: var(--text-secondary); }

          .activity-section h3 { margin: 0 0 12px 0; color: var(--text-primary); }
          .activity-list { display: flex; flex-direction: column; gap: 6px; }
          .activity-item {
            display: flex; gap: 12px; padding: 8px 12px;
            background: var(--card-bg); border-radius: 8px; border: 1px solid var(--border-color);
            font-size: 0.85rem;
          }
          .activity-time { color: var(--accent); font-weight: 600; white-space: nowrap; }
          .activity-desc { color: var(--text-secondary); }

          .empty-state { text-align: center; padding: 32px 20px; background: var(--card-bg); border: 1px dashed var(--border-color); border-radius: 12px; }
          .empty-icon { font-size: 2.5rem; margin-bottom: 8px; }
          .empty-title { font-size: 1rem; font-weight: 600; color: var(--text-primary); margin: 0 0 4px 0; }
          .empty-hint { color: var(--text-secondary); font-size: 0.85rem; margin: 0; }
        `}</style>
      </div>
    )
  }
)

export default Dashboard
