<template>
  <div class="counter-widget">
    <p class="section-desc">A reactive counter with step control and history tracking.</p>

    <div class="counter-display" :style="{ color: displayColor }">
      <span class="counter-value">{{ count }}</span>
    </div>

    <div class="counter-controls">
      <button class="ctrl-btn" @click="decrement" :disabled="count <= -100">−</button>
      <button class="ctrl-btn reset" @click="reset">↺</button>
      <button class="ctrl-btn" @click="increment">+</button>
    </div>

    <div class="step-control">
      <label>Step size:</label>
      <input type="range" v-model.number="step" min="1" max="20" />
      <span class="step-value">{{ step }}</span>
    </div>

    <div class="counter-history">
      <h4>History</h4>
      <div v-if="history.length === 0" class="empty-state-counter">
        <span class="empty-icon-counter">🕐</span>
        <p>No changes yet. Use the buttons above!</p>
      </div>
      <TransitionGroup v-else name="hist" tag="div" class="history-list">
        <div v-for="(entry, i) in history" :key="entry.id" class="history-item">
          <span class="hist-index">{{ history.length - i }}</span>
          <span class="hist-delta" :class="{ pos: entry.delta > 0, neg: entry.delta < 0 }">
            {{ entry.delta > 0 ? '+' : '' }}{{ entry.delta }}
          </span>
          <span class="hist-result">→ {{ entry.result }}</span>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
interface HistoryEntry {
  id: number
  delta: number
  result: number
}

const emit = defineEmits<{ log: [text: string] }>()

const count = ref(0)
const step = ref(1)
const history = ref<HistoryEntry[]>([])

const displayColor = computed(() => {
  if (count.value > 0) return '#00dc82'
  if (count.value < 0) return '#d32f2f'
  return 'var(--text-primary)'
})

function increment() {
  const delta = step.value
  count.value += delta
  history.value.unshift({ id: Date.now(), delta, result: count.value })
  if (history.value.length > 15) history.value.pop()
  emit('log', `Counter: +${delta} → ${count.value}`)
}

function decrement() {
  const delta = -step.value
  count.value += delta
  history.value.unshift({ id: Date.now(), delta, result: count.value })
  if (history.value.length > 15) history.value.pop()
  emit('log', `Counter: ${delta} → ${count.value}`)
}

function reset() {
  if (count.value !== 0) {
    emit('log', `Counter reset from ${count.value} to 0`)
  }
  count.value = 0
  history.value = []
}
</script>

<style scoped>
.counter-widget { display: flex; flex-direction: column; align-items: center; gap: 20px; }

.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0; text-align: center; }

.counter-display {
  text-align: center; transition: color 0.3s;
}
.counter-value {
  font-size: 5rem; font-weight: 800;
  text-shadow: 0 2px 10px rgba(0,0,0,0.1);
  font-variant-numeric: tabular-nums;
}

.counter-controls { display: flex; gap: 12px; }

.ctrl-btn {
  width: 56px; height: 56px; border-radius: 50%;
  font-size: 1.5rem; font-weight: bold;
  display: flex; align-items: center; justify-content: center;
  background: var(--card-bg); color: var(--text-primary);
  border: 2px solid var(--border-color); cursor: pointer;
  transition: all 0.2s;
}
.ctrl-btn:hover { border-color: var(--accent); transform: scale(1.1); }
.ctrl-btn:active { transform: scale(0.95); }
.ctrl-btn:disabled { opacity: 0.3; cursor: not-allowed; transform: none; }
.ctrl-btn.reset { font-size: 1.2rem; }

.step-control {
  display: flex; align-items: center; gap: 12px; width: 100%; max-width: 300px;
}
.step-control label { font-size: 0.85rem; color: var(--text-secondary); }
.step-control input[type="range"] {
  flex: 1; accent-color: var(--accent);
}
.step-value { font-weight: 600; color: var(--accent); min-width: 24px; text-align: center; }

.counter-history {
  width: 100%; max-width: 320px;
}
.counter-history h4 { margin: 0 0 8px 0; color: var(--text-primary); font-size: 0.9rem; }

.history-list { display: flex; flex-direction: column; gap: 4px; max-height: 200px; overflow-y: auto; }
.history-item {
  display: flex; align-items: center; gap: 10px;
  padding: 6px 12px; background: var(--card-bg); border-radius: 6px;
  border: 1px solid var(--border-color); font-size: 0.85rem;
}
.hist-index { color: #bbb; font-size: 0.75rem; min-width: 20px; }
.hist-delta { font-weight: 600; min-width: 40px; }
.hist-delta.pos { color: #00dc82; }
.hist-delta.neg { color: #d32f2f; }
.hist-result { color: var(--text-secondary); }

.empty-state-counter {
  text-align: center;
  padding: 20px;
  color: var(--text-secondary);
  font-size: 0.9rem;
}
.empty-icon-counter { font-size: 1.5rem; display: block; margin-bottom: 6px; }
.empty-state-counter p { margin: 0; }

.hist-enter-active { animation: slideDown 0.3s ease; }
.hist-leave-active { animation: slideDown 0.3s ease reverse; }

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
