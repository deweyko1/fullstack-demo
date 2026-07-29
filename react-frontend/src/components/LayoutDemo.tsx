import { useState } from 'react'

const emojis = ['🚀', '🎨', '⚡', '🛠️', '📱', '🌐']
const sidebarIcons = ['📁', '📊', '👥', '⚙️', '📝']

const masonryItems = [
  { label: 'Short', text: 'Quick note', h: 100 },
  { label: 'Tall', text: 'This card has more content.', h: 180 },
  { label: 'Medium', text: 'Medium height card', h: 130 },
  { label: 'Tallest', text: 'A very tall card with lots of content.', h: 220 },
  { label: 'Short', text: 'Another short card', h: 90 },
  { label: 'Medium', text: 'Medium card here', h: 140 },
  { label: 'Tall', text: 'This one is also pretty tall', h: 170 },
  { label: 'Short', text: 'Brief item', h: 100 },
]

const accordionItems = [
  { title: 'What is this demo?', content: 'This is a live layout demonstration built with React and Vite, showcasing various CSS layout patterns including Grid, Flexbox, Masonry, Accordion, Timeline, and more.' },
  { title: 'What layouts are shown?', content: 'We cover 8 different layouts: CSS Grid card grid, Holy Grail sidebar layout, Flexbox centering, CSS Columns masonry, Accordion, Timeline stepper, Split panel, and Sticky Notes wall.' },
  { title: 'Are these responsive?', content: 'Yes! Every layout uses responsive CSS techniques like auto-fit grids, flex-wrap, and relative units.' },
  { title: 'Can I reuse this code?', content: 'Absolutely. All code is vanilla CSS with React for rendering.' },
]

const timelineSteps = [
  { title: 'Plan', desc: 'Define requirements' },
  { title: 'Design', desc: 'Create wireframes' },
  { title: 'Develop', desc: 'Build components' },
  { title: 'Test', desc: 'Run tests' },
  { title: 'Deploy', desc: 'Ship to production' },
]

const stickyNotes = [
  { text: 'Buy groceries', color: '#ffd93d', rotate: -2 },
  { text: 'Call dentist', color: '#6bcb77', rotate: 3 },
  { text: 'Finish project', color: '#4d96ff', rotate: -1 },
  { text: 'Read a book', color: '#ff6b6b', rotate: 4 },
  { text: 'Write docs', color: '#ffd93d', rotate: -3 },
  { text: 'Review PR', color: '#6bcb77', rotate: 2 },
]

const sampleCode = `function greet(name) {
  return \`Hello, \${name}!\`;
}

const msg = greet('World');
console.log(msg);`

