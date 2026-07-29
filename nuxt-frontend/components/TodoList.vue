<template>
  <div class="todo-list">
    <p class="section-desc">Local todo list with persistent storage. Add, toggle, filter, and delete todos.</p>

    <form class="add-form" @submit.prevent="addTodo">
      <input
        v-model="newTodo"
        placeholder="What needs to be done?"
        required
        maxlength="100"
      />
      <select v-model="priority">
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <button type="submit">Add</button>
    </form>

    <div class="filter-bar">
      <button
        v-for="f in filters"
        :key="f.value"
        :class="['filter-btn', { active: activeFilter === f.value }]"
        @click="activeFilter = f.value"
      >
        {{ f.label }} ({{ counts[f.value] }})
      </button>
      <button v-if="completedCount > 0" class="clear-btn" @click="clearCompleted">
        Clear Done ({{ completedCount }})
      </button>
    </div>

    <TransitionGroup name="todo" tag="div" class="todo-items">
      <div
        v-for="todo in filteredTodos"
        :key="todo.id"
        :class="['todo-item', { completed: todo.done, [todo.priority]: true }]"
      >
        <label class="checkbox-label">
          <input type="checkbox" :checked="todo.done" @change="toggleTodo(todo.id)" />
          <span class="checkmark"></span>
        </label>
        <span class="todo-text" :class="{ done: todo.done }" @click="toggleTodo(todo.id)">
          {{ todo.text }}
        </span>
        <span class="priority-badge" :class="todo.priority">{{ todo.priority }}</span>
        <span class="todo-time">{{ todo.createdAt }}</span>
        <button class="delete-btn" @click="deleteTodo(todo.id)" title="Delete">✕</button>
      </div>
    </TransitionGroup>

    <div v-if="filteredTodos.length === 0" class="empty-state">
      <div class="empty-icon">{{ todos.length === 0 ? '📝' : '🔍' }}</div>
      <p class="empty-title">
        {{ todos.length === 0 ? 'No todos yet' : 'No matching todos' }}
      </p>
      <p class="empty-hint">
        {{ todos.length === 0 ? 'Type something in the field above and click "Add" to get started!' : 'Try a different filter to see more items.' }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Todo {
  id: number
  text: string
  done: boolean
  priority: 'low' | 'medium' | 'high'
  createdAt: string
}

const emit = defineEmits<{ log: [text: string] }>()

const STORAGE_KEY = 'nuxt-demo-todos'

const todos = ref<Todo[]>([])
const newTodo = ref('')
const priority = ref<'low' | 'medium' | 'high'>('medium')
const activeFilter = ref<'all' | 'active' | 'completed'>('all')

const filters = [
  { label: 'All', value: 'all' as const },
  { label: 'Active', value: 'active' as const },
  { label: 'Completed', value: 'completed' as const },
]

function loadTodos() {
  if (import.meta.client) {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) todos.value = JSON.parse(data)
    } catch {}
  }
}

function saveTodos() {
  if (import.meta.client) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos.value))
  }
}

const filteredTodos = computed(() => {
  if (activeFilter.value === 'active') return todos.value.filter(t => !t.done)
  if (activeFilter.value === 'completed') return todos.value.filter(t => t.done)
  return todos.value
})

const counts = computed(() => ({
  all: todos.value.length,
  active: todos.value.filter(t => !t.done).length,
  completed: todos.value.filter(t => t.done).length,
}))

const completedCount = computed(() => counts.value.completed)

function addTodo() {
  const text = newTodo.value.trim()
  if (!text) return
  const todo: Todo = {
    id: Date.now(),
    text,
    done: false,
    priority: priority.value,
    createdAt: format(new Date(), 'HH:mm')
  }
  todos.value.unshift(todo)
  saveTodos()
  emit('log', `Added todo: "${text}" (${priority.value})`)
  newTodo.value = ''
}

function toggleTodo(id: number) {
  const todo = todos.value.find(t => t.id === id)
  if (todo) {
    todo.done = !todo.done
    saveTodos()
    emit('log', todo.done ? `Completed todo: "${todo.text}"` : `Reopened todo: "${todo.text}"`)
  }
}

function deleteTodo(id: number) {
  const todo = todos.value.find(t => t.id === id)
  todos.value = todos.value.filter(t => t.id !== id)
  saveTodos()
  if (todo) emit('log', `Deleted todo: "${todo.text}"`)
}

function clearCompleted() {
  const count = completedCount.value
  todos.value = todos.value.filter(t => !t.done)
  saveTodos()
  emit('log', `Cleared ${count} completed todos`)
}

