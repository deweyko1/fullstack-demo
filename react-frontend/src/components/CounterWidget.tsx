import { useState } from 'react'

interface HistoryEntry { id: number; delta: number; result: number }

interface Props { onLog: (text: string) => void }

export default function CounterWidget({ onLog }: Props) {
  const [count, setCount] = useState(0)
  const [step, setStep] = useState(1)
  const [history, setHistory] = useState<HistoryEntry[]>([])

  function change(delta: number) {
    setCount(c => {
      const next = c + delta
      setHistory(prev => [{ id: Date.now(), delta, result: next }, ...prev].slice(0, 15))
      onLog(`Counter: ${delta > 0 ? '+' : ''}${delta} → ${next}`)
      return next
    })
  }

  function reset() {
    if (count !== 0) onLog(`Counter reset from ${count} to 0`)
    setCount(0)
    setHistory([])
  }

  const color = count > 0 ? '#00dc82' : count < 0 ? '#d32f2f' : 'var(--text-primary)'

  return (
    <div className="cw">
      <p className="section-desc">A reactive counter with step control and history tracking.</p>

      <div className="cw-display" style={{ color }}>
        <span className="cw-value">{count}</span>
      </div>

      <div className="cw-controls">
        <button className="cw-btn" onClick={() => change(-step)} disabled={count <= -100}>−</button>
        <button className="cw-btn reset-btn" onClick={reset}>↺</button>
        <button className="cw-btn" onClick={() => change(step)}>+</button>
      </div>

      <div className="step-control">
        <label>Step size:</label>
        <input type="range" min={1} max={20} value={step} onChange={e => setStep(Number(e.target.value))} />
        <span className="step-value">{step}</span>
      </div>

      <div className="cw-history">
        <h4>History</h4>
        {history.length === 0 ? (
          <div className="empty-state-cw">
            <span className="empty-icon-cw">🕐</span>
            <p>No changes yet. Use the buttons above!</p>
          </div>
        ) : (
          <div className="history-list">
            {history.map((entry, i) => (
              <div key={entry.id} className="history-item">
                <span className="hist-index">{history.length - i}</span>
                <span className={`hist-delta ${entry.delta > 0 ? 'pos' : 'neg'}`}>
                  {entry.delta > 0 ? '+' : ''}{entry.delta}
                </span>
                <span className="hist-result">→ {entry.result}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .cw { display: flex; flex-direction: column; align-items: center; gap: 20px; }
        .cw-display { transition: color 0.3s; }
        .cw-value { font-size: 5rem; font-weight: 800; text-shadow: 0 2px 10px rgba(0,0,0,0.1); font-variant-numeric: tabular-nums; }
        .cw-controls { display: flex; gap: 12px; }
        .cw-btn { width: 56px; height: 56px; border-radius: 50%; font-size: 1.5rem; font-weight: bold; display: flex; align-items: center; justify-content: center; background: var(--card-bg); color: var(--text-primary); border: 2px solid var(--border-color); cursor: pointer; transition: all 0.2s; }
        .cw-btn:hover { border-color: var(--accent); transform: scale(1.1); }
        .cw-btn:disabled { opacity: 0.3; cursor: not-allowed; transform: none; }
        .reset-btn { font-size: 1.2rem; }
        .step-control { display: flex; align-items: center; gap: 12px; width: 100%; max-width: 300px; }
        .step-control label { font-size: 0.85rem; color: var(--text-secondary); }
        .step-control input { flex: 1; accent-color: var(--accent); }
        .step-value { font-weight: 600; color: var(--accent); min-width: 24px; text-align: center; }
        .cw-history { width: 100%; max-width: 320px; }
        .cw-history h4 { margin: 0 0 8px 0; color: var(--text-primary); font-size: 0.9rem; }
        .history-list { display: flex; flex-direction: column; gap: 4px; max-height: 200px; overflow-y: auto; }
        .history-item { display: flex; align-items: center; gap: 10px; padding: 6px 12px; background: var(--card-bg); border-radius: 6px; border: 1px solid var(--border-color); font-size: 0.85rem; }
        .hist-index { color: #bbb; font-size: 0.75rem; min-width: 20px; }
        .hist-delta { font-weight: 600; min-width: 40px; }
        .hist-delta.pos { color: #00dc82; }
        .hist-delta.neg { color: #d32f2f; }
        .hist-result { color: var(--text-secondary); }
        .empty-state-cw { text-align: center; padding: 20px; color: var(--text-secondary); font-size: 0.9rem; }
        .empty-icon-cw { font-size: 1.5rem; display: block; margin-bottom: 6px; }
      `}</style>
    </div>
  )
}
