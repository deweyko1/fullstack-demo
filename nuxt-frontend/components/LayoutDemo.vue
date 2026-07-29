<template>
  <div class="layout-demo">
    <p class="section-desc">Various CSS layout patterns built with Flexbox, Grid, and more.</p>

    <!-- Layout 1: CSS Grid Card Grid -->
    <section class="layout-section">
      <h3>1. CSS Grid — Card Grid</h3>
      <div class="card-grid">
        <div v-for="i in 6" :key="'grid-' + i" class="grid-card">
          <div class="grid-card-icon">{{ emojis[i % emojis.length] }}</div>
          <h4>Card {{ i }}</h4>
          <p>This card is auto-placed by CSS Grid with responsive columns.</p>
        </div>
      </div>
    </section>

    <!-- Layout 2: Holy Grail Sidebar Layout -->
    <section class="layout-section">
      <h3>2. Holy Grail — Sidebar + Main</h3>
      <div class="holy-grail">
        <aside class="hg-sidebar">
          <div class="sidebar-item" v-for="i in 5" :key="'side-' + i">
            <span class="sidebar-icon">{{ sidebarIcons[i % sidebarIcons.length] }}</span>
            <span>Menu Item {{ i }}</span>
          </div>
        </aside>
        <main class="hg-main">
          <div class="hg-header">Page Header / Breadcrumbs</div>
          <div class="hg-content">
            <p>Main content area. This layout uses CSS Grid to create a fixed sidebar with a flexible main area. The sidebar stays at 220px while the main content fills the remaining space.</p>
            <p>It also demonstrates a sticky header pattern within the main area.</p>
            <div class="content-cards">
              <span v-for="i in 4" :key="'c-' + i" class="content-chip">Content Block {{ i }}</span>
            </div>
          </div>
          <div class="hg-footer">Footer within main</div>
        </main>
      </div>
    </section>

    <!-- Layout 3: Flexbox Centering -->
    <section class="layout-section">
      <h3>3. Flexbox — Centering & Distribution</h3>
      <div class="flex-demo">
        <p class="flex-caption">Perfect center (justify-content + align-items)</p>
        <div class="flex-center-box">
          <div class="center-item">Centered</div>
        </div>
        <p class="flex-caption">Space-between distribution</p>
        <div class="flex-between">
          <div class="flex-item" v-for="i in 4" :key="'fb-' + i">Item {{ i }}</div>
        </div>
        <p class="flex-caption">Space-around with wrapping</p>
        <div class="flex-around">
          <div class="flex-item" v-for="i in 7" :key="'fa-' + i">Card {{ i }}</div>
        </div>
      </div>
    </section>

    <!-- Layout 4: Masonry / Pinterest-style -->
    <section class="layout-section">
      <h3>4. CSS Columns — Masonry Layout</h3>
      <div class="masonry">
        <div v-for="(item, i) in masonryItems" :key="'m-' + i" class="masonry-item" :style="{ height: item.h + 'px' }">
          <div class="masonry-badge">{{ item.label }}</div>
          <p>{{ item.text }}</p>
        </div>
      </div>
    </section>

    <!-- Layout 5: Tabs / Accordion -->
    <section class="layout-section">
      <h3>5. Accordion — Vertical Expand</h3>
      <div class="accordion">
        <div v-for="(item, i) in accordionItems" :key="'a-' + i" class="accordion-item">
          <button class="accordion-trigger" @click="toggleAccordion(i)">
            <span>{{ item.title }}</span>
            <span class="accordion-arrow" :class="{ open: openAccordion === i }">▾</span>
          </button>
          <div class="accordion-body" :class="{ open: openAccordion === i }">
            <div class="accordion-content">
              {{ item.content }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Layout 6: Timeline -->
    <section class="layout-section">
      <h3>6. Timeline — Vertical Stepper</h3>
      <div class="timeline">
        <div v-for="(step, i) in timelineSteps" :key="'tl-' + i" class="timeline-step">
          <div class="timeline-marker" :class="{ active: i <= currentTimelineStep }">
            <span>{{ i + 1 }}</span>
          </div>
          <div class="timeline-content" :class="{ active: i <= currentTimelineStep }">
            <h4>{{ step.title }}</h4>
            <p>{{ step.desc }}</p>
          </div>
        </div>
      </div>
      <button class="timeline-btn" @click="advanceTimeline">
        {{ currentTimelineStep >= timelineSteps.length - 1 ? 'Reset' : 'Next Step' }}
      </button>
    </section>

    <!-- Layout 7: Split / Two-panel -->
    <section class="layout-section">
      <h3>7. Split Panel — Side-by-Side</h3>
      <div class="split-panel">
        <div class="split-left">
          <h4>Code</h4>
          <pre><code>{{ sampleCode }}</code></pre>
        </div>
        <div class="split-divider"></div>
        <div class="split-right">
          <h4>Preview</h4>
          <div class="split-preview">
            <div class="preview-bar">
              <span class="preview-dot" style="background:#ff5f56"></span>
              <span class="preview-dot" style="background:#ffbd2e"></span>
              <span class="preview-dot" style="background:#27c93f"></span>
            </div>
            <p style="padding:12px; color:var(--text-primary)">Hello from the preview panel! This simulates a code editor + live preview setup.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Layout 8: Sticky Notes / Wall -->
    <section class="layout-section">
      <h3>8. Sticky Notes Wall</h3>
      <div class="sticky-wall">
        <div
          v-for="(note, i) in stickyNotes"
          :key="'sn-' + i"
          class="sticky-note"
          :style="{ transform: 'rotate(' + note.rotate + 'deg)', background: note.color }"
        >
          <span class="sticky-text">{{ note.text }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const emojis = ['🚀', '🎨', '⚡', '🛠️', '📱', '🌐']

const sidebarIcons = ['📁', '📊', '👥', '⚙️', '📝']

const masonryItems = [
  { label: 'Short', text: 'Quick note', h: 100 },
  { label: 'Tall', text: 'This card has more content and is taller.', h: 180 },
  { label: 'Medium', text: 'Medium height card', h: 130 },
  { label: 'Tallest', text: 'A very tall card with lots of content that spans multiple lines.', h: 220 },
  { label: 'Short', text: 'Another short card', h: 90 },
  { label: 'Medium', text: 'Medium card here', h: 140 },
  { label: 'Tall', text: 'This one is also pretty tall', h: 170 },
  { label: 'Short', text: 'Brief item', h: 100 },
]

const accordionItems = [
  { title: 'What is this demo?', content: 'This is a live layout demonstration built with Vue 3 and Nuxt, showcasing various CSS layout patterns including Grid, Flexbox, Masonry, Accordion, Timeline, and more.' },
  { title: 'What layouts are shown?', content: 'We cover 8 different layouts: CSS Grid card grid, Holy Grail sidebar layout, Flexbox centering and distribution, CSS Columns masonry, Accordion, Timeline stepper, Split panel, and Sticky Notes wall.' },
  { title: 'Are these responsive?', content: 'Yes! Every layout uses responsive CSS techniques like auto-fit/auto-fill grids, flex-wrap, media queries, and relative units to adapt to different screen sizes.' },
  { title: 'Can I reuse this code?', content: 'Absolutely. All code is vanilla CSS with Vue for rendering. You can copy any pattern directly into your own projects.' },
]

const openAccordion = ref(0)
function toggleAccordion(i: number) {
  openAccordion.value = openAccordion.value === i ? -1 : i
}

const timelineSteps = [
  { title: 'Plan', desc: 'Define requirements and architecture' },
  { title: 'Design', desc: 'Create wireframes and mockups' },
  { title: 'Develop', desc: 'Build components and integrate' },
  { title: 'Test', desc: 'Run tests and fix bugs' },
  { title: 'Deploy', desc: 'Ship to production' },
]
const currentTimelineStep = ref(0)
function advanceTimeline() {
  if (currentTimelineStep.value >= timelineSteps.length - 1) {
    currentTimelineStep.value = 0
  } else {
    currentTimelineStep.value++
  }
}

const sampleCode = `function greet(name) {
  return \`Hello, \${name}!\`;
}

const msg = greet('World');
console.log(msg);`

const stickyNotes = [
  { text: 'Buy groceries', color: '#ffd93d', rotate: -2 },
  { text: 'Call dentist', color: '#6bcb77', rotate: 3 },
  { text: 'Finish project', color: '#4d96ff', rotate: -1 },
  { text: 'Read a book', color: '#ff6b6b', rotate: 4 },
  { text: 'Write docs', color: '#ffd93d', rotate: -3 },
  { text: 'Review PR', color: '#6bcb77', rotate: 2 },
]
</script>

<style scoped>
.layout-demo { display: flex; flex-direction: column; gap: 40px; }

.section-desc { color: var(--text-secondary); font-size: 0.9rem; margin: 0 0 8px 0; }

.layout-section {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 24px;
}

.layout-section h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  color: var(--accent);
}

/* ========== 1. CSS Grid Card Grid ========== */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.grid-card {
  padding: 20px;
  background: var(--bg-primary);
  border-radius: 10px;
  border: 1px solid var(--border-color);
  text-align: center;
  transition: all 0.3s;
}
.grid-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }

