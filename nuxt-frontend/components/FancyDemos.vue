<template>
  <div class="fancy-demos">
    <p class="section-desc">A showcase of polished, interactive UI patterns built with pure CSS + Vue.</p>

    <!-- ===== 1. Glassmorphic Stats ===== -->
    <section class="demo-section glass-section">
      <h3>1. Glassmorphism Cards</h3>
      <div class="glass-grid">
        <div v-for="card in glassCards" :key="card.label" class="glass-card" :style="{ '--glow': card.color }">
          <div class="glass-icon">{{ card.icon }}</div>
          <div class="glass-value">{{ animatedValue(card.value) }}</div>
          <div class="glass-label">{{ card.label }}</div>
          <div class="glass-trend" :class="card.up ? 'up' : 'down'">{{ card.up ? '↑' : '↓' }} {{ card.pct }}%</div>
        </div>
      </div>
    </section>

    <!-- ===== 2. Kanban Board ===== -->
    <section class="demo-section">
      <h3>2. Kanban Board <span class="badge-new">Drag & Drop</span></h3>
      <div class="kanban-board">
        <div v-for="col in kanban" :key="col.title" class="kanban-col" @dragover.prevent @drop="onDrop(col.title)">
          <div class="kanban-header" :style="{ background: col.color }">{{ col.title }} <span class="kanban-count">{{ col.items.length }}</span></div>
          <div class="kanban-items">
            <div v-for="item in col.items" :key="item.id" class="kanban-card" :draggable="true" @dragstart="onDragStart(item, col.title)">
              <div class="kanban-card-top">
                <span class="kanban-tag" :style="{ background: tagColors[item.tag] }">{{ item.tag }}</span>
                <span class="kanban-priority" :class="item.priority">{{ item.priority }}</span>
              </div>
              <p class="kanban-title">{{ item.title }}</p>
              <div class="kanban-footer">
                <span class="kanban-avatar">{{ item.assignee[0] }}</span>
                <span class="kanban-comments">💬 {{ item.comments }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 3. Pricing Table ===== -->
    <section class="demo-section">
      <h3>3. Pricing Table <span class="badge-new">Animated</span></h3>
      <div class="pricing-toggle">
        <span :class="{ active: !yearly }">Monthly</span>
        <label class="toggle-switch"><input type="checkbox" v-model="yearly" /><span class="toggle-slider"></span></label>
        <span :class="{ active: yearly }">Yearly <small>save 20%</small></span>
      </div>
      <div class="pricing-grid">
        <div v-for="plan in pricingPlans" :key="plan.name" class="pricing-card" :class="{ featured: plan.featured }">
          <div v-if="plan.featured" class="featured-badge">Most Popular</div>
          <div class="pricing-icon">{{ plan.icon }}</div>
          <h4>{{ plan.name }}</h4>
          <div class="pricing-amount"><span class="currency">$</span><span class="amount">{{ yearly ? plan.yearly : plan.monthly }}</span><span class="period">/mo</span></div>
          <ul class="pricing-features"><li v-for="f in plan.features" :key="f" class="pricing-feature">✓ {{ f }}</li></ul>
          <button class="pricing-btn" :class="{ featured: plan.featured }">{{ plan.featured ? 'Start Free Trial' : 'Get Started' }}</button>
        </div>
      </div>
    </section>

    <!-- ===== 4. Typewriter Effect ===== -->
    <section class="demo-section">
      <h3>4. Typewriter Effect</h3>
      <div class="typewriter-box">
        <div class="typewriter-container">
          <span class="typewriter-prefix">const message = "</span>
          <span class="typewriter-text" :key="typedText">{{ typedText }}</span>
          <span class="typewriter-cursor">|</span>
          <span class="typewriter-suffix">";</span>
        </div>
        <div class="typewriter-controls">
          <button @click="cycleTypewriter" class="tw-btn">Cycle Message</button>
          <button @click="resetTypewriter" class="tw-btn secondary">Reset</button>
        </div>
      </div>
    </section>

    <!-- ===== 5. 3D Tilt Cards ===== -->
    <section class="demo-section">
      <h3>5. 3D Tilt Cards <span class="badge-new">Mouse Follow</span></h3>
      <div class="tilt-grid">
        <div v-for="t in tiltCards" :key="t.title" class="tilt-card" :style="{ '--hue': t.hue }" @mousemove="onTiltMove($event, t.id)" @mouseleave="onTiltLeave(t.id)" :ref="el => { if (el) tiltRefs[t.id] = el as HTMLElement }">
          <div class="tilt-shine" :ref="el => { if (el) shineRefs[t.id] = el as HTMLElement }"></div>
          <div class="tilt-icon">{{ t.icon }}</div>
          <h4>{{ t.title }}</h4>
          <p>{{ t.desc }}</p>
        </div>
      </div>
    </section>

    <!-- ===== 6. Radial Progress Rings ===== -->
    <section class="demo-section">
      <h3>6. Radial Progress Rings</h3>
      <div class="radial-grid">
        <div v-for="r in radialItems" :key="r.label" class="radial-card">
          <svg class="radial-svg" viewBox="0 0 120 120">
            <circle class="radial-bg" cx="60" cy="60" r="50" />
            <circle class="radial-progress" cx="60" cy="60" r="50" :style="{ strokeDashoffset: calcOffset(r.pct), '--stroke': r.color }" />
            <text x="60" y="60" text-anchor="middle" dominant-baseline="central" class="radial-text">{{ r.pct }}%</text>
          </svg>
          <div class="radial-label">{{ r.label }}</div>
        </div>
      </div>
    </section>

    <!-- ===== 7. Floating Particles ===== -->
    <section class="demo-section">
      <h3>7. Floating Particles</h3>
      <div class="particle-container" ref="particleContainer">
        <div v-for="p in particles" :key="p.id" class="particle" :style="{ left: p.x+'%', top: p.y+'%', width: p.size+'px', height: p.size+'px', background: p.color, animationDelay: p.delay+'s', animationDuration: p.duration+'s' }"></div>
        <div class="particle-overlay"><p>Hover over this area</p><small>{{ particleCount }} particles floating</small></div>
      </div>
    </section>

    <!-- ===== 8. Animated Gradient Border ===== -->
    <section class="demo-section">
      <h3>8. Animated Gradient Borders</h3>
      <div class="grad-border-grid">
        <div v-for="item in gradientBorderItems" :key="item.label" class="grad-border-card">
          <div class="grad-border-bg"></div>
          <div class="grad-border-content">
            <div class="grad-icon">{{ item.icon }}</div>
            <h4>{{ item.label }}</h4>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 9. Neumorphic UI ===== -->
    <section class="demo-section neumorphic-section">
      <h3>9. Neumorphism <span class="badge-new">Soft UI</span></h3>
      <div class="neumorphic-grid">
        <div class="neu-card">
          <div class="neu-icon">🔊</div>
          <div class="neu-label">Volume</div>
          <div class="neu-slider-track">
            <div class="neu-slider-fill" :style="{ width: volume + '%' }"></div>
            <div class="neu-slider-thumb" :style="{ left: volume + '%' }"></div>
          </div>
          <div class="neu-value">{{ volume }}%</div>
          <div class="neu-buttons">
            <button class="neu-btn" @click="volume = Math.max(0, volume - 10)">−</button>
            <button class="neu-btn" @click="volume = 50">↺</button>
            <button class="neu-btn" @click="volume = Math.min(100, volume + 10)">+</button>
          </div>
        </div>
        <div class="neu-card">
          <div class="neu-icon">☀️</div>
          <div class="neu-label">Brightness</div>
          <div class="neu-slider-track">
            <div class="neu-slider-fill" :style="{ width: brightness + '%' }"></div>
            <div class="neu-slider-thumb" :style="{ left: brightness + '%' }"></div>
          </div>
          <div class="neu-value">{{ brightness }}%</div>
          <div class="neu-buttons">
            <button class="neu-btn" @click="brightness = Math.max(0, brightness - 10)">−</button>
            <button class="neu-btn" @click="brightness = 70">↺</button>
            <button class="neu-btn" @click="brightness = Math.min(100, brightness + 10)">+</button>
          </div>
        </div>
        <div class="neu-card">
          <div class="neu-icon">🌡️</div>
          <div class="neu-label">Temperature</div>
          <div class="neu-value" style="font-size:1.3rem">{{ temperature }}°C</div>
          <div class="neu-buttons">
            <button class="neu-btn" @click="temperature = Math.max(10, temperature - 1)">−</button>
            <button class="neu-btn" @click="temperature = 22">↺</button>
            <button class="neu-btn" @click="temperature = Math.min(40, temperature + 1)">+</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 10. Flip Cards (3D Backface) ===== -->
    <section class="demo-section">
      <h3>10. 3D Flip Cards <span class="badge-new">Hover to Flip</span></h3>
      <div class="flip-grid">
        <div v-for="f in flipItems" :key="f.front.title" class="flip-card" @click="f.flipped = !f.flipped">
          <div class="flip-inner" :class="{ flipped: f.flipped }">
            <div class="flip-front">
              <div class="flip-front-bg" :style="{ background: f.color }">{{ f.front.icon }}</div>
              <h4>{{ f.front.title }}</h4>
              <p>{{ f.front.desc }}</p>
            </div>
            <div class="flip-back" :style="{ background: f.color }">
              <div class="flip-back-icon">{{ f.back.icon }}</div>
              <h4>{{ f.back.title }}</h4>
              <p>{{ f.back.desc }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 11. Shimmer Loading Skeleton ===== -->
    <section class="demo-section">
      <h3>11. Shimmer Loading Effect</h3>
      <div class="shimmer-profile">
        <div class="shimmer-avatar shimmer-pulse"></div>
        <div class="shimmer-lines">
          <div class="shimmer-line shimmer-pulse" style="width:50%"></div>
          <div class="shimmer-line shimmer-pulse" style="width:75%"></div>
          <div class="shimmer-line shimmer-pulse" style="width:40%"></div>
        </div>
      </div>
      <div class="shimmer-cards">
        <div v-for="i in 3" :key="i" class="shimmer-card shimmer-pulse">
          <div class="shimmer-card-bar shimmer-pulse" style="height:80px"></div>
          <div class="shimmer-card-line shimmer-pulse" style="width:60%"></div>
          <div class="shimmer-card-line shimmer-pulse" style="width:80%"></div>
        </div>
      </div>
      <div class="shimmer-note">Refresh page to replay shimmer animation</div>
    </section>

    <!-- ===== 12. Animated Notification Bell ===== -->
    <section class="demo-section">
      <h3>12. Notification Bell</h3>
      <div class="notif-demo">
        <div class="notif-bell-wrapper">
                <button class="notif-bell" :class="{ ringing: notifRinging }" @click="notifRinging = true; notifCount++; notifId++; notifications.unshift({ id: notifId, text: notifMsgs[Math.floor(Math.random()*notifMsgs.length)], color: colors[Math.floor(Math.random()*colors.length)], time: 0 }); setTimeout(() => notifRinging = false, 1500)">
            <span class="bell-icon">🔔</span>
            <span class="bell-badge">{{ notifCount }}</span>
          </button>
          <p>Click the bell!</p>
        </div>
        <div class="notif-list">
          <TransitionGroup name="notif">
            <div v-for="n in notifications" :key="n.id" class="notif-item" :style="{ borderLeftColor: n.color }">
              <span class="notif-dot" :style="{ background: n.color }"></span>
              <span class="notif-text">{{ n.text }}</span>
              <span class="notif-time">{{ n.time }}s ago</span>
            </div>
          </TransitionGroup>
          <div v-if="notifications.length === 0" class="notif-empty">No notifications yet. Click the bell!</div>
        </div>
      </div>
    </section>

    <!-- ===== 13. Animated Gradient Text ===== -->
    <section class="demo-section">
      <h3>13. Animated Gradient Text</h3>
      <div class="gradient-text-demo">
        <h2 class="gradient-text gradient-1">Animated Gradient</h2>
        <h2 class="gradient-text gradient-2">Text Effects</h2>
        <h2 class="gradient-text gradient-3">Pure CSS Magic</h2>
        <p class="gradient-text gradient-4" style="font-size:1rem;font-weight:400">Even paragraph text can have animated gradients!</p>
      </div>
    </section>

    <!-- ===== 14. Magnetic Button ===== -->
    <section class="demo-section">
      <h3>14. Magnetic Buttons</h3>
      <div class="magnetic-demo">
        <div v-for="m in magneticItems" :key="m.label" class="magnetic-wrapper" @mousemove="onMagneticMove($event, m.id)" @mouseleave="onMagneticLeave(m.id)" :ref="el => { if (el) magneticRefs[m.id] = el as HTMLElement }">
          <button class="magnetic-btn" :style="{ background: m.color }">
            <span class="magnetic-icon">{{ m.icon }}</span>
            <span>{{ m.label }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- ===== 15. Animated Countdown Timer ===== -->
    <section class="demo-section">
      <h3>15. Animated Countdown</h3>
      <div class="countdown-demo">
        <div class="countdown-display">
          <div class="countdown-segment">
            <span class="countdown-number" :key="countdownMins">{{ padZero(countdownMins) }}</span>
            <span class="countdown-label">Minutes</span>
          </div>
          <span class="countdown-sep">:</span>
          <div class="countdown-segment">
            <span class="countdown-number" :key="countdownSecs">{{ padZero(countdownSecs) }}</span>
            <span class="countdown-label">Seconds</span>
          </div>
        </div>
        <div class="countdown-bar-track">
          <div class="countdown-bar-fill" :style="{ width: countdownPct + '%' }" :class="{ warning: countdownPct < 30, danger: countdownPct < 15 }"></div>
        </div>
        <div class="countdown-controls">
          <button class="tw-btn" @click="startCountdown" :disabled="countdownRunning">{{ countdownRunning ? 'Running...' : 'Start (60s)' }}</button>
          <button class="tw-btn secondary" @click="resetCountdown">Reset</button>
        </div>
      </div>
    </section>

    <!-- ===== 16. Image Comparison Slider ===== -->
    <section class="demo-section">
      <h3>16. Image Comparison Slider</h3>
      <div class="comparison-demo">
        <div class="comparison-container" ref="comparisonRef" @mousemove="onComparisonMove" @mouseleave="onComparisonLeave">
          <div class="comparison-before">
            <div class="comparison-label">Light Mode</div>
          </div>
          <div class="comparison-after" :style="{ clipPath: `inset(0 ${100 - comparisonPos}% 0 0)` }">
            <div class="comparison-label dark">Dark Mode</div>
          </div>
          <div class="comparison-handle" :style="{ left: comparisonPos + '%' }">
            <span class="comparison-arrow">◀</span>
            <span class="comparison-arrow">▶</span>
          </div>
        </div>
        <input type="range" min="0" max="100" v-model.number="comparisonPos" class="comparison-range" />
      </div>
    </section>

    <!-- ===== 17. Wave SVG Animation ===== -->
    <section class="demo-section">
      <h3>17. Animated SVG Waves</h3>
      <div class="wave-demo">
        <svg class="wave-svg" :class="{ 'wave-slow': waveSpeed === 6 }" viewBox="0 0 1200 200" preserveAspectRatio="none">
          <path class="wave-path wave-1" d="M0,100 C300,0 600,200 1200,100 L1200,200 L0,200 Z" />
          <path class="wave-path wave-2" d="M0,120 C200,40 500,160 1200,120 L1200,200 L0,200 Z" />
          <path class="wave-path wave-3" d="M0,140 C150,80 400,180 1200,140 L1200,200 L0,200 Z" />
        </svg>
        <div class="wave-controls">
          <button class="tw-btn" @click="waveSpeed = waveSpeed === 3 ? 6 : 3">Toggle Speed</button>
          <div class="wave-info">Speed: {{ waveSpeed === 3 ? 'Fast' : 'Slow' }}</div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'

// ===== 1. Glass =====
const glassCards = [
  { icon: '💰', label: 'Revenue', value: 12480, up: true, pct: 12.5, color: '#00dc82' },
  { icon: '👥', label: 'Users', value: 8450, up: true, pct: 8.3, color: '#667eea' },
  { icon: '📦', label: 'Orders', value: 3620, up: false, pct: 3.1, color: '#ff6b6b' },
  { icon: '⭐', label: 'Rating', value: 4.8, up: true, pct: 2.4, color: '#ffd93d' },
]
function animatedValue(val: number) { return Number.isInteger(val) ? val.toLocaleString() : val.toFixed(1) }

// ===== 2. Kanban =====
const tagColors: Record<string, string> = { Feature: '#667eea', Bug: '#ff6b6b', Design: '#00dc82', Docs: '#ffd93d' }
interface KanbanItem { id: number; title: string; tag: string; priority: string; assignee: string; comments: number }
const kanban = ref([
  { title: 'To Do', color: '#667eea', items: [{ id: 1, title: 'User authentication flow', tag: 'Feature', priority: 'High', assignee: 'Alice', comments: 3 }, { id: 2, title: 'Fix login button alignment', tag: 'Bug', priority: 'Low', assignee: 'Bob', comments: 1 }, { id: 3, title: 'Design system updates', tag: 'Design', priority: 'Medium', assignee: 'Carol', comments: 5 }] },
  { title: 'In Progress', color: '#ffd93d', items: [{ id: 4, title: 'Dashboard charts', tag: 'Feature', priority: 'High', assignee: 'Alice', comments: 2 }, { id: 5, title: 'API documentation', tag: 'Docs', priority: 'Medium', assignee: 'Bob', comments: 0 }] },
  { title: 'Done', color: '#00dc82', items: [{ id: 6, title: 'Setup CI/CD pipeline', tag: 'Feature', priority: 'High', assignee: 'Carol', comments: 4 }, { id: 7, title: 'Color contrast fix', tag: 'Bug', priority: 'Low', assignee: 'Alice', comments: 1 }, { id: 8, title: 'Onboarding screens', tag: 'Design', priority: 'Medium', assignee: 'Bob', comments: 3 }] },
])
let dragItem: KanbanItem | null = null; let dragFrom: string | null = null
function onDragStart(item: KanbanItem, from: string) { dragItem = item; dragFrom = from }
function onDrop(to: string) {
  if (!dragItem || !dragFrom || dragFrom === to) return
  const fromCol = kanban.value.find(c => c.title === dragFrom)
  const toCol = kanban.value.find(c => c.title === to)
  if (fromCol && toCol) { fromCol.items = fromCol.items.filter(i => i.id !== dragItem!.id); toCol.items.push({ ...dragItem! }) }
  dragItem = null; dragFrom = null
}

// ===== 3. Pricing =====
const yearly = ref(false)
const pricingPlans = [
  { icon: '🌱', name: 'Starter', monthly: 9, yearly: 7, features: ['5 projects', '10GB storage', 'Basic analytics', 'Email support'], featured: false },
  { icon: '🚀', name: 'Pro', monthly: 29, yearly: 23, features: ['Unlimited projects', '100GB storage', 'Advanced analytics', 'Priority support', 'Custom domain'], featured: true },
  { icon: '🏢', name: 'Enterprise', monthly: 99, yearly: 79, features: ['Everything in Pro', '1TB storage', 'AI-powered insights', '24/7 phone support', 'SSO & audit logs'], featured: false },
]

// ===== 4. Typewriter =====
const messages = ['Hello, world!', 'Welcome to Nuxt 3!', 'This is a typewriter effect.', 'Built with pure CSS + Vue.', 'No external dependencies!']
const typedText = ref(messages[0]); let msgIndex = 0
function cycleTypewriter() { msgIndex = (msgIndex + 1) % messages.length; typedText.value = messages[msgIndex] }
function resetTypewriter() { msgIndex = 0; typedText.value = messages[0] }

// ===== 5. Tilt =====
const tiltRefs: Record<number, HTMLElement> = {}; const shineRefs: Record<number, HTMLElement> = {}
const tiltCards = [
  { id: 1, icon: '🎨', title: 'UI Design', desc: 'Beautiful interfaces with smooth interactions.', hue: 220 },
  { id: 2, icon: '⚡', title: 'Performance', desc: 'Lightning fast renders and animations.', hue: 140 },
  { id: 3, icon: '🔮', title: 'Magic', desc: '3D transforms with mouse tracking.', hue: 300 },
]
function onTiltMove(event: MouseEvent, id: number) {
  const card = tiltRefs[id]; const shine = shineRefs[id]
  if (!card || !shine) return
  const rect = card.getBoundingClientRect()
  const x = event.clientX - rect.left; const y = event.clientY - rect.top
  const cx = rect.width / 2; const cy = rect.height / 2
  card.style.transform = `perspective(500px) rotateX(${((y-cy)/cy)*-15}deg) rotateY(${((x-cx)/cx)*15}deg)`
  shine.style.background = `radial-gradient(circle at ${x/rect.width*100}% ${y/rect.height*100}%, rgba(255,255,255,0.2), transparent 60%)`
  shine.style.opacity = '1'
}
function onTiltLeave(id: number) { const card = tiltRefs[id]; const shine = shineRefs[id]; if (card) card.style.transform = 'perspective(500px) rotateX(0) rotateY(0)'; if (shine) shine.style.opacity = '0' }

// ===== 6. Radial =====
const radialItems = [
  { label: 'CPU', pct: 72, color: '#667eea' }, { label: 'Memory', pct: 45, color: '#00dc82' },
  { label: 'Disk', pct: 88, color: '#ff6b6b' }, { label: 'Network', pct: 34, color: '#ffd93d' },
]
const circumference = 2 * Math.PI * 50
function calcOffset(pct: number) { return circumference - (pct / 100) * circumference }

// ===== 7. Particles =====
const particleCount = 30; const colors = ['#667eea', '#00dc82', '#ff6b6b', '#ffd93d', '#764ba2', '#4d96ff']
const notifMsgs = ['New message received', 'Task completed', 'System update available', 'You have a new follower']
const particles = ref<{ id: number; x: number; y: number; size: number; color: string; delay: number; duration: number }[]>([])
onMounted(() => { for (let i = 0; i < particleCount; i++) particles.value.push({ id: i, x: Math.random()*100, y: Math.random()*100, size: Math.random()*6+3, color: colors[Math.floor(Math.random()*colors.length)], delay: Math.random()*5, duration: Math.random()*4+3 }) })

// ===== 8. Gradient Border =====
const gradientBorderItems = [
  { icon: '🔥', label: 'Trending', desc: 'Hot topics and viral content' },
  { icon: '💎', label: 'Premium', desc: 'Exclusive member benefits' },
  { icon: '🌈', label: 'Colorful', desc: 'Vibrant animated gradients' },
  { icon: '✨', label: 'Featured', desc: 'Curated best picks' },
]

// ===== 9. Neumorphism =====
const volume = ref(65); const brightness = ref(70); const temperature = ref(22)

// ===== 10. Flip Cards =====
const flipItems = reactive([
  { front: { icon: '🚀', title: 'Space', desc: 'Explore the cosmos' }, back: { icon: '🌌', title: 'Nebula', desc: 'Clouds of gas and dust in deep space' }, color: 'linear-gradient(135deg,#667eea,#764ba2)', flipped: false },
  { front: { icon: '🏔️', title: 'Mountain', desc: 'Climb to the summit' }, back: { icon: '🌲', title: 'Forest', desc: 'Ancient trees and hidden trails await' }, color: 'linear-gradient(135deg,#00dc82,#009f5e)', flipped: false },
  { front: { icon: '🌊', title: 'Ocean', desc: 'Dive into the deep' }, back: { icon: '🐠', title: 'Reef', desc: 'Coral gardens teeming with marine life' }, color: 'linear-gradient(135deg,#4d96ff,#2b5fc9)', flipped: false },
])

// ===== 12. Notification =====
const notifRinging = ref(false); const notifCount = ref(3)
const notifications = ref<{ id: number; text: string; color: string; time: number }[]>([
  { id: 1, text: 'Welcome to the app!', color: '#667eea', time: 120 },
  { id: 2, text: 'Your profile is 70% complete', color: '#00dc82', time: 45 },
  { id: 3, text: 'New feature available', color: '#ffd93d', time: 12 },
])
let notifId = 3
setInterval(() => { notifications.value.forEach(n => n.time++) }, 1000)

// ===== 14. Magnetic =====
const magneticRefs: Record<number, HTMLElement> = {}
const magneticItems = [
  { id: 1, icon: '👍', label: 'Like', color: '#667eea' },
  { id: 2, icon: '💬', label: 'Comment', color: '#00dc82' },
  { id: 3, icon: '🔖', label: 'Save', color: '#ff6b6b' },
  { id: 4, icon: '📤', label: 'Share', color: '#ffd93d' },
]
function onMagneticMove(e: MouseEvent, id: number) {
  const el = magneticRefs[id]; if (!el) return
  const rect = el.getBoundingClientRect(); const x = e.clientX - rect.left - rect.width/2; const y = e.clientY - rect.top - rect.height/2
  const dist = Math.sqrt(x*x + y*y); const maxDist = 60
  if (dist < maxDist) { const pull = (1 - dist/maxDist) * 12; el.querySelector('button')!.style.transform = `translate(${x/dist*pull}px, ${y/dist*pull}px)` }
}
function onMagneticLeave(id: number) {
  const el = magneticRefs[id]; if (el) el.querySelector('button')!.style.transform = 'translate(0,0)'
}

// ===== 15. Countdown =====
const countdownMins = ref(1); const countdownSecs = ref(0); const countdownRunning = ref(false)
let countdownTimer: NodeJS.Timeout | null = null
const countdownPct = ref(100)
function padZero(n: number) { return n.toString().padStart(2, '0') }
function startCountdown() {
  if (countdownRunning.value) return
  countdownMins.value = 1; countdownSecs.value = 0; countdownRunning.value = true; countdownPct.value = 100
  countdownTimer = setInterval(() => {
    if (countdownSecs.value === 0) { if (countdownMins.value === 0) { clearInterval(countdownTimer!); countdownRunning.value = false; return }; countdownMins.value--; countdownSecs.value = 59 }
    else countdownSecs.value--
    countdownPct.value = (countdownMins.value * 60 + countdownSecs.value) / 60 * 100
  }, 1000)
}
function resetCountdown() { if (countdownTimer) clearInterval(countdownTimer); countdownMins.value = 1; countdownSecs.value = 0; countdownPct.value = 100; countdownRunning.value = false }

// ===== 16. Comparison =====
const comparisonPos = ref(50)
function onComparisonMove(e: MouseEvent) {
  const el = document.querySelector('.comparison-container'); if (!el) return
  const rect = el.getBoundingClientRect(); comparisonPos.value = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))
}
function onComparisonLeave() { comparisonPos.value = 50 }

// ===== 17. Wave =====
const waveSpeed = ref(3)
</script>

<style scoped>
.fancy-demos { display: flex; flex-direction: column; gap: 40px; }
.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 8px 0; }
.demo-section {
  background: var(--card-bg); border: 1px solid var(--border-color);
  border-radius: 12px; padding: 24px;
}
.demo-section h3 { margin: 0 0 16px 0; font-size: 1.1rem; color: var(--accent); display: flex; align-items: center; gap: 10px; }
.badge-new { font-size: 0.65rem; padding: 2px 10px; background: linear-gradient(135deg,#667eea,#764ba2); color: white; border-radius: 20px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; }

/* 1. Glass */
.glass-section { background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%) !important; }
.glass-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
.glass-card { position: relative; padding: 24px; background: rgba(255,255,255,0.06); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; overflow: hidden; transition: all 0.4s; }
.glass-card::before { content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle at 50% 50%, var(--glow), transparent 60%); opacity: 0.08; pointer-events: none; }
.glass-card:hover { transform: translateY(-4px) scale(1.02); border-color: var(--glow); box-shadow: 0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px var(--glow); }
.glass-icon { font-size: 2rem; margin-bottom: 8px; }
.glass-value { font-size: 2rem; font-weight: 800; color: white; font-variant-numeric: tabular-nums; }
.glass-label { font-size: 0.8rem; color: rgba(255,255,255,0.6); margin-top: 2px; }
.glass-trend { font-size: 0.8rem; font-weight: 600; margin-top: 8px; }
.glass-trend.up { color: var(--glow); } .glass-trend.down { color: #ff6b6b; }

/* 2. Kanban */
.kanban-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; min-height: 300px; }
@media (max-width: 700px) { .kanban-board { grid-template-columns: 1fr; } }
.kanban-col { background: rgba(0,0,0,0.03); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 8px; min-height: 200px; }
:root[data-theme="dark"] .kanban-col { background: rgba(255,255,255,0.03); }
.kanban-header { display: flex; justify-content: space-between; padding: 8px 12px; border-radius: 8px; color: white; font-weight: 600; font-size: 0.85rem; }
.kanban-count { background: rgba(255,255,255,0.2); padding: 0 8px; border-radius: 10px; font-size: 0.75rem; }
.kanban-card { background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; cursor: grab; transition: all 0.2s; }
.kanban-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
.kanban-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.kanban-tag { font-size: 0.65rem; padding: 2px 8px; color: white; border-radius: 8px; font-weight: 600; }
.kanban-priority { font-size: 0.65rem; padding: 1px 6px; border-radius: 6px; font-weight: 600; }
.kanban-priority.High { color: #d32f2f; background: rgba(211,47,47,0.1); }
.kanban-priority.Medium { color: #b8860b; background: rgba(255,217,61,0.15); }
.kanban-priority.Low { color: #00a86b; background: rgba(0,220,130,0.1); }
.kanban-title { font-size: 0.85rem; color: var(--text-primary); margin: 0 0 8px 0; font-weight: 500; }
.kanban-footer { display: flex; justify-content: space-between; align-items: center; }
.kanban-avatar { width: 24px; height: 24px; border-radius: 50%; background: var(--accent); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; }
.kanban-comments { font-size: 0.75rem; color: var(--text-secondary); }

/* 3. Pricing */
.pricing-toggle { display: flex; align-items: center; gap: 12px; justify-content: center; margin-bottom: 24px; font-size: 0.9rem; color: var(--text-secondary); }
.pricing-toggle span.active { color: var(--accent); font-weight: 600; }
.pricing-toggle small { font-size: 0.7rem; color: #00dc82; margin-left: 4px; }
.toggle-switch { position: relative; display: inline-block; width: 48px; height: 26px; }
.toggle-switch input { opacity: 0; width: 0; height: 0; }
.toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background: var(--border-color); border-radius: 26px; transition: 0.3s; }
.toggle-slider::before { content: ''; position: absolute; height: 20px; width: 20px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.3s; }
.toggle-switch input:checked + .toggle-slider { background: var(--accent); }
.toggle-switch input:checked + .toggle-slider::before { transform: translateX(22px); }
.pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
.pricing-card { position: relative; padding: 28px 24px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 16px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; transition: all 0.3s; }
.pricing-card:hover { transform: translateY(-4px); }
.pricing-card.featured { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent), 0 8px 32px rgba(102,126,234,0.15); transform: scale(1.05); }
.featured-badge { position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg,#667eea,#764ba2); color: white; font-size: 0.7rem; font-weight: 700; padding: 4px 14px; border-radius: 20px; white-space: nowrap; }
.pricing-icon { font-size: 2.5rem; }
.pricing-card h4 { margin: 0; color: var(--text-primary); font-size: 1.1rem; }
.currency { font-size: 1.2rem; font-weight: 700; color: var(--text-primary); }
.amount { font-size: 3rem; font-weight: 800; color: var(--accent); font-variant-numeric: tabular-nums; transition: all 0.3s; }
.period { color: var(--text-secondary); font-size: 0.9rem; }
.pricing-features { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; width: 100%; }
.pricing-feature { font-size: 0.85rem; color: var(--text-secondary); text-align: left; padding: 4px 0; }
.pricing-btn { margin-top: 8px; padding: 12px 32px; font-size: 0.9rem; font-weight: 600; background: var(--card-bg); color: var(--accent); border: 2px solid var(--border-color); border-radius: 10px; cursor: pointer; transition: all 0.3s; width: 100%; }
.pricing-btn:hover { border-color: var(--accent); }
.pricing-btn.featured { background: var(--accent); color: white; border-color: var(--accent); }
.pricing-btn.featured:hover { filter: brightness(1.1); }

/* 4. Typewriter */
.typewriter-box { display: flex; flex-direction: column; gap: 16px; align-items: center; }
.typewriter-container { font-family: 'JetBrains Mono','Fira Code',monospace; font-size: 1.2rem; padding: 20px 24px; background: #1e1e2e; color: #cdd6f4; border-radius: 12px; min-height: 60px; display: flex; align-items: center; flex-wrap: wrap; }
.typewriter-prefix { color: #6c7086; }
.typewriter-text { color: #a6e3a1; display: inline-block; overflow: hidden; white-space: nowrap; animation: typing 2s steps(30,end); max-width: 300px; }
.typewriter-cursor { color: #a6e3a1; animation: blink 0.8s step-end infinite; margin-left: 2px; }
.typewriter-suffix { color: #6c7086; }
@keyframes typing { from { max-width: 0; } to { max-width: 300px; } }
@keyframes blink { 50% { opacity: 0; } }
.tw-btn { padding: 8px 20px; font-size: 0.85rem; background: var(--accent); color: white; border: none; border-radius: 8px; cursor: pointer; }
.tw-btn.secondary { background: var(--card-bg); color: var(--text-primary); border: 1px solid var(--border-color); }
.tw-btn:hover { filter: brightness(1.1); }

/* 5. Tilt */
.tilt-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.tilt-card { position: relative; padding: 32px 20px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 16px; text-align: center; cursor: pointer; transition: transform 0.1s ease; transform: perspective(500px) rotateX(0) rotateY(0); overflow: hidden; }
.tilt-shine { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.2s; }
.tilt-icon { font-size: 3rem; margin-bottom: 12px; }
.tilt-card h4 { margin: 0 0 6px 0; color: var(--text-primary); }
.tilt-card p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; }

/* 6. Radial */
.radial-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; }
.radial-card { text-align: center; }
.radial-svg { width: 120px; height: 120px; transform: rotate(-90deg); }
.radial-bg { fill: none; stroke: var(--border-color); stroke-width: 8; }
.radial-progress { fill: none; stroke: var(--stroke,var(--accent)); stroke-width: 8; stroke-linecap: round; stroke-dasharray: 314.159; transition: stroke-dashoffset 1.5s ease; }
.radial-text { fill: var(--text-primary); font-size: 24px; font-weight: 700; transform: rotate(90deg); transform-origin: 60px 60px; }
.radial-label { font-size: 0.85rem; color: var(--text-secondary); margin-top: 8px; }

/* 7. Particles */
.particle-container { position: relative; height: 200px; background: linear-gradient(135deg,#0f0f23,#1a1a2e); border-radius: 12px; overflow: hidden; }
.particle-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; color: rgba(255,255,255,0.5); z-index: 1; pointer-events: none; }
.particle-overlay p { font-size: 1rem; margin: 0 0 4px 0; } .particle-overlay small { font-size: 0.75rem; }
.particle { position: absolute; border-radius: 50%; opacity: 0.5; animation: float linear infinite; pointer-events: none; }
@keyframes float { 0% { transform: translateY(0) scale(1); opacity: 0.5; } 50% { transform: translateY(-60px) scale(1.5); opacity: 0.8; } 100% { transform: translateY(0) scale(1); opacity: 0.5; } }

/* 8. Gradient Border */
.grad-border-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.grad-border-card { position: relative; padding: 3px; border-radius: 16px; overflow: hidden; }
.grad-border-bg { position: absolute; inset: -100%; background: conic-gradient(from var(--angle,0deg), #667eea, #764ba2, #ff6b6b, #ffd93d, #00dc82, #667eea); animation: spin 3s linear infinite; }
.grad-border-content { position: relative; padding: 24px; background: var(--card-bg); border-radius: 14px; text-align: center; }
.grad-icon { font-size: 2rem; margin-bottom: 8px; }
.grad-border-content h4 { margin: 0 0 4px 0; color: var(--text-primary); }
.grad-border-content p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; }
@property --angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
@keyframes spin { to { --angle: 360deg; } }

/* 9. Neumorphism */
.neumorphic-section { background: #e0e5ec !important; }
:root[data-theme="dark"] .neumorphic-section { background: #1a1a2e !important; }
.neumorphic-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 24px; }
.neu-card { padding: 28px; background: #e0e5ec; border-radius: 20px; box-shadow: 9px 9px 16px #b8bcc8, -9px -9px 16px #ffffff; display: flex; flex-direction: column; align-items: center; gap: 12px; transition: all 0.3s; }
:root[data-theme="dark"] .neu-card { background: #1a1a2e; box-shadow: 9px 9px 16px #111122, -9px -9px 16px #23234a; }
.neu-card:active { box-shadow: inset 9px 9px 16px #b8bcc8, inset -9px -9px 16px #ffffff; }
:root[data-theme="dark"] .neu-card:active { box-shadow: inset 9px 9px 16px #111122, inset -9px -9px 16px #23234a; }
.neu-icon { font-size: 2rem; }
.neu-label { font-weight: 600; color: var(--text-primary); font-size: 0.9rem; }
.neu-slider-track { position: relative; width: 100%; height: 8px; background: #d1d6e0; border-radius: 4px; box-shadow: inset 3px 3px 6px #b8bcc8, inset -3px -3px 6px #ffffff; }
:root[data-theme="dark"] .neu-slider-track { background: #12122a; box-shadow: inset 3px 3px 6px #0a0a1a, inset -3px -3px 6px #1c1c3a; }
.neu-slider-fill { height: 100%; background: var(--accent); border-radius: 4px; transition: width 0.3s; }
.neu-slider-thumb { position: absolute; top: 50%; transform: translate(-50%,-50%); width: 20px; height: 20px; background: #e0e5ec; border-radius: 50%; box-shadow: 3px 3px 6px #b8bcc8, -3px -3px 6px #ffffff; transition: left 0.3s; }
:root[data-theme="dark"] .neu-slider-thumb { background: #1a1a2e; box-shadow: 3px 3px 6px #111122, -3px -3px 6px #23234a; }
.neu-value { font-weight: 700; color: var(--accent); font-size: 1rem; }
.neu-buttons { display: flex; gap: 8px; }
.neu-btn { width: 40px; height: 40px; border-radius: 50%; border: none; background: #e0e5ec; box-shadow: 4px 4px 8px #b8bcc8, -4px -4px 8px #ffffff; cursor: pointer; font-size: 1rem; color: var(--text-primary); transition: all 0.1s; }
:root[data-theme="dark"] .neu-btn { background: #1a1a2e; box-shadow: 4px 4px 8px #111122, -4px -4px 8px #23234a; }
.neu-btn:active { box-shadow: inset 4px 4px 8px #b8bcc8, inset -4px -4px 8px #ffffff; }
:root[data-theme="dark"] .neu-btn:active { box-shadow: inset 4px 4px 8px #111122, inset -4px -4px 8px #23234a; }

/* 10. Flip Cards */
.flip-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; perspective: 800px; }
.flip-card { height: 220px; cursor: pointer; }
.flip-inner { position: relative; width: 100%; height: 100%; transition: transform 0.6s; transform-style: preserve-3d; }
.flip-inner.flipped { transform: rotateY(180deg); }
.flip-front, .flip-back { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 20px; }
.flip-front { background: var(--card-bg); border: 1px solid var(--border-color); }
.flip-front-bg { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
.flip-front h4, .flip-back h4 { margin: 0; color: var(--text-primary); }
.flip-front p, .flip-back p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; }
.flip-back { background: var(--accent); transform: rotateY(180deg); color: white; }
.flip-back-icon { font-size: 2.5rem; }
.flip-back h4 { color: white; } .flip-back p { color: rgba(255,255,255,0.8); }

/* 11. Shimmer */
.shimmer-profile { display: flex; align-items: center; gap: 16px; padding: 20px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; margin-bottom: 16px; }
.shimmer-avatar { width: 60px; height: 60px; border-radius: 50%; background: var(--border-color); flex-shrink: 0; }
.shimmer-lines { flex: 1; display: flex; flex-direction: column; gap: 12px; }
.shimmer-line { height: 14px; border-radius: 7px; background: var(--border-color); }
.shimmer-pulse { animation: shimmer 2s ease-in-out infinite; background: linear-gradient(90deg, var(--border-color) 25%, rgba(255,255,255,0.15) 50%, var(--border-color) 75%); background-size: 200% 100%; }
@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
.shimmer-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.shimmer-card { padding: 0; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; }
.shimmer-card-bar { width: 100%; }
.shimmer-card-line { height: 12px; border-radius: 6px; margin: 12px; }
.shimmer-note { text-align: center; color: var(--text-secondary); font-size: 0.8rem; margin-top: 8px; font-style: italic; }

/* 12. Notification */
.notif-demo { display: grid; grid-template-columns: 200px 1fr; gap: 24px; }
@media (max-width: 600px) { .notif-demo { grid-template-columns: 1fr; } }
.notif-bell-wrapper { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
.notif-bell { position: relative; width: 72px; height: 72px; border-radius: 50%; border: none; background: var(--card-bg); box-shadow: 0 4px 20px rgba(0,0,0,0.1); cursor: pointer; transition: all 0.3s; }
.notif-bell:hover { transform: scale(1.05); }
.notif-bell.ringing { animation: ring 0.4s ease infinite; }
@keyframes ring { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-15deg); } 75% { transform: rotate(15deg); } }
.bell-icon { font-size: 1.8rem; }
.bell-badge { position: absolute; top: -4px; right: -4px; width: 24px; height: 24px; border-radius: 50%; background: #ff6b6b; color: white; font-size: 0.7rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.notif-list { max-height: 220px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
.notif-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: var(--card-bg); border: 1px solid var(--border-color); border-left: 3px solid; border-radius: 8px; font-size: 0.85rem; }
.notif-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.notif-text { flex: 1; color: var(--text-primary); }
.notif-time { color: var(--text-secondary); font-size: 0.75rem; white-space: nowrap; }
.notif-empty { color: var(--text-secondary); text-align: center; padding: 40px; font-style: italic; }
.notif-enter-active { animation: slideDown 0.3s ease; }
.notif-leave-active { animation: slideDown 0.3s ease reverse; }
@keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }

/* 13. Gradient Text */
.gradient-text-demo { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 20px; }
.gradient-text { margin: 0; background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: gradientShift 3s ease infinite; }
.gradient-1 { background-image: linear-gradient(90deg, #667eea, #764ba2, #667eea); }
.gradient-2 { background-image: linear-gradient(90deg, #ff6b6b, #ffd93d, #ff6b6b); }
.gradient-3 { background-image: linear-gradient(90deg, #00dc82, #4d96ff, #00dc82); }
.gradient-4 { background-image: linear-gradient(90deg, #667eea, #00dc82, #ff6b6b, #667eea); }
@keyframes gradientShift { 0% { background-position: 0% center; } 50% { background-position: 100% center; } 100% { background-position: 0% center; } }

/* 14. Magnetic */
.magnetic-demo { display: flex; gap: 24px; justify-content: center; flex-wrap: wrap; }
.magnetic-wrapper { width: 120px; height: 100px; display: flex; align-items: center; justify-content: center; }
.magnetic-btn { display: flex; align-items: center; gap: 6px; padding: 14px 28px; border: none; border-radius: 12px; color: white; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: transform 0.15s ease; will-change: transform; }
.magnetic-icon { font-size: 1.1rem; }

/* 15. Countdown */
.countdown-demo { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.countdown-display { display: flex; align-items: center; gap: 8px; }
.countdown-segment { text-align: center; }
.countdown-number { font-size: 4rem; font-weight: 800; color: var(--accent); font-variant-numeric: tabular-nums; font-family: 'JetBrains Mono', monospace; transition: all 0.3s; }
.countdown-sep { font-size: 3rem; font-weight: 800; color: var(--text-secondary); margin-top: -10px; }
.countdown-label { display: block; font-size: 0.75rem; color: var(--text-secondary); margin-top: -8px; }
.countdown-bar-track { width: 100%; max-width: 300px; height: 8px; background: var(--border-color); border-radius: 4px; overflow: hidden; }
.countdown-bar-fill { height: 100%; background: var(--accent); border-radius: 4px; transition: width 1s linear; }
.countdown-bar-fill.warning { background: #ffd93d; }
.countdown-bar-fill.danger { background: #ff6b6b; }
.countdown-controls { display: flex; gap: 8px; }

/* 16. Comparison */
.comparison-demo { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.comparison-container { position: relative; width: 100%; height: 200px; border-radius: 12px; overflow: hidden; cursor: col-resize; user-select: none; }
.comparison-before, .comparison-after { position: absolute; inset: 0; display: flex; align-items: flex-start; justify-content: flex-end; padding: 12px; }
.comparison-before { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); }
.comparison-after { background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%); }
.comparison-label { padding: 4px 12px; background: rgba(0,0,0,0.6); color: white; border-radius: 6px; font-size: 0.8rem; }
.comparison-label.dark { background: rgba(255,255,255,0.15); }
.comparison-handle { position: absolute; top: 0; bottom: 0; width: 4px; background: white; transform: translateX(-2px); display: flex; align-items: center; justify-content: center; gap: 2px; }
.comparison-arrow { font-size: 0.6rem; color: white; }
.comparison-range { width: 100%; max-width: 300px; accent-color: var(--accent); }

/* 17. Waves */
.wave-demo { display: flex; flex-direction: column; gap: 12px; align-items: center; }
.wave-svg { width: 100%; height: 120px; }
.wave-path { animation: waveMove 3s ease-in-out infinite alternate; }
.wave-slow .wave-path { animation-duration: 8s; }
.wave-1 { fill: rgba(102,126,234,0.3); }
.wave-2 { fill: rgba(102,126,234,0.2); animation-delay: -1s; }
.wave-3 { fill: rgba(102,126,234,0.1); animation-delay: -2s; }
@keyframes waveMove {
  0% { transform: translateY(0) scaleY(1); }
  50% { transform: translateY(-15px) scaleY(1.1); }
  100% { transform: translateY(-5px) scaleY(0.9); }
}
.wave-info { font-size: 0.85rem; color: var(--text-secondary); }
</style>
