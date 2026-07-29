import { useState, useEffect } from 'react'

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  return (
    <button
      className="theme-toggle"
      onClick={() => setIsDark(d => !d)}
      title={isDark ? 'Switch to Light' : 'Switch to Dark'}
    >
      <span>{isDark ? '☀️' : '🌙'}</span>
      <span>{isDark ? 'Light' : 'Dark'}</span>
      <style>{`
        .theme-toggle {
          display: flex; align-items: center; gap: 6px;
          padding: 8px 16px; border: 2px solid var(--border-color);
          border-radius: 20px; background: var(--card-bg);
          color: var(--text-primary); cursor: pointer;
          font-size: 0.85rem; transition: all 0.3s;
        }
        .theme-toggle:hover { border-color: var(--accent); transform: scale(1.05); }
        .theme-toggle:focus-visible { outline: 2px solid white; outline-offset: 2px; }
      `}</style>
    </button>
  )
}
