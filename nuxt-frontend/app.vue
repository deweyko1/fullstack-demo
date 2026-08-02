<template>
  <div class="app-shell">
    <!-- Toast Notifications -->
    <ToastNotification ref="toastRef" />

    <!-- Header -->
    <header class="app-header">
      <div class="header-left">
        <h1 class="app-title">Nuxt + Spring Boot</h1>
        <span class="app-badge">Fullstack Demo</span>
      </div>
      <div class="header-right">
        <ThemeToggle />
      </div>
    </header>

    <!-- Tab Navigation -->
    <nav class="tab-bar">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        :class="['tab-btn', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        <span class="tab-icon">{{ tab.icon }}</span>
        <span class="tab-label">{{ tab.label }}</span>
      </button>
    </nav>

    <!-- Tab Content -->
    <main class="tab-content">
      <Transition name="tab" mode="out-in">
        <DashboardPanel
          v-if="activeTab === 'dashboard'"
          ref="dashboardRef"
          key="dashboard"
          @navigate="activeTab = $event"
        />
        <SpikeDashboard
          v-else-if="activeTab === 'spike'"
          key="spike"
        />
        <GreetingManager
          v-else-if="activeTab === 'greetings'"
          key="greetings"
          :toast="toastApi"
          @log="onLog"
        />
        <TodoList
          v-else-if="activeTab === 'todos'"
          key="todos"
          @log="onLog"
        />
        <CounterWidget
          v-else-if="activeTab === 'counter'"
          key="counter"
          @log="onLog"
        />
        <SearchFilter
          v-else-if="activeTab === 'search'"
          key="search"
        />
        <ProfileForm
          v-else-if="activeTab === 'profile'"
          key="profile"
          @log="onLog"
        />
        <LayoutDemo
          v-else-if="activeTab === 'layout'"
          key="layout"
        />
        <FancyDemos
          v-else-if="activeTab === 'fancy'"
          key="fancy"
        />
        <DataGridExamples
          v-else-if="activeTab === 'datagrid'"
          key="datagrid"
        />
        <AIChat
          v-else-if="activeTab === 'aichat'"
          key="aichat"
        />
      </Transition>
    </main>

    <!-- Footer -->
    <footer class="app-footer">
      <span>Built with Nuxt 3 + Spring Boot 3 + H2 Database</span>
      <span class="footer-sep">·</span>
      <span>Source available on request</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
const toastRef = ref<InstanceType<typeof ToastNotification> | null>(null)
const dashboardRef = ref<InstanceType<typeof DashboardPanel> | null>(null)

const toastApi = computed(() => toastRef.value!)

const activeTab = ref('dashboard')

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
]

function onLog(text: string) {
  if (dashboardRef.value) {
    dashboardRef.value.addLog(text)
  }
}
</script>

<style>
/* ===== CSS Custom Properties (Theme) ===== */
:root {
  --bg-primary: #f0f2f5;
  --bg-secondary: #ffffff;
  --card-bg: #ffffff;
  --input-bg: #f8f9fa;
  --text-primary: #1a1a2e;
  --text-secondary: #6b7280;
  --border-color: #e5e7eb;
  --accent: #667eea;
  --header-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

[data-theme="dark"] {
  --bg-primary: #0f0f23;
  --bg-secondary: #1a1a2e;
  --card-bg: #16213e;
  --input-bg: #1a1a2e;
  --text-primary: #e4e4e7;
  --text-secondary: #a1a1aa;
  --border-color: #2d2d4a;
  --accent: #818cf8;
  --header-gradient: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

/* ===== Global Reset ===== */
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background 0.3s, color 0.3s;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
}

/* ===== App Shell ===== */
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ===== Header ===== */
.app-header {
  background: var(--header-gradient);
  padding: 20px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 2px 20px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-title {
  margin: 0;
  font-size: 1.4rem;
  color: white;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.app-badge {
  font-size: 0.7rem;
  padding: 4px 10px;
  background: rgba(255,255,255,0.2);
  color: white;
  border-radius: 20px;
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* ===== Tab Navigation ===== */
.tab-bar {
  display: flex;
  gap: 2px;
  padding: 12px 24px 0;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  font-size: 0.9rem;
  font-weight: 500;
  background: transparent;
  color: var(--text-secondary);
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.tab-btn:hover {
  color: var(--text-primary);
  background: rgba(0,0,0,0.02);
}

.tab-btn.active {
  color: var(--accent);
  border-bottom-color: var(--accent);
  font-weight: 600;
}

.tab-icon { font-size: 1rem; }

/* ===== Tab Content ===== */
.tab-content {
  flex: 1;
  padding: 28px 24px;
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
}

/* Tab transition */
.tab-enter-active { animation: tabIn 0.25s ease; }
.tab-leave-active { animation: tabOut 0.2s ease; }

@keyframes tabIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes tabOut {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-12px); }
}

/* ===== Footer ===== */
.app-footer {
  text-align: center;
  padding: 20px;
  font-size: 0.8rem;
  color: var(--text-secondary);
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.footer-sep { opacity: 0.3; }

/* ===== Focus Indicators (Accessibility) ===== */
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 4px;
}

button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Remove default outline for mouse users only */
:focus:not(:focus-visible) {
  outline: none;
}

/* ===== Touch Targets ===== */
button,
.tab-btn,
.sidebar-item,
.filter-btn,
.sort-btn,
.clear-btn,
.ctrl-btn {
  min-height: 44px;
  min-width: 44px;
}

/* ===== Smooth Scroll ===== */
html {
  scroll-behavior: smooth;
}

/* ===== Selection ===== */
::selection {
  background: rgba(102, 126, 234, 0.3);
  color: var(--text-primary);
}

/* ===== Scrollbar ===== */
::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #ccc; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #999; }
</style>