.grid-card-icon { font-size: 2rem; margin-bottom: 8px; }
.grid-card h4 { margin: 0 0 6px 0; color: var(--text-primary); font-size: 1rem; }
.grid-card p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; line-height: 1.4; }

/* ========== 2. Holy Grail Sidebar Layout ========== */
.holy-grail {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 1px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  overflow: hidden;
  min-height: 300px;
}

.hg-sidebar {
  background: var(--bg-primary);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  color: var(--text-secondary);
  transition: all 0.2s;
}
.sidebar-item:hover { background: var(--card-bg); color: var(--accent); }
.sidebar-icon { font-size: 1rem; }

.hg-main {
  display: flex;
  flex-direction: column;
  background: var(--card-bg);
}

.hg-header {
  padding: 14px 20px;
  background: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  font-size: 0.85rem;
  color: var(--text-secondary);
  position: sticky;
  top: 0;
}

.hg-content {
  flex: 1;
  padding: 20px;
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.6;
}

.content-cards { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.content-chip {
  padding: 8px 16px; background: var(--bg-primary);
  border: 1px solid var(--border-color); border-radius: 20px;
  font-size: 0.8rem; color: var(--text-primary);
}

.hg-footer {
  padding: 12px 20px;
  border-top: 1px solid var(--border-color);
  font-size: 0.8rem;
  color: var(--text-secondary);
}

/* ========== 3. Flexbox Demo ========== */
.flex-demo { display: flex; flex-direction: column; gap: 20px; }
.flex-caption { margin: 0; font-size: 0.85rem; color: var(--text-secondary); font-weight: 600; }

.flex-center-box {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 120px;
  border: 2px dashed var(--border-color);
  border-radius: 10px;
  background: var(--bg-primary);
}
.center-item {
  padding: 16px 32px;
  background: var(--accent);
  color: white;
  border-radius: 8px;
  font-weight: 600;
}

.flex-between {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.flex-around {
  display: flex;
  justify-content: space-around;
  gap: 8px;
  flex-wrap: wrap;
}

.flex-item {
  padding: 16px 24px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  font-weight: 500;
  font-size: 0.85rem;
  flex: 0 0 auto;
}

/* ========== 4. Masonry ========== */
.masonry {
  columns: 3;
  column-gap: 16px;
}

.masonry-item {
  break-inside: avoid;
  margin-bottom: 16px;
  padding: 16px;
  background: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.masonry-badge {
  font-size: 0.7rem;
  padding: 3px 10px;
  background: var(--accent);
  color: white;
  border-radius: 10px;
  align-self: flex-start;
  font-weight: 600;
  text-transform: uppercase;
}

.masonry-item p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

@media (max-width: 600px) {
  .masonry { columns: 2; }
}

/* ========== 5. Accordion ========== */
.accordion { display: flex; flex-direction: column; gap: 8px; }

.accordion-item {
  border: 1px solid var(--border-color);
  border-radius: 10px;
  overflow: hidden;
}

.accordion-trigger {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px;
  background: var(--bg-primary);
  border: none;
  color: var(--text-primary);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.accordion-trigger:hover { background: var(--card-bg); }

.accordion-arrow {
  transition: transform 0.3s;
  font-size: 0.8rem;
}
.accordion-arrow.open { transform: rotate(180deg); }

.accordion-body {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.4s ease;
}
.accordion-body.open {
  max-height: 200px;
}

.accordion-content {
  padding: 0 18px 14px;
  color: var(--text-secondary);
  font-size: 0.9rem;
  line-height: 1.5;
}

/* ========== 6. Timeline ========== */
.timeline {
  display: flex;
  flex-direction: column;
  position: relative;
  padding-left: 40px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 18px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: var(--border-color);
}

.timeline-step {
  display: flex;
  gap: 16px;
  padding-bottom: 24px;
  position: relative;
}

.timeline-marker {
  position: absolute;
  left: -22px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-primary);
  border: 2px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-secondary);
  transition: all 0.3s;
  z-index: 1;
}
.timeline-marker.active {
  background: var(--accent);
  border-color: var(--accent);
  color: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.2);
}

.timeline-content {
  flex: 1;
  padding: 4px 0;
  opacity: 0.5;
  transition: all 0.3s;
}
.timeline-content.active {
  opacity: 1;
}

.timeline-content h4 {
  margin: 0 0 4px 0;
  color: var(--text-primary);
  font-size: 0.95rem;
}
.timeline-content p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.timeline-btn {
  padding: 10px 24px;
  font-size: 0.9rem;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  align-self: flex-start;
  transition: all 0.2s;
}
.timeline-btn:hover { filter: brightness(1.1); }

/* ========== 7. Split Panel ========== */
.split-panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  overflow: hidden;
}

