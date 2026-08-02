import { useState, useRef, useCallback } from 'react'
import Toast from './components/Toast'
import ThemeToggle from './components/ThemeToggle'
import Dashboard from './components/Dashboard'
import GreetingManager from './components/GreetingManager'
import TodoList from './components/TodoList'
import CounterWidget from './components/CounterWidget'
import SearchFilter from './components/SearchFilter'
import ProfileForm from './components/ProfileForm'
import LayoutDemo from './components/LayoutDemo'
import FancyDemos from './components/FancyDemos'
import DataGridExamples from './components/DataGridExamples'
import AIChat from './components/AIChat'
import SpikeDashboard from './components/SpikeDashboard'

export type ToastHandle = { add: (message: string, type: 'success' | 'error' | 'info') => void }

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'spike', label: 'Spike', icon: '⚡' },
  { id: 'greetings', label: 'Greetings', icon: '💬' },
  { id: 'todos', label: 'Todos', icon: '✅' },
  { id: 'counter', label: 'Counter', icon: '🔢' },
  { id: 'search', label: 'Search', icon: '🔍' },
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'layout', label: 'Layouts', icon: '📐' },
  { id: 'fancy', label: 'Fancy', icon: '✨' },
  { id: 'datagrid', label: 'Datagrid', icon: '📋' },
  { id: 'aichat', label: 'AI Chat', icon: '🤖' },
] as const

type TabId = typeof tabs[number]['id']

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard')
  const toastRef = useRef<ToastHandle>(null)
  const dashboardRef = useRef<{ addLog: (text: string) => void }>(null)

  const toast = toastRef.current!

  const onLog = useCallback((text: string) => {
    dashboardRef.current?.addLog(text)
  }, [])

  return (
    <div className="app-shell">
      <Toast ref={toastRef} />

      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">React + Spring Boot</h1>
          <span className="app-badge">Fullstack Demo</span>
        </div>
        <div className="header-right">
          <ThemeToggle />
        </div>
      </header>

      <nav className="tab-bar">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </nav>

      <main className="tab-content" key={activeTab}>
        {activeTab === 'dashboard' && <Dashboard ref={dashboardRef} onNavigate={setActiveTab} />}
        {activeTab === 'greetings' && <GreetingManager toast={toast} onLog={onLog} />}
        {activeTab === 'todos' && <TodoList onLog={onLog} />}
        {activeTab === 'counter' && <CounterWidget onLog={onLog} />}
        {activeTab === 'search' && <SearchFilter />}
        {activeTab === 'profile' && <ProfileForm onLog={onLog} />}
        {activeTab === 'layout' && <LayoutDemo />}
        {activeTab === 'fancy' && <FancyDemos />}
        {activeTab === 'spike' && <SpikeDashboard />}
        {activeTab === 'datagrid' && <DataGridExamples />}
        {activeTab === 'aichat' && <AIChat />}
      </main>

      <footer className="app-footer">
        <span>Built with React + Vite + Spring Boot 3 + H2 Database</span>
        <span className="footer-sep">·</span>
        <span>Source available on request</span>
      </footer>

      <style>{`
        .app-shell { min-height: 100vh; display: flex; flex-direction: column; }

        .app-header {
          background: var(--header-gradient);
          padding: 20px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 2px 20px rgba(0,0,0,0.1);
          position: sticky; top: 0; z-index: 100;
        }
        .header-left { display: flex; align-items: center; gap: 12px; }
        .app-title { margin: 0; font-size: 1.4rem; color: white; font-weight: 700; letter-spacing: -0.5px; }
        .app-badge {
          font-size: 0.7rem; padding: 4px 10px;
          background: rgba(255,255,255,0.2); color: white;
          border-radius: 20px; text-transform: uppercase; font-weight: 600;
        }

        .tab-bar {
          display: flex; gap: 2px; padding: 12px 24px 0;
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
          overflow-x: auto;
        }
        .tab-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 12px 20px; font-size: 0.9rem; font-weight: 500;
          background: transparent; color: var(--text-secondary);
          border: none; border-bottom: 2px solid transparent;
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .tab-btn:hover { color: var(--text-primary); background: rgba(0,0,0,0.02); }
        .tab-btn.active { color: var(--accent); border-bottom-color: var(--accent); font-weight: 600; }
        .tab-icon { font-size: 1rem; }

        .tab-content {
          flex: 1; padding: 28px 24px;
          max-width: 900px; width: 100%; margin: 0 auto;
          animation: fadeIn 0.25s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .app-footer {
          text-align: center; padding: 20px; font-size: 0.8rem;
          color: var(--text-secondary); border-top: 1px solid var(--border-color);
          background: var(--bg-secondary);
          display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;
        }
        .footer-sep { opacity: 0.3; }

        .section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 16px 0; }
      `}</style>
    </div>
  )
}
