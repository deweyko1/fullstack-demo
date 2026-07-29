import { useState, forwardRef, useImperativeHandle, useCallback } from 'react'
import type { ToastHandle } from '../App'

interface ToastItem {
  id: number
  message: string
  type: 'success' | 'error' | 'info'
}

const icons: Record<string, string> = { success: '✓', error: '✕', info: 'ℹ' }

const Toast = forwardRef<ToastHandle>(function Toast(_, ref) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  let nextId = 0

  useImperativeHandle(ref, () => ({
    add(message: string, type: 'success' | 'error' | 'info' = 'info', duration = 3000) {
      const id = nextId++
      setToasts(prev => [...prev, { id, message, type }])
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, duration)
    }
  }))

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`toast ${toast.type}`}
          onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
        >
          <span className="toast-icon">{icons[toast.type]}</span>
          <span>{toast.message}</span>
        </div>
      ))}
      <style>{`
        .toast-container {
          position: fixed; top: 20px; right: 20px; z-index: 9999;
          display: flex; flex-direction: column; gap: 8px; pointer-events: none;
        }
        .toast {
          pointer-events: auto; display: flex; align-items: center; gap: 10px;
          padding: 14px 20px; border-radius: 10px; font-size: 0.9rem;
          cursor: pointer; box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          min-width: 280px; backdrop-filter: blur(8px);
          animation: slideIn 0.3s ease;
          color: white;
        }
        .toast.success { background: rgba(0, 220, 130, 0.95); }
        .toast.error { background: rgba(211, 47, 47, 0.95); }
        .toast.info { background: rgba(102, 126, 234, 0.95); }
        .toast-icon { font-weight: bold; font-size: 1.1rem; }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
})

export default Toast
