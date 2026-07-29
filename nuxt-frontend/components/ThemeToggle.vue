<template>
  <button class="theme-toggle" @click="toggle" :title="isDark ? 'Switch to Light' : 'Switch to Dark'">
    <span class="icon">{{ isDark ? '☀️' : '🌙' }}</span>
    <span class="label">{{ isDark ? 'Light' : 'Dark' }}</span>
  </button>
</template>

<script setup lang="ts">
const isDark = ref(false)

function toggle() {
  isDark.value = !isDark.value
  document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
}

// Init from system preference
if (import.meta.client) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  isDark.value = prefersDark
  document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
}
</script>

<style scoped>
.theme-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 2px solid var(--border-color);
  border-radius: 20px;
  background: var(--card-bg);
  color: var(--text-primary);
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.3s;
}
.theme-toggle:hover {
  border-color: var(--accent);
  transform: scale(1.05);
}
.theme-toggle:focus-visible {
  outline: 2px solid white;
  outline-offset: 2px;
}
.icon { font-size: 1.1rem; }
</style>