export default function LayoutDemo() {
  const [openAccordion, setOpenAccordion] = useState(0)
  const [timelineStep, setTimelineStep] = useState(0)

  return (
    <div className="ld">
      <p className="section-desc">Various CSS layout patterns built with Flexbox, Grid, and more.</p>

      {/* 1. Card Grid */}
      <section className="layout-section">
        <h3>1. CSS Grid — Card Grid</h3>
        <div className="card-grid">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="grid-card">
              <div className="grid-card-icon">{emojis[i % emojis.length]}</div>
              <h4>Card {i}</h4>
              <p>Auto-placed by CSS Grid with responsive columns.</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Holy Grail */}
      <section className="layout-section">
        <h3>2. Holy Grail — Sidebar + Main</h3>
        <div className="holy-grail">
          <aside className="hg-sidebar">
            {sidebarIcons.map((icon, i) => (
              <div key={i} className="sidebar-item"><span>{icon}</span><span>Menu Item {i+1}</span></div>
            ))}
          </aside>
          <main className="hg-main">
            <div className="hg-header">Page Header / Breadcrumbs</div>
            <div className="hg-content">
              <p>Main content area with a fixed sidebar.</p>
              <div className="content-cards">
                {[1,2,3,4].map(i => <span key={i} className="content-chip">Block {i}</span>)}
              </div>
            </div>
            <div className="hg-footer">Footer within main</div>
          </main>
        </div>
      </section>

      {/* 3. Flexbox */}
      <section className="layout-section">
        <h3>3. Flexbox — Centering & Distribution</h3>
        <div className="flex-demo">
          <p className="flex-caption">Perfect center</p>
          <div className="flex-center-box"><div className="center-item">Centered</div></div>
          <p className="flex-caption">Space-between</p>
          <div className="flex-between">
            {[1,2,3,4].map(i => <div key={i} className="flex-item">Item {i}</div>)}
          </div>
          <p className="flex-caption">Space-around with wrapping</p>
          <div className="flex-around">
            {[1,2,3,4,5,6,7].map(i => <div key={i} className="flex-item">Card {i}</div>)}
          </div>
        </div>
      </section>

      {/* 4. Masonry */}
      <section className="layout-section">
        <h3>4. CSS Columns — Masonry</h3>
        <div className="masonry">
          {masonryItems.map((item, i) => (
            <div key={i} className="masonry-item" style={{ height: item.h }}>
              <div className="masonry-badge">{item.label}</div>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Accordion */}
      <section className="layout-section">
        <h3>5. Accordion</h3>
        <div className="accordion">
          {accordionItems.map((item, i) => (
            <div key={i} className="accordion-item">
              <button className="accordion-trigger" onClick={() => setOpenAccordion(openAccordion === i ? -1 : i)}>
                <span>{item.title}</span>
                <span className={`accordion-arrow${openAccordion === i ? ' open' : ''}`}>▾</span>
              </button>
              <div className={`accordion-body${openAccordion === i ? ' open' : ''}`}>
                <div className="accordion-content">{item.content}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Timeline */}
      <section className="layout-section">
        <h3>6. Timeline</h3>
        <div className="timeline">
          {timelineSteps.map((step, i) => (
            <div key={i} className="timeline-step">
              <div className={`timeline-marker${i <= timelineStep ? ' active' : ''}`}><span>{i+1}</span></div>
              <div className={`timeline-content${i <= timelineStep ? ' active' : ''}`}>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <button className="timeline-btn" onClick={() => setTimelineStep(timelineStep >= timelineSteps.length - 1 ? 0 : timelineStep + 1)}>
          {timelineStep >= timelineSteps.length - 1 ? 'Reset' : 'Next Step'}
        </button>
      </section>

      {/* 7. Split Panel */}
      <section className="layout-section">
        <h3>7. Split Panel</h3>
        <div className="split-panel">
          <div className="split-left">
            <h4>Code</h4>
            <pre><code>{sampleCode}</code></pre>
          </div>
          <div className="split-divider"></div>
          <div className="split-right">
            <h4>Preview</h4>
            <div className="split-preview">
              <div className="preview-bar">
                <span className="preview-dot" style={{background:'#ff5f56'}}></span>
                <span className="preview-dot" style={{background:'#ffbd2e'}}></span>
                <span className="preview-dot" style={{background:'#27c93f'}}></span>
              </div>
              <p style={{padding:12, color:'var(--text-primary)'}}>Hello from the preview panel!</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Sticky Notes */}
      <section className="layout-section">
        <h3>8. Sticky Notes Wall</h3>
        <div className="sticky-wall">
          {stickyNotes.map((note, i) => (
            <div key={i} className="sticky-note" style={{ transform: `rotate(${note.rotate}deg)`, background: note.color }}>
              <span className="sticky-text">{note.text}</span>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .ld { display: flex; flex-direction: column; gap: 40px; }
        .layout-section { background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; padding: 24px; }
        .layout-section h3 { margin: 0 0 16px 0; font-size: 1.1rem; color: var(--accent); }

        .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
        .grid-card { padding: 20px; background: var(--bg-primary); border-radius: 10px; border: 1px solid var(--border-color); text-align: center; }
        .grid-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .grid-card-icon { font-size: 2rem; margin-bottom: 8px; }
        .grid-card h4 { margin: 0 0 6px 0; color: var(--text-primary); }
        .grid-card p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; }

        .holy-grail { display: grid; grid-template-columns: 220px 1fr; gap: 1px; border: 1px solid var(--border-color); border-radius: 10px; overflow: hidden; min-height: 300px; }
        .hg-sidebar { background: var(--bg-primary); padding: 16px; display: flex; flex-direction: column; gap: 4px; }
        .sidebar-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; font-size: 0.9rem; color: var(--text-secondary); }
        .sidebar-item:hover { background: var(--card-bg); color: var(--accent); }
        .hg-main { display: flex; flex-direction: column; background: var(--card-bg); }
        .hg-header { padding: 14px 20px; background: var(--bg-primary); border-bottom: 1px solid var(--border-color); font-size: 0.85rem; color: var(--text-secondary); }
        .hg-content { flex: 1; padding: 20px; color: var(--text-secondary); font-size: 0.9rem; }
        .content-cards { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
        .content-chip { padding: 8px 16px; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 20px; font-size: 0.8rem; color: var(--text-primary); }
        .hg-footer { padding: 12px 20px; border-top: 1px solid var(--border-color); font-size: 0.8rem; color: var(--text-secondary); }

        .flex-demo { display: flex; flex-direction: column; gap: 20px; }
        .flex-caption { margin: 0; font-size: 0.85rem; color: var(--text-secondary); font-weight: 600; }
        .flex-center-box { display: flex; align-items: center; justify-content: center; height: 120px; border: 2px dashed var(--border-color); border-radius: 10px; background: var(--bg-primary); }
        .center-item { padding: 16px 32px; background: var(--accent); color: white; border-radius: 8px; font-weight: 600; }
        .flex-between { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
        .flex-around { display: flex; justify-content: space-around; gap: 8px; flex-wrap: wrap; }
        .flex-item { padding: 16px 24px; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-weight: 500; font-size: 0.85rem; }

        .masonry { columns: 3; column-gap: 16px; }
        .masonry-item { break-inside: avoid; margin-bottom: 16px; padding: 16px; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 10px; }
        .masonry-badge { font-size: 0.7rem; padding: 3px 10px; background: var(--accent); color: white; border-radius: 10px; align-self: flex-start; display: inline-block; margin-bottom: 8px; font-weight: 600; text-transform: uppercase; }
        .masonry-item p { margin: 0; font-size: 0.85rem; color: var(--text-secondary); }
        @media (max-width: 600px) { .masonry { columns: 2; } }

        .accordion { display: flex; flex-direction: column; gap: 8px; }
        .accordion-item { border: 1px solid var(--border-color); border-radius: 10px; overflow: hidden; }
        .accordion-trigger { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; background: var(--bg-primary); border: none; color: var(--text-primary); font-size: 0.95rem; font-weight: 600; cursor: pointer; }
        .accordion-arrow { transition: transform 0.3s; font-size: 0.8rem; display: inline-block; }
        .accordion-arrow.open { transform: rotate(180deg); }
        .accordion-body { max-height: 0; overflow: hidden; transition: max-height 0.4s ease; }
        .accordion-body.open { max-height: 200px; }
        .accordion-content { padding: 0 18px 14px; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.5; }

        .timeline { display: flex; flex-direction: column; position: relative; padding-left: 40px; }
        .timeline::before { content: ''; position: absolute; left: 18px; top: 8px; bottom: 8px; width: 2px; background: var(--border-color); }
        .timeline-step { display: flex; gap: 16px; padding-bottom: 24px; position: relative; }
        .timeline-marker { position: absolute; left: -22px; width: 36px; height: 36px; border-radius: 50%; background: var(--bg-primary); border: 2px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 700; color: var(--text-secondary); z-index: 1; }
        .timeline-marker.active { background: var(--accent); border-color: var(--accent); color: white; box-shadow: 0 0 0 4px rgba(102,126,234,0.2); }
        .timeline-content { flex: 1; padding: 4px 0; opacity: 0.5; }
        .timeline-content.active { opacity: 1; }
        .timeline-content h4 { margin: 0 0 4px 0; color: var(--text-primary); font-size: 0.95rem; }
        .timeline-content p { margin: 0; color: var(--text-secondary); font-size: 0.85rem; }
        .timeline-btn { padding: 10px 24px; font-size: 0.9rem; background: var(--accent); color: white; border: none; border-radius: 8px; cursor: pointer; align-self: flex-start; margin-top: 8px; }

        .split-panel { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--border-color); border-radius: 10px; overflow: hidden; }
        .split-left, .split-right { padding: 16px; }
        .split-left { background: #1e1e2e; color: #cdd6f4; }
        .split-left h4, .split-right h4 { margin: 0 0 12px 0; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.6; }
        .split-left pre { margin: 0; font-size: 0.8rem; line-height: 1.5; font-family: 'JetBrains Mono', monospace; }
        .split-right { background: var(--bg-primary); }
        .split-divider { width: 4px; background: var(--border-color); }
        .split-preview { border: 1px solid var(--border-color); border-radius: 8px; overflow: hidden; }
        .preview-bar { display: flex; gap: 6px; padding: 8px 12px; background: var(--card-bg); border-bottom: 1px solid var(--border-color); }
        .preview-dot { width: 10px; height: 10px; border-radius: 50%; }
        @media (max-width: 600px) { .split-panel { grid-template-columns: 1fr; } }

        .sticky-wall { display: flex; flex-wrap: wrap; gap: 16px; padding: 20px; background: var(--bg-primary); border-radius: 10px; min-height: 200px; }
        .sticky-note { width: 140px; min-height: 140px; padding: 16px; border-radius: 4px; box-shadow: 2px 4px 12px rgba(0,0,0,0.1); display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .sticky-note:hover { transform: scale(1.08) !important; z-index: 2; }
        .sticky-text { font-size: 0.85rem; font-weight: 600; text-align: center; color: #333; word-break: break-word; }
      `}</style>
    </div>
  )
}
