<template>
  <div class="greeting-manager">
    <p class="section-desc">These greetings come from the Spring Boot + H2 database. Add your own!</p>

    <form class="add-form" @submit.prevent="addGreeting">
      <input
        v-model="form.name"
        placeholder="Your name"
        required
        maxlength="50"
        aria-label="Your name"
      />
      <input
        v-model="form.message"
        placeholder="Your greeting message"
        required
        maxlength="200"
        aria-label="Your greeting message"
      />
      <button type="submit" :disabled="sending">
        {{ sending ? 'Sending...' : 'Add Greeting' }}
      </button>
    </form>

    <!-- Skeleton Loading -->
    <div v-if="loading" class="skeleton-list">
      <div v-for="i in 3" :key="'skel-' + i" class="skeleton-item">
        <div class="skeleton-avatar pulse"></div>
        <div class="skeleton-lines">
          <div class="skeleton-line pulse" style="width: 40%"></div>
          <div class="skeleton-line pulse" style="width: 70%"></div>
        </div>
      </div>
    </div>

    <p v-else-if="error" class="error-msg">
      ⚠️ Failed to load greetings. Is the backend running?
      <button class="retry-btn" @click="fetchGreetings">Retry</button>
    </p>

    <div v-else-if="greetings.length === 0" class="empty-state">
      <div class="empty-icon">💬</div>
      <p class="empty-title">No greetings yet</p>
      <p class="empty-hint">Be the first — fill in the form above and click <strong>Add Greeting</strong>!</p>
    </div>

    <TransitionGroup v-else name="list" tag="div" class="greeting-list">
      <div v-for="g in greetings" :key="g.id" class="greeting-item">
        <div class="greeting-avatar" :style="{ background: avatarColor(g.name) }">
          {{ g.name.charAt(0).toUpperCase() }}
        </div>
        <div class="greeting-body">
          <span class="greeting-name">{{ g.name }}</span>
          <span class="greeting-msg">{{ g.message }}</span>
        </div>
        <span class="greeting-id">#{{ g.id }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
interface Greeting {
  id: number
  name: string
  message: string
}

const emit = defineEmits<{ log: [text: string] }>()

const props = defineProps<{ toast: any }>()

const greetings = ref<Greeting[]>([])
const loading = ref(true)
const error = ref(false)
const sending = ref(false)

const form = reactive({ name: '', message: '' })

// Generate deterministic color from name
const avatarColors = ['#667eea', '#00dc82', '#ff6b6b', '#ffd93d', '#4d96ff', '#764ba2']
function avatarColor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

async function fetchGreetings() {
  loading.value = true
  error.value = false
  try {
    greetings.value = await $fetch<Greeting[]>('http://localhost:8080/api/greetings')
    emit('log', `Loaded ${greetings.value.length} greetings`)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

async function addGreeting() {
  sending.value = true

  // Optimistic update: show the greeting immediately
  const tempId = Date.now()
  const optimistic: Greeting = { id: tempId, name: form.name, message: form.message }
  greetings.value.unshift(optimistic)

  try {
    await $fetch('http://localhost:8080/api/greetings', {
      method: 'POST',
      body: { name: form.name, message: form.message }
    })
    props.toast.add(`Greeting from "${form.name}" saved!`, 'success')
    emit('log', `Added greeting from "${form.name}"`)
    form.name = ''
    form.message = ''
    // Refresh to get real IDs
    await fetchGreetings()
  } catch {
    // Remove optimistic entry
    greetings.value = greetings.value.filter(g => g.id !== tempId)
    props.toast.add('Failed to save greeting', 'error')
  } finally {
    sending.value = false
  }
}

onMounted(fetchGreetings)
</script>

<style scoped>
.greeting-manager { display: flex; flex-direction: column; gap: 20px; }

.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

.add-form { display: flex; gap: 10px; flex-wrap: wrap; }
.add-form input {
  flex: 1; min-width: 150px; padding: 12px 14px;
  border: 1px solid var(--border-color); border-radius: 8px;
  background: var(--input-bg); color: var(--text-primary);
  font-size: 0.9rem; outline: none; transition: border-color 0.2s;
}
.add-form input:focus { border-color: var(--accent); }

button {
  padding: 12px 24px; font-size: 0.9rem;
  color: white; background: var(--accent);
  border: none; border-radius: 8px; cursor: pointer;
  transition: all 0.2s; white-space: nowrap;
}
button:hover { filter: brightness(1.1); transform: translateY(-1px); }
button:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
button:active { transform: scale(0.98); }

/* Error */
.error-msg {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #d32f2f;
  background: #ffebee;
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 0.9rem;
}
.retry-btn {
  padding: 6px 16px;
  font-size: 0.8rem;
  background: #d32f2f;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  background: var(--card-bg);
  border: 1px dashed var(--border-color);
  border-radius: 12px;
}
.empty-icon { font-size: 3rem; margin-bottom: 12px; }
.empty-title { font-size: 1.1rem; font-weight: 600; color: var(--text-primary); margin: 0 0 6px 0; }
.empty-hint { color: var(--text-secondary); font-size: 0.9rem; margin: 0; }

/* Skeleton */
.skeleton-list { display: flex; flex-direction: column; gap: 8px; }
.skeleton-item {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 16px; background: var(--card-bg);
  border: 1px solid var(--border-color); border-radius: 10px;
}
.skeleton-avatar {
  width: 40px; height: 40px; border-radius: 50%;
  background: var(--border-color); flex-shrink: 0;
}
.skeleton-lines { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.skeleton-line {
  height: 12px; border-radius: 6px; background: var(--border-color);
}
.pulse { animation: pulse 1.5s ease-in-out infinite; }
@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

/* Greeting List */
.greeting-list { display: flex; flex-direction: column; gap: 8px; }

.greeting-item {
  display: flex; align-items: center; gap: 14px;
  padding: 14px 16px; background: var(--card-bg);
  border: 1px solid var(--border-color); border-radius: 10px;
  transition: all 0.3s;
}
.greeting-item:hover { transform: translateX(4px); box-shadow: 0 2px 12px rgba(0,0,0,0.06); }

.greeting-avatar {
  width: 40px; height: 40px; border-radius: 50%;
  color: white; display: flex; align-items: center;
  justify-content: center; font-weight: bold; font-size: 1rem;
  flex-shrink: 0;
}

.greeting-body { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.greeting-name { font-weight: 600; color: var(--text-primary); font-size: 0.95rem; }
.greeting-msg { color: var(--text-secondary); font-size: 0.85rem; }
.greeting-id { color: #bbb; font-size: 0.75rem; }

.list-enter-active,
.list-leave-active { transition: all 0.4s ease; }
.list-enter-from { opacity: 0; transform: translateY(20px); }
.list-leave-to { opacity: 0; transform: translateY(-20px); }
.list-move { transition: transform 0.4s ease; }
</style>
