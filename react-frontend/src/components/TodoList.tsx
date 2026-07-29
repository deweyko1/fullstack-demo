import { useState, useEffect } from 'react'

interface Todo {
  id: number; text: string; done: boolean; priority: 'low' | 'medium' | 'high'; createdAt: string
}

const STORAGE_KEY = 'react-demo-todos'

function formatTime() {
  const d = new Date()
  return pad(d.getHours()) + ':' + pad(d.getMinutes())
}
function pad(n: number) { return n.toString().padStart(2, '0') }
function loadTodos(): Todo[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}
function saveTodos(todos: Todo[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

interface Props { onLog: (text: string) => void }

export default function TodoList({ onLog }: Props) {
  const [todos, setTodos] = useState<Todo[]>(loadTodos)
  const [newTodo, setNewTodo] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')

  useEffect(() => { saveTodos(todos) }, [todos])

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.done
    if (filter === 'completed') return t.done
    return true
  })

  const counts = {
    all: todos.length,
    active: todos.filter(t => !t.done).length,
    completed: todos.filter(t => t.done).length,
  }

  function addTodo(e: React.FormEvent) {
    e.preventDefault()
    if (!newTodo.trim()) return
    const todo: Todo = { id: Date.now(), text: newTodo.trim(), done: false, priority, createdAt: formatTime() }
    setTodos(prev => [todo, ...prev])
    onLog(`Added todo: "${todo.text}" (${priority})`)
    setNewTodo('')
  }

  function toggleTodo(id: number) {
    setTodos(prev => prev.map(t => {
      if (t.id !== id) return t
      onLog(t.done ? `Reopened todo: "${t.text}"` : `Completed todo: "${t.text}"`)
      return { ...t, done: !t.done }
    }))
  }

  function deleteTodo(id: number) {
    const t = todos.find(t => t.id === id)
    if (t) onLog(`Deleted todo: "${t.text}"`)
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  function clearCompleted() {
    const c = counts.completed
    setTodos(prev => prev.filter(t => !t.done))
    onLog(`Cleared ${c} completed todos`)
  }

  return (
    <div className="tl">
      <p className="section-desc">Local todo list with persistent storage.</p>

      <form className="add-form-tl" onSubmit={addTodo}>
        <input value={newTodo} onChange={e => setNewTodo(e.target.value)} placeholder="What needs to be done?" required maxLength={100} />
        <select value={priority} onChange={e => setPriority(e.target.value as any)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button type="submit">Add</button>
      </form>

      <div className="filter-bar">
        {(['all', 'active', 'completed'] as const).map(f => (
          <button key={f} className={`filter-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </button>
        ))}
        {counts.completed > 0 && (
          <button className="clear-btn" onClick={clearCompleted}>Clear Done ({counts.completed})</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-tl">
          <div className="empty-icon">{todos.length === 0 ? '📝' : '🔍'}</div>
          <p className="empty-title">{todos.length === 0 ? 'No todos yet' : 'No matching todos'}</p>
          <p className="empty-hint">{todos.length === 0 ? 'Type something above and click "Add"!' : 'Try a different filter.'}</p>
        </div>
      ) : (
        <div className="todo-items">
          {filtered.map(todo => (
            <div key={todo.id} className={`todo-item ${todo.done ? 'completed' : ''} ${todo.priority}`}>
              <label className="checkbox-label">
                <input type="checkbox" checked={todo.done} onChange={() => toggleTodo(todo.id)} />
                <span className="checkmark"></span>
              </label>
              <span className={`todo-text ${todo.done ? 'done' : ''}`} onClick={() => toggleTodo(todo.id)}>{todo.text}</span>
              <span className={`priority-badge ${todo.priority}`}>{todo.priority}</span>
              <span className="todo-time">{todo.createdAt}</span>
              <button className="delete-btn" onClick={() => deleteTodo(todo.id)}>✕</button>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .tl { display: flex; flex-direction: column; gap: 16px; }
        .add-form-tl { display: flex; gap: 10px; flex-wrap: wrap; }
        .add-form-tl input { flex: 1; min-width: 200px; padding: 12px 14px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); color: var(--text-primary); font-size: 0.9rem; outline: none; }
        .add-form-tl input:focus { border-color: var(--accent); }
        .add-form-tl select { padding: 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--input-bg); color: var(--text-primary); font-size: 0.9rem; outline: none; }
        .filter-bar { display: flex; gap: 8px; flex-wrap: wrap; }
        .filter-btn { padding: 6px 16px; font-size: 0.8rem; background: var(--card-bg); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; }
        .filter-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
        .clear-btn { padding: 6px 16px; font-size: 0.8rem; background: rgba(211,47,47,0.1); color: #d32f2f; border: 1px solid #d32f2f; border-radius: 6px; cursor: pointer; margin-left: auto; }
        .clear-btn:hover { background: #d32f2f; color: white; }
        .todo-items { display: flex; flex-direction: column; gap: 6px; }
        .todo-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px; border-left: 4px solid transparent; transition: all 0.3s; }
        .todo-item.high { border-left-color: #d32f2f; }
        .todo-item.medium { border-left-color: #ffd93d; }
        .todo-item.low { border-left-color: #00dc82; }
        .todo-item:hover { transform: translateX(4px); }

        .checkbox-label { position: relative; cursor: pointer; width: 22px; height: 22px; flex-shrink: 0; }
        .checkbox-label input { position: absolute; opacity: 0; }
        .checkmark { position: absolute; top: 0; left: 0; width: 22px; height: 22px; border: 2px solid var(--border-color); border-radius: 6px; transition: all 0.2s; }
        .checkbox-label input:checked ~ .checkmark { background: var(--accent); border-color: var(--accent); }
        .checkmark:after { content: ''; position: absolute; display: none; left: 6px; top: 2px; width: 5px; height: 10px; border: solid white; border-width: 0 2px 2px 0; transform: rotate(45deg); }
        .checkbox-label input:checked ~ .checkmark:after { display: block; }

        .todo-text { flex: 1; cursor: pointer; color: var(--text-primary); font-size: 0.95rem; }
        .todo-text.done { text-decoration: line-through; color: var(--text-secondary); }
        .priority-badge { font-size: 0.7rem; padding: 2px 8px; border-radius: 10px; text-transform: uppercase; font-weight: 600; }
        .priority-badge.high { background: rgba(211,47,47,0.1); color: #d32f2f; }
        .priority-badge.medium { background: rgba(255,217,61,0.2); color: #b8860b; }
        .priority-badge.low { background: rgba(0,220,130,0.15); color: #00a86b; }
        .todo-time { color: #bbb; font-size: 0.75rem; }
        .delete-btn { width: 28px; height: 28px; padding: 0; font-size: 0.8rem; display: flex; align-items: center; justify-content: center; background: transparent; color: #ccc; border: 1px solid #eee; border-radius: 6px; cursor: pointer; }
        .delete-btn:hover { background: #ffebee; color: #d32f2f; border-color: #d32f2f; }

        .empty-state-tl { text-align: center; padding: 40px 20px; }
        .empty-icon { font-size: 2.5rem; margin-bottom: 8px; }
        .empty-title { font-size: 1rem; font-weight: 600; color: var(--text-primary); margin: 0 0 4px 0; }
        .empty-hint { color: var(--text-secondary); font-size: 0.85rem; margin: 0; }

        button:not(.todo-item *) { min-height: 44px; }
      `}</style>
    </div>
  )
}