// Date-fns-like simple formatter
function format(date: Date, fmt: string) {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

onMounted(loadTodos)
</script>

<style scoped>
.todo-list { display: flex; flex-direction: column; gap: 16px; }

.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

.add-form { display: flex; gap: 10px; flex-wrap: wrap; }
.add-form input {
  flex: 1; min-width: 200px; padding: 12px 14px;
  border: 1px solid var(--border-color); border-radius: 8px;
  background: var(--input-bg); color: var(--text-primary);
  font-size: 0.9rem; outline: none;
}
.add-form input:focus { border-color: var(--accent); }
.add-form select {
  padding: 12px; border: 1px solid var(--border-color); border-radius: 8px;
  background: var(--input-bg); color: var(--text-primary); font-size: 0.9rem;
  outline: none; cursor: pointer;
}
.add-form select:focus { border-color: var(--accent); }

button {
  padding: 12px 24px; font-size: 0.9rem;
  color: white; background: var(--accent);
  border: none; border-radius: 8px; cursor: pointer;
  transition: all 0.2s; white-space: nowrap;
}
button:hover { filter: brightness(1.1); transform: translateY(-1px); }
button:active { transform: scale(0.98); }

.filter-bar {
  display: flex; gap: 8px; flex-wrap: wrap;
}
.filter-btn {
  padding: 6px 16px; font-size: 0.8rem;
  background: var(--card-bg); color: var(--text-secondary);
  border: 1px solid var(--border-color);
}
.filter-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
.clear-btn {
  margin-left: auto; padding: 6px 16px; font-size: 0.8rem;
  background: rgba(211, 47, 47, 0.1); color: #d32f2f; border: 1px solid #d32f2f;
}
.clear-btn:hover { background: #d32f2f; color: white; }

.todo-items { display: flex; flex-direction: column; gap: 6px; }

.todo-item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; background: var(--card-bg);
  border: 1px solid var(--border-color); border-radius: 10px;
  border-left: 4px solid transparent;
  transition: all 0.3s;
}
.todo-item.high { border-left-color: #d32f2f; }
.todo-item.medium { border-left-color: #ffd93d; }
.todo-item.low { border-left-color: #00dc82; }
.todo-item:hover { transform: translateX(4px); }

.checkbox-label {
  position: relative; cursor: pointer; width: 22px; height: 22px; flex-shrink: 0;
}
.checkbox-label input { position: absolute; opacity: 0; cursor: pointer; height: 0; width: 0; }
.checkmark {
  position: absolute; top: 0; left: 0; width: 22px; height: 22px;
  border: 2px solid var(--border-color); border-radius: 6px;
  transition: all 0.2s;
}
.checkbox-label:hover .checkmark { border-color: var(--accent); }
.checkbox-label input:checked ~ .checkmark {
  background: var(--accent); border-color: var(--accent);
}
.checkmark:after {
  content: ''; position: absolute; display: none;
  left: 6px; top: 2px; width: 5px; height: 10px;
  border: solid white; border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.checkbox-label input:checked ~ .checkmark:after { display: block; }

.todo-text { flex: 1; cursor: pointer; color: var(--text-primary); font-size: 0.95rem; }
.todo-text.done { text-decoration: line-through; color: var(--text-secondary); }

.priority-badge {
  font-size: 0.7rem; padding: 2px 8px; border-radius: 10px;
  text-transform: uppercase; font-weight: 600;
}
.priority-badge.high { background: rgba(211,47,47,0.1); color: #d32f2f; }
.priority-badge.medium { background: rgba(255,217,61,0.2); color: #b8860b; }
.priority-badge.low { background: rgba(0,220,130,0.15); color: #00a86b; }

.todo-time { color: #bbb; font-size: 0.75rem; }

.delete-btn {
  width: 28px; height: 28px; padding: 0; font-size: 0.8rem;
  display: flex; align-items: center; justify-content: center;
  background: transparent; color: #ccc; border: 1px solid #eee; border-radius: 6px;
}
.delete-btn:hover { background: #ffebee; color: #d32f2f; border-color: #d32f2f; }

.empty-state {
  text-align: center;
  padding: 40px 20px;
}
.empty-icon { font-size: 2.5rem; margin-bottom: 8px; }
.empty-title { font-size: 1rem; font-weight: 600; color: var(--text-primary); margin: 0 0 4px 0; }
.empty-hint { color: var(--text-secondary); font-size: 0.85rem; margin: 0; text-align: center; }

.todo-enter-active,
.todo-leave-active { transition: all 0.4s ease; }
.todo-enter-from { opacity: 0; transform: translateY(20px) scale(0.9); }
.todo-leave-to { opacity: 0; transform: translateX(-100%) scale(0.8); }
.todo-move { transition: transform 0.4s ease; }
</style>
