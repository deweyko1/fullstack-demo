import { useState, useEffect, useMemo } from 'react'

interface Item { id: number; title: string; category: string; rating: number }

const items: Item[] = [
  { id: 1, title: 'Vue.js Basics', category: 'Frontend', rating: 4.8 },
  { id: 2, title: 'Nuxt 3 Deep Dive', category: 'Frontend', rating: 4.9 },
  { id: 3, title: 'Spring Boot REST API', category: 'Backend', rating: 4.7 },
  { id: 4, title: 'Database Design Patterns', category: 'Database', rating: 4.5 },
  { id: 5, title: 'TypeScript Advanced Types', category: 'Language', rating: 4.6 },
  { id: 6, title: 'Docker Containerization', category: 'DevOps', rating: 4.4 },
  { id: 7, title: 'CSS Grid & Flexbox', category: 'Frontend', rating: 4.3 },
  { id: 8, title: 'GraphQL API Design', category: 'Backend', rating: 4.2 },
  { id: 9, title: 'Python Data Science', category: 'Data', rating: 4.1 },
  { id: 10, title: 'Git Advanced Workflows', category: 'DevOps', rating: 4.0 },
  { id: 11, title: 'React Server Components', category: 'Frontend', rating: 4.9 },
  { id: 12, title: 'Kubernetes Orchestration', category: 'DevOps', rating: 4.6 },
]

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export default function SearchFilter() {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [sortBy, setSortBy] = useState<'id' | 'title' | 'rating'>('id')

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  const filtered = useMemo(() => {
    let result = [...items]
    const q = debounced.toLowerCase().trim()
    if (q) {
      result = result.filter(i => i.title.toLowerCase().includes(q) || i.category.toLowerCase().includes(q))
    }
    if (sortBy === 'title') result.sort((a, b) => a.title.localeCompare(b.title))
    else if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)
    return result
  }, [debounced, sortBy])

  function highlight(text: string) {
    if (!debounced.trim()) return text
    const regex = new RegExp(`(${escapeRegExp(debounced.trim())})`, 'gi')
    return text.replace(regex, '<mark class="hl">$1</mark>')
  }

  return (
    <div className="sf">
      <p className="section-desc">Real-time search across a list of sample items with debounced input.</p>

      <div className="search-bar">
        <span>🔍</span>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search items..." />
        {query && <button className="clear-search" onClick={() => setQuery('')}>✕</button>}
      </div>

      <div className="sort-controls">
        {(['id', 'title', 'rating'] as const).map(s => (
          <button key={s} className={`sort-btn${sortBy === s ? ' active' : ''}`} onClick={() => setSortBy(s)}>
            {s === 'id' ? 'Default' : s === 'title' ? 'A-Z' : 'Rating'}
          </button>
        ))}
      </div>

      <div className="results-meta">
        Showing <strong>{filtered.length}</strong> of <strong>{items.length}</strong> items
        {query !== debounced && <span> (debouncing...)</span>}
      </div>

      {filtered.length === 0 && debounced ? (
        <div className="no-results">
          <div className="no-results-icon">🔍</div>
          <p>No results for <strong>"{debounced}"</strong></p>
          <p className="no-results-hint">Try different keywords or check your spelling.</p>
        </div>
      ) : (
        <div className="results-list">
          {filtered.map(item => (
            <div key={item.id} className="result-item">
              <span className="result-index">{item.id}</span>
              <div className="result-content">
                <span className="result-title" dangerouslySetInnerHTML={{ __html: highlight(item.title) }} />
                <span className="result-category">{item.category}</span>
              </div>
              <span className="result-rating">★ {item.rating}</span>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .sf { display: flex; flex-direction: column; gap: 16px; }
        .search-bar { display: flex; align-items: center; gap: 8px; padding: 8px 14px; border: 1px solid var(--border-color); border-radius: 10px; background: var(--input-bg); }
        .search-bar:focus-within { border-color: var(--accent); }
        .search-bar input { flex: 1; border: none; background: transparent; color: var(--text-primary); font-size: 0.95rem; outline: none; padding: 4px 0; }
        .clear-search { background: none; border: none; cursor: pointer; color: #999; font-size: 0.9rem; padding: 4px 8px; border-radius: 4px; }
        .clear-search:hover { background: rgba(0,0,0,0.05); color: #333; }
        .sort-controls { display: flex; gap: 8px; }
        .sort-btn { padding: 6px 16px; font-size: 0.8rem; background: var(--card-bg); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; }
        .sort-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
        .results-meta { font-size: 0.85rem; color: var(--text-secondary); }
        .results-list { display: flex; flex-direction: column; gap: 6px; }
        .result-item { display: flex; align-items: center; gap: 14px; padding: 12px 16px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px; }
        .result-index { color: #bbb; font-size: 0.8rem; min-width: 24px; }
        .result-content { flex: 1; display: flex; flex-direction: column; gap: 2px; }
        .result-title { font-weight: 600; color: var(--text-primary); font-size: 0.9rem; }
        .result-category { font-size: 0.78rem; color: var(--accent); }
        .result-rating { color: #ffd93d; font-size: 0.85rem; }
        .no-results { text-align: center; padding: 40px 20px; }
        .no-results-icon { font-size: 2.5rem; margin-bottom: 8px; }
        .no-results p { color: var(--text-secondary); margin: 0 0 4px 0; font-size: 0.95rem; }
        .no-results-hint { font-size: 0.85rem !important; }
        :global(.hl) { background: #ffd93d; padding: 0 2px; border-radius: 2px; }
      `}</style>
    </div>
  )
}
