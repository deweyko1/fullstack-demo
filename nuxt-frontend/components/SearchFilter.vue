<template>
  <div class="search-filter-demo">
    <p class="section-desc">Real-time search across a list of sample items with debounced input.</p>

    <div class="search-bar">
      <span class="search-icon">🔍</span>
      <input
        v-model="searchQuery"
        placeholder="Search items..."
        @input="onSearchInput"
      />
      <button v-if="searchQuery" class="clear-search" @click="searchQuery = ''">✕</button>
    </div>

    <div class="sort-controls">
      <button
        v-for="s in sortOptions"
        :key="s.value"
        :class="['sort-btn', { active: sortBy === s.value }]"
        @click="sortBy = s.value"
      >
        {{ s.label }}
      </button>
    </div>

    <div class="results-meta">
      Showing <strong>{{ filteredItems.length }}</strong> of <strong>{{ items.length }}</strong> items
      <span v-if="searchQuery && searchQuery !== debouncedQuery"> (debouncing...)</span>
    </div>

    <TransitionGroup name="search-results" tag="div" class="results-list">
      <div v-for="item in filteredItems" :key="item.id" class="result-item">
        <span class="result-index">{{ item.id }}</span>
        <div class="result-content">
          <span class="result-title" v-html="highlight(item.title)"></span>
          <span class="result-category">{{ item.category }}</span>
        </div>
        <span class="result-rating">★ {{ item.rating }}</span>
      </div>
    </TransitionGroup>

    <div v-if="filteredItems.length === 0 && debouncedQuery" class="no-results">
      <div class="no-results-icon">🔍</div>
      <p>No results for <strong>"{{ debouncedQuery }}"</strong></p>
      <p class="no-results-hint">Try different keywords or check your spelling.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface SampleItem {
  id: number
  title: string
  category: string
  rating: number
}

const items: SampleItem[] = [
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

const searchQuery = ref('')
const debouncedQuery = ref('')
const sortBy = ref<'id' | 'title' | 'rating'>('id')

const sortOptions = [
  { label: 'Default', value: 'id' as const },
  { label: 'A-Z', value: 'title' as const },
  { label: 'Rating', value: 'rating' as const },
]

let debounceTimer: NodeJS.Timeout | null = null

function onSearchInput() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debouncedQuery.value = searchQuery.value
  }, 300)
}

const filteredItems = computed(() => {
  let result = [...items]

  const q = debouncedQuery.value.toLowerCase().trim()
  if (q) {
    result = result.filter(
      item =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    )
  }

  if (sortBy.value === 'title') {
    result.sort((a, b) => a.title.localeCompare(b.title))
  } else if (sortBy.value === 'rating') {
    result.sort((a, b) => b.rating - a.rating)
  }

  return result
})

function highlight(text: string): string {
  const q = debouncedQuery.value.trim()
  if (!q) return text
  const regex = new RegExp(`(${escapeRegExp(q)})`, 'gi')
  return text.replace(regex, '<mark class="highlight">$1</mark>')
}

function escapeRegExp(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
</script>

<style scoped>
.search-filter-demo { display: flex; flex-direction: column; gap: 16px; }

.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

.search-bar {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px; border: 1px solid var(--border-color);
  border-radius: 10px; background: var(--input-bg);
  transition: border-color 0.2s;
}
.search-bar:focus-within { border-color: var(--accent); }

.search-icon { font-size: 1rem; }

.search-bar input {
  flex: 1; border: none; background: transparent;
  color: var(--text-primary); font-size: 0.95rem;
  outline: none; padding: 4px 0;
}

.clear-search {
  background: none; border: none; cursor: pointer;
  color: #999; font-size: 0.9rem; padding: 4px 8px;
  border-radius: 4px; transition: all 0.2s;
}
.clear-search:hover { background: rgba(0,0,0,0.05); color: #333; }

.sort-controls { display: flex; gap: 8px; }
.sort-btn {
  padding: 6px 16px; font-size: 0.8rem;
  background: var(--card-bg); color: var(--text-secondary);
  border: 1px solid var(--border-color); border-radius: 6px;
  cursor: pointer; transition: all 0.2s;
}
.sort-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
.sort-btn:hover:not(.active) { border-color: var(--accent); }

.results-meta { font-size: 0.85rem; color: var(--text-secondary); }

.results-list { display: flex; flex-direction: column; gap: 6px; }
.result-item {
  display: flex; align-items: center; gap: 14px;
  padding: 12px 16px; background: var(--card-bg);
  border: 1px solid var(--border-color); border-radius: 10px;
  transition: all 0.3s;
}
.result-item:hover { transform: translateX(4px); box-shadow: 0 2px 10px rgba(0,0,0,0.05); }

.result-index { color: #bbb; font-size: 0.8rem; min-width: 24px; }
.result-content { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.result-title { font-weight: 600; color: var(--text-primary); font-size: 0.9rem; }
.result-category { font-size: 0.78rem; color: var(--accent); }
.result-rating { color: #ffd93d; font-size: 0.85rem; }

.no-results { text-align: center; padding: 40px 20px; }
.no-results-icon { font-size: 2.5rem; margin-bottom: 8px; }
.no-results p { color: var(--text-secondary); margin: 0 0 4px 0; font-size: 0.95rem; }
.no-results-hint { font-size: 0.85rem !important; }

.search-results-enter-active,
.search-results-leave-active { transition: all 0.3s ease; }
.search-results-enter-from { opacity: 0; transform: translateY(10px) scale(0.95); }
.search-results-leave-to { opacity: 0; transform: translateY(-10px) scale(0.95); }
.search-results-move { transition: transform 0.3s ease; }

:deep(.highlight) { background: #ffd93d; padding: 0 2px; border-radius: 2px; }
</style>