.split-left,
.split-right {
  padding: 16px;
}

.split-left {
  background: #1e1e2e;
  color: #cdd6f4;
}
.split-left h4,
.split-right h4 {
  margin: 0 0 12px 0;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.6;
}
.split-left pre {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.5;
  font-family: 'JetBrains Mono', monospace;
}

.split-divider {
  width: 4px;
  background: var(--border-color);
  cursor: col-resize;
}

.split-right { background: var(--bg-primary); }

.split-preview {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
}

.preview-bar {
  display: flex;
  gap: 6px;
  padding: 8px 12px;
  background: var(--card-bg);
  border-bottom: 1px solid var(--border-color);
}
.preview-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

@media (max-width: 600px) {
  .split-panel { grid-template-columns: 1fr; }
}

/* ========== 8. Sticky Notes ========== */
.sticky-wall {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px;
  background: var(--bg-primary);
  border-radius: 10px;
  min-height: 200px;
}

.sticky-note {
  width: 140px;
  min-height: 140px;
  padding: 16px;
  border-radius: 4px;
  box-shadow: 2px 4px 12px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  cursor: pointer;
}
.sticky-note:hover {
  transform: scale(1.08) !important;
  z-index: 2;
  box-shadow: 4px 8px 24px rgba(0,0,0,0.15);
}

.sticky-text {
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
  color: #333;
  word-break: break-word;
}
</style>
