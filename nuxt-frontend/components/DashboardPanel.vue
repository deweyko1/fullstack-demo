<template>
  <div class="dashboard">
    <!-- Welcome Card -->
    <div class="welcome-card">
      <div class="welcome-icon">👋</div>
      <div class="welcome-text">
        <h2>Welcome to the Fullstack Demo</h2>
        <p>Explore each tab to see Nuxt + Spring Boot + H2 in action.</p>
        <div class="welcome-tabs">
          <span v-for="t in tabGuide" :key="t.label" class="welcome-tab-chip" @click="$emit('navigate', t.id)">
            <span>{{ t.icon }}</span>
            <span>{{ t.label }}</span>
            <span class="chip-arrow">→</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.color }">{{ stat.icon }}</div>
        <div class="stat-info">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>
    </div>

    <!-- Activity -->
    <div class="activity-section">
      <h3>Recent Activity</h3>
      <TransitionGroup name="activity" tag="div" class="activity-list">
        <div v-for="log in activityLog" :key="log.id" class="activity-item">
          <span class="activity-time">{{ log.time }}</span>
          <span class="activity-desc">{{ log.text }}</span>
        </div>
      </TransitionGroup>
      <div v-if="activityLog.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <p class="empty-title">No activity yet</p>
        <p class="empty-hint">Go to <strong>Greetings</strong>, <strong>Todos</strong>, or <strong>Counter</strong> to start logging activity!</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{ navigate: [tabId: string] }>()

const tabGuide = [
  { id: 'greetings', icon: '💬', label: 'Greetings (DB)' },
  { id: 'todos', icon: '✅', label: 'Todos (local)' },
  { id: 'counter', icon: '🔢', label: 'Counter' },
  { id: 'search', icon: '🔍', label: 'Search' },
  { id: 'profile', icon: '👤', label: 'Profile Form' },
  { id: 'layout', icon: '📐', label: 'Layouts' },
]

interface Stat {
  icon: string
  label: string
  value: number | string
  color: string
}

interface Log {
  id: number
  time: string
  text: string
}

const stats = ref<Stat[]>([
  { icon: '💬', label: 'Greetings', value: 0, color: '#667eea' },
  { icon: '✅', label: 'Todos', value: 0, color: '#00dc82' },
  { icon: '🔢', label: 'Counter', value: 0, color: '#ff6b6b' },
  { icon: '⏱️', label: 'Uptime', value: '0s', color: '#ffd93d' },
])

const activityLog = ref<Log[]>([])
let logId = 0
const startTime = Date.now()

function addLog(text: string) {
  activityLog.value.unshift({
    id: logId++,
    time: padTime(new Date().getHours()) + ':' + padTime(new Date().getMinutes()) + ':' + padTime(new Date().getSeconds()),
    text
  })
  if (activityLog.value.length > 20) activityLog.value.pop()
}

function padTime(n: number) { return n.toString().padStart(2, '0') }

function updateStat(index: number, value: number | string) {
  stats.value[index].value = value
}

defineExpose({ addLog, updateStat })

onMounted(() => {
  setInterval(() => {
    const sec = Math.floor((Date.now() - startTime) / 1000)
    const m = Math.floor(sec / 60)
    const s = sec % 60
    stats.value[3].value = m > 0 ? `${m}m ${s}s` : `${s}s`
  }, 1000)
})
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 24px; }

/* Welcome */
.welcome-card {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  padding: 24px;
  background: linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08));
  border: 1px solid rgba(102,126,234,0.2);
  border-radius: 14px;
}

.welcome-icon { font-size: 2.5rem; flex-shrink: 0; }
.welcome-text h2 { margin: 0 0 4px 0; color: var(--text-primary); font-size: 1.2rem; }
.welcome-text > p { margin: 0 0 16px 0; color: var(--text-secondary); font-size: 0.9rem; }

.welcome-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.welcome-tab-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px 6px 10px;
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 20px;
  font-size: 0.8rem;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}
.welcome-tab-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-1px);
}
.chip-arrow { font-size: 0.7rem; opacity: 0; transition: opacity 0.2s; }
.welcome-tab-chip:hover .chip-arrow { opacity: 1; }

/* Stats */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--card-bg);
  border-radius: 12px;
  border: 1px solid var(--border-color);
  transition: all 0.3s;
}
.stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(0,0,0,0.1); }

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}

.stat-info { display: flex; flex-direction: column; gap: 2px; }
.stat-value { font-size: 1.4rem; font-weight: 700; color: var(--text-primary); }
.stat-label { font-size: 0.8rem; color: var(--text-secondary); }

/* Activity */
.activity-section h3 { margin: 0 0 12px 0; color: var(--text-primary); }
.activity-list { display: flex; flex-direction: column; gap: 6px; }
.activity-item {
  display: flex; gap: 12px; padding: 8px 12px;
  background: var(--card-bg); border-radius: 8px; border: 1px solid var(--border-color);
  font-size: 0.85rem;
}
.activity-time { color: var(--accent); font-weight: 600; white-space: nowrap; }
.activity-desc { color: var(--text-secondary); }

.empty-state {
  text-align: center;
  padding: 32px 20px;
  background: var(--card-bg);
  border: 1px dashed var(--border-color);
  border-radius: 12px;
}
.empty-icon { font-size: 2.5rem; margin-bottom: 8px; }
.empty-title { font-size: 1rem; font-weight: 600; color: var(--text-primary); margin: 0 0 4px 0; }
.empty-hint { color: var(--text-secondary); font-size: 0.85rem; margin: 0; }

/* Animations */
.activity-enter-active,
.activity-leave-active { transition: all 0.4s ease; }
.activity-enter-from { opacity: 0; transform: translateX(-20px); }
.activity-leave-to { opacity: 0; transform: translateX(20px); }
</style>
