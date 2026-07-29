import { useState, useRef, useEffect, useCallback, useMemo } from 'react'

interface ChatMessage { role: 'user' | 'assistant' | 'system'; content: string; timestamp: string }
interface Conversation { id: string; title: string; messages: ChatMessage[] }
interface ChatSettings { useApi: boolean; endpoint: string; apiKey: string; model: string; temperature: number; maxTokens: number }

const defaultSettings: ChatSettings = {
  useApi: false, endpoint: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini', temperature: 0.7, maxTokens: 1024,
}

const demoResponses = [
  "That's a great question! Here's what I think...\n\nThere are several approaches you could take:\n1. **Research** the topic thoroughly\n2. **Prototype** a minimal viable solution\n3. **Iterate** based on feedback\n\nThe key is to start simple and build up complexity as needed.",
  "Let me break this down for you:\n\n```typescript\nconst greeting = (name: string) => {\n  return `Hello, ${name}! Welcome to AI Chat.`;\n}\n\nconsole.log(greeting('World'));\n```\n\nThis demonstrates a simple function. Would you like me to explain more?",
  "Interesting perspective! Here are some key points to consider:\n\n- **Performance** matters at scale\n- **User experience** should be intuitive\n- **Security** must be built in from the start\n- **Maintainability** saves time long-term\n\nWhat aspect would you like to dive deeper into?",
  "Sure! Here's a quick overview:\n\n| Feature | Benefit |\n|---------|--------|\n| Speed | 10x faster processing |\n| Cost | 40% reduction |\n| Scale | Handles millions of requests |\n\nWould you like me to elaborate on any of these?",
  "I think the best approach is to:\n\n1. Start with a **clear architecture**\n2. Choose the **right tools** for the job\n3. Build **incrementally** with testing\n4. **Measure** and optimize where needed\n\nRemember: \"Perfect is the enemy of good.\" Ship early and iterate! 🚀",
  "Let me give you a real-world example:\n\n> \"The best time to plant a tree was 20 years ago. The second best time is now.\"\n\nThis applies perfectly to what you're describing. Don't wait for the perfect moment — start building and learning along the way!",
  "I'd suggest looking at it from a different angle:\n\nImagine you're building a **house**. You wouldn't start with the roof, right? You'd:\n1. ✅ Lay the foundation\n2. ✅ Build the frame\n3. ✅ Add walls and rooms\n4. ✅ Then decorate\n\nSame principle applies to your project! Start with the fundamentals.",
  "Great question! Let me explain with a simple analogy:\n\nThink of it like **cooking a meal**:\n- **Ingredients** = your data and tools\n- **Recipe** = the algorithm or process\n- **Cooking time** = compute/resources\n- **Taste test** = validation and feedback\n\nAdjust each variable to get the perfect result! 🍳",
]

function generateTitle(msgs: ChatMessage[]): string {
  if (!msgs.length) return 'New Chat'
  const first = msgs.find(m => m.role === 'user')
  if (!first) return 'New Chat'
  return first.content.length > 40 ? first.content.slice(0, 40) + '...' : first.content
}

function timeStr() { return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) }

function renderMd(text: string): string {
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="code-block">$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/\n/g, '<br/>')
}

export default function AIChat() {
  const [settings, setSettings] = useState<ChatSettings>(() => {
    try { const s = localStorage.getItem('ai-chat-settings'); return s ? { ...defaultSettings, ...JSON.parse(s) } : defaultSettings }
    catch { return defaultSettings }
  })
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try { const c = localStorage.getItem('ai-chat-conversations'); return c ? JSON.parse(c) : [] }
    catch { return [] }
  })
  const [activeIdx, setActiveIdx] = useState(0)
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [testingConn, setTestingConn] = useState(false)
  const [connStatus, setConnStatus] = useState<{ok:boolean;error?:string}|null>(null)

  const messagesRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const currentMessages = conversations[activeIdx]?.messages ?? []

  const saveConvs = useCallback((convs: Conversation[]) => {
    localStorage.setItem('ai-chat-conversations', JSON.stringify(convs))
  }, [])

  const saveSettingsFn = useCallback((s: ChatSettings) => {
    localStorage.setItem('ai-chat-settings', JSON.stringify(s))
    setSettings(s)
    setShowSettings(false)
  }, [])

  const newConversation = useCallback(() => {
    const conv: Conversation = { id: Date.now().toString(), title: 'New Chat', messages: [] }
    setConversations(prev => { const n = [...prev, conv]; saveConvs(n); return n })
    setActiveIdx(conversations.length)
    setSidebarOpen(false)
  }, [conversations.length, saveConvs])

  const switchConversation = useCallback((i: number) => { setActiveIdx(i); setSidebarOpen(false) }, [])
  const deleteConversation = useCallback((i: number) => {
    setConversations(prev => { const n = prev.filter((_, idx) => idx !== i); saveConvs(n); return n })
    setActiveIdx(prev => Math.min(prev, conversations.length - 2))
  }, [conversations.length, saveConvs])

  const clearMessages = useCallback(() => {
    setConversations(prev => {
      const n = [...prev]
      if (n[activeIdx]) n[activeIdx] = { ...n[activeIdx], messages: [] }
      saveConvs(n)
      return n
    })
  }, [activeIdx, saveConvs])

  useEffect(() => { saveConvs(conversations) }, [conversations, saveConvs])

  useEffect(() => { if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight }, [currentMessages, isTyping])

  useEffect(() => { if (!conversations.length) newConversation() }, [])

  const autoResize = useCallback(() => {
    const el = textareaRef.current
    if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 150) + 'px' }
  }, [])

  const sendMessage = useCallback(async () => {
    const text = inputText.trim()
    if (!text || isTyping) return

    const userMsg: ChatMessage = { role: 'user', content: text, timestamp: timeStr() }

    setConversations(prev => {
      const n = [...prev]
      if (!n[activeIdx]) {
        const conv: Conversation = { id: Date.now().toString(), title: 'New Chat', messages: [userMsg] }
        n.push(conv)
        setActiveIdx(n.length - 1)
      } else {
        n[activeIdx] = { ...n[activeIdx], messages: [...n[activeIdx].messages, userMsg], title: generateTitle([...n[activeIdx].messages, userMsg]) }
      }
      return n
    })

    setInputText('')
    setIsTyping(true)

    try {
      let responseText = ''
      if (settings.useApi && settings.apiKey) {
        const msgs = [...currentMessages, userMsg].map(m => ({ role: m.role, content: m.content }))
        const res = await fetch(`${settings.endpoint.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${settings.apiKey}` },
          body: JSON.stringify({ model: settings.model, messages: msgs, temperature: settings.temperature, max_tokens: settings.maxTokens }),
        })
        if (!res.ok) { const err = await res.text(); throw new Error(`API ${res.status}: ${err.slice(0, 200)}`) }
        const data = await res.json()
        responseText = data.choices?.[0]?.message?.content || 'No response from model.'
      } else {
        const delay = 800 + Math.random() * 1200
        await new Promise(r => setTimeout(r, delay))
        const lower = text.toLowerCase()
        if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
          responseText = "Hello! 👋 Welcome to AI Chat! I'm running in **Demo Mode** right now. To connect a real AI model, click the ⚙️ Settings button in the sidebar and configure your API endpoint.\n\nWhat would you like to chat about?"
        } else if (lower.includes('api') || lower.includes('key') || lower.includes('settings')) {
          responseText = "To configure a real AI model, open **Settings** (⚙️ icon in the sidebar) and:\n\n1. Toggle **API Mode** on\n2. Enter your **API Endpoint** (e.g., `https://api.openai.com/v1`)\n3. Enter your **API Key**\n4. Choose a **Model** (e.g., `gpt-4o-mini`, `deepseek-chat`, etc.)\n\nYou can also try the preset buttons for OpenAI, Ollama, DeepSeek, or Groq!"
        } else {
          responseText = demoResponses[Math.floor(Math.random() * demoResponses.length)]
        }
      }

      const assistantMsg: ChatMessage = { role: 'assistant', content: responseText, timestamp: timeStr() }
      setConversations(prev => { const n = [...prev]; n[activeIdx] = { ...n[activeIdx], messages: [...n[activeIdx].messages, assistantMsg] }; return n })
    } catch (err: any) {
      const errorMsg: ChatMessage = { role: 'assistant', content: `⚠️ Error: ${err.message || 'Failed to get response. Please check your API settings.'}`, timestamp: timeStr() }
      setConversations(prev => { const n = [...prev]; n[activeIdx] = { ...n[activeIdx], messages: [...n[activeIdx].messages, errorMsg] }; return n })
    }

    setIsTyping(false)
  }, [inputText, isTyping, settings, activeIdx, currentMessages])

  const testConnection = useCallback(async () => {
    setTestingConn(true); setConnStatus(null)
    try {
      const res = await fetch(`${settings.endpoint.replace(/\/$/, '')}/models`, { headers: { 'Authorization': `Bearer ${settings.apiKey}` } })
      setConnStatus(res.ok ? { ok: true } : { ok: false, error: `HTTP ${res.status}: ${(await res.text()).slice(0, 100)}` })
    } catch (err: any) { setConnStatus({ ok: false, error: err.message }) }
    setTestingConn(false)
  }, [settings])

  const applyPreset = useCallback((name: string) => {
    switch (name) {
      case 'openai': setSettings(s => ({ ...s, endpoint: 'https://api.openai.com/v1', model: 'gpt-4o-mini' })); break
      case 'ollama': setSettings(s => ({ ...s, endpoint: 'http://localhost:11434/v1', model: 'llama3.2' })); break
      case 'deepseek': setSettings(s => ({ ...s, endpoint: 'https://api.deepseek.com/v1', model: 'deepseek-chat' })); break
      case 'groq': setSettings(s => ({ ...s, endpoint: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' })); break
    }
  }, [])

  return (
    <div className="ai-chat">
      <div className="chat-layout">
        {/* Sidebar */}
        <aside className={`chat-sidebar${sidebarOpen ? ' open' : ''}`}>
          <div className="sidebar-header">
            <h3>💬 AI Chat</h3>
            <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>✕</button>
          </div>
          <button className="new-chat-btn" onClick={newConversation}>+ New Chat</button>
          <div className="conv-list">
            {conversations.map((c, i) => (
              <button key={c.id} className={`conv-item${i === activeIdx ? ' active' : ''}`} onClick={() => switchConversation(i)}>
                <span className="conv-icon">{c.messages.length > 1 ? '💬' : '✨'}</span>
                <span className="conv-title">{c.title}</span>
                <button className="conv-delete" onClick={e => { e.stopPropagation(); deleteConversation(i) }} title="Delete">🗑️</button>
              </button>
            ))}
            {!conversations.length && <div className="conv-empty">No conversations yet</div>}
          </div>
          <div className="sidebar-footer">
            <div className={`mode-badge ${settings.useApi ? 'mode-api' : 'mode-demo'}`}>
              {settings.useApi ? '🔌 API Mode' : '🎮 Demo Mode'}
            </div>
            <button className="settings-btn" onClick={() => setShowSettings(true)}>⚙️ Settings</button>
          </div>
        </aside>

        {/* Main */}
        <div className="chat-main">
          <div className="messages-container" ref={messagesRef}>
            {!currentMessages.length ? (
              <div className="messages-empty">
                <div className="welcome-card">
                  <div className="welcome-icon">🤖</div>
                  <h2>AI Chat</h2>
                  <p>Running in <strong>{settings.useApi ? settings.model : 'Demo Mode'}</strong></p>
                  <p className="welcome-hint">Configure your API in Settings ⚙️ or start chatting below!</p>
                </div>
              </div>
            ) : currentMessages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="msg-avatar">{msg.role === 'user' ? '👤' : '🤖'}</div>
                <div className="msg-content">
                  <div className="msg-bubble" dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }} />
                  <div className="msg-time">{msg.timestamp}</div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="message assistant">
                <div className="msg-avatar">🤖</div>
                <div className="msg-content">
                  <div className="msg-bubble typing-indicator">
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="input-bar">
            <div className="input-wrapper">
              <textarea ref={textareaRef} className="chat-input" placeholder="Type your message..." rows={1} value={inputText} onChange={e => setInputText(e.target.value)} onInput={autoResize} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }} disabled={isTyping} />
              <button className="send-btn" disabled={!inputText.trim() || isTyping} onClick={sendMessage}>{isTyping ? '...' : '➤'}</button>
            </div>
            <div className="input-footer">
              <span className="model-indicator">{settings.useApi ? settings.model : 'Demo Mode'}</span>
              <button className="clear-btn" disabled={!currentMessages.length} onClick={clearMessages}>Clear</button>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowSettings(false) }}>
          <div className="settings-modal">
            <div className="settings-header">
              <h3>⚙️ API Settings</h3>
              <button className="settings-close" onClick={() => setShowSettings(false)}>✕</button>
            </div>
            <div className="settings-body">
              <label className="setting-row">
                <span className="setting-label">API Mode</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <label className="toggle-switch">
                    <input type="checkbox" checked={settings.useApi} onChange={e => setSettings(s => ({ ...s, useApi: e.target.checked }))} />
                    <span className="toggle-slider"></span>
                  </label>
                  <span className="setting-hint">{settings.useApi ? 'Using real API' : 'Demo (no API key needed)'}</span>
                </div>
              </label>

              {settings.useApi && <>
                <label className="setting-row">
                  <span className="setting-label">API Endpoint</span>
                  <input type="text" className="setting-input" value={settings.endpoint} onChange={e => setSettings(s => ({ ...s, endpoint: e.target.value }))} placeholder="https://api.openai.com/v1" />
                </label>
                <label className="setting-row">
                  <span className="setting-label">API Key</span>
                  <div className="api-key-row">
                    <input type={showKey ? 'text' : 'password'} className="setting-input" value={settings.apiKey} onChange={e => setSettings(s => ({ ...s, apiKey: e.target.value }))} placeholder="sk-..." />
                    <button className="toggle-key-btn" onClick={() => setShowKey(v => !v)}>{showKey ? '🙈' : '👁️'}</button>
                  </div>
                </label>
                <label className="setting-row">
                  <span className="setting-label">Model</span>
                  <input type="text" className="setting-input" value={settings.model} onChange={e => setSettings(s => ({ ...s, model: e.target.value }))} placeholder="gpt-4o-mini" />
                </label>
                <div className="setting-row-group">
                  <label className="setting-row half">
                    <span className="setting-label">Temperature</span>
                    <div className="range-row">
                      <input type="range" min="0" max="2" step="0.1" className="setting-range" value={settings.temperature} onChange={e => setSettings(s => ({ ...s, temperature: +e.target.value }))} />
                      <span className="range-val">{settings.temperature}</span>
                    </div>
                  </label>
                  <label className="setting-row half">
                    <span className="setting-label">Max Tokens</span>
                    <input type="number" className="setting-input narrow" min={64} max={8192} step={64} value={settings.maxTokens} onChange={e => setSettings(s => ({ ...s, maxTokens: +e.target.value }))} />
                  </label>
                </div>
              </>}

              <div className="setting-presets">
                <span className="preset-label">Quick presets:</span>
                <div className="preset-buttons">
                  <button className="preset-btn" onClick={() => applyPreset('openai')}>OpenAI</button>
                  <button className="preset-btn" onClick={() => applyPreset('ollama')}>Ollama</button>
                  <button className="preset-btn" onClick={() => applyPreset('deepseek')}>DeepSeek</button>
                  <button className="preset-btn" onClick={() => applyPreset('groq')}>Groq</button>
                </div>
              </div>
            </div>
            <div className="settings-footer">
              <button className="tb-btn secondary" onClick={testConnection} disabled={testingConn}>{testingConn ? 'Testing...' : '🔍 Test Connection'}</button>
              <button className="tb-btn primary" onClick={() => saveSettingsFn(settings)}>Save Settings</button>
            </div>
            {connStatus && (
              <div className={`connection-status ${connStatus.ok ? 'conn-ok' : 'conn-err'}`}>
                {connStatus.ok ? '✅ Connected successfully!' : `❌ ${connStatus.error}`}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .ai-chat { height: calc(100vh - 180px); min-height: 450px; }
        .chat-layout { display: flex; height: 100%; border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; background: var(--card-bg); }

        .chat-sidebar { width: 260px; background: var(--bg-secondary); border-right: 1px solid var(--border-color); display: flex; flex-direction: column; flex-shrink: 0; transition: transform 0.25s ease; }
        .sidebar-header { display: flex; justify-content: space-between; align-items: center; padding: 16px; border-bottom: 1px solid var(--border-color); }
        .sidebar-header h3 { margin: 0; font-size: 1rem; }
        .sidebar-close { display: none; background: none; border: none; font-size: 1.1rem; cursor: pointer; color: var(--text-secondary); }
        .new-chat-btn { margin: 12px 12px 8px; padding: 10px; background: var(--accent); color: white; border: none; border-radius: 8px; font-size: 0.85rem; cursor: pointer; font-weight: 600; }
        .new-chat-btn:hover { filter: brightness(1.1); }
        .conv-list { flex: 1; overflow-y: auto; padding: 4px 8px; }
        .conv-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px 12px; border: none; background: none; border-radius: 8px; cursor: pointer; text-align: left; font-size: 0.82rem; color: var(--text-primary); transition: background 0.15s; margin-bottom: 2px; }
        .conv-item:hover { background: rgba(0,0,0,0.04); }
        .conv-item.active { background: rgba(102,126,234,0.1); color: var(--accent); }
        .conv-icon { font-size: 0.9rem; flex-shrink: 0; }
        .conv-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .conv-delete { background: none; border: none; cursor: pointer; font-size: 0.75rem; opacity: 0; padding: 2px; }
        .conv-item:hover .conv-delete { opacity: 0.6; }
        .conv-delete:hover { opacity: 1 !important; }
        .conv-empty { padding: 20px; text-align: center; color: var(--text-secondary); font-size: 0.8rem; }
        .sidebar-footer { padding: 12px; border-top: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 8px; }
        .mode-badge { font-size: 0.75rem; padding: 4px 10px; border-radius: 6px; text-align: center; font-weight: 600; }
        .mode-badge.mode-api { background: rgba(0,220,130,0.1); color: #00a86b; }
        .mode-badge.mode-demo { background: rgba(255,217,61,0.15); color: #b8860b; }
        .settings-btn { padding: 8px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); cursor: pointer; font-size: 0.8rem; color: var(--text-primary); }
        .settings-btn:hover { border-color: var(--accent); }

        .chat-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .messages-container { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 16px; }
        .messages-empty { display: flex; align-items: center; justify-content: center; flex: 1; }
        .welcome-card { text-align: center; max-width: 400px; padding: 40px 20px; }
        .welcome-icon { font-size: 4rem; margin-bottom: 12px; }
        .welcome-card h2 { margin: 0 0 8px 0; color: var(--text-primary); }
        .welcome-card p { margin: 4px 0; color: var(--text-secondary); font-size: 0.9rem; }
        .welcome-hint { font-size: 0.8rem !important; margin-top: 12px !important; opacity: 0.7; }

        .message { display: flex; gap: 10px; max-width: 85%; animation: msgIn 0.25s ease; }
        @keyframes msgIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .message.user { align-self: flex-end; flex-direction: row-reverse; }
        .msg-avatar { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; }
        .msg-content { display: flex; flex-direction: column; gap: 4px; }
        .msg-bubble { padding: 10px 14px; border-radius: 16px; font-size: 0.85rem; line-height: 1.5; word-break: break-word; }
        .message.user .msg-bubble { background: var(--accent); color: white; border-bottom-right-radius: 4px; }
        .message.assistant .msg-bubble { background: var(--bg-secondary); border: 1px solid var(--border-color); color: var(--text-primary); border-bottom-left-radius: 4px; }
        .msg-time { font-size: 0.65rem; color: var(--text-secondary); padding: 0 4px; }
        .message.user .msg-time { text-align: right; }

        .typing-indicator { display: flex; gap: 4px; padding: 14px 18px !important; align-items: center; }
        .typing-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--text-secondary); animation: typingBounce 1.4s ease infinite; }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes typingBounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-8px); } }

        .input-bar { padding: 12px 16px 16px; border-top: 1px solid var(--border-color); background: var(--card-bg); }
        .input-wrapper { display: flex; gap: 8px; align-items: flex-end; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 4px; }
        .input-wrapper:focus-within { border-color: var(--accent); }
        .chat-input { flex: 1; border: none; background: none; padding: 10px 12px; font-size: 0.9rem; color: var(--text-primary); outline: none; resize: none; max-height: 150px; font-family: inherit; }
        .chat-input::placeholder { color: var(--text-secondary); }
        .send-btn { width: 40px; height: 40px; border-radius: 10px; border: none; background: var(--accent); color: white; font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .send-btn:hover:not(:disabled) { filter: brightness(1.1); }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .input-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 6px; padding: 0 4px; }
        .model-indicator { font-size: 0.7rem; color: var(--text-secondary); }
        .clear-btn { background: none; border: none; font-size: 0.7rem; color: var(--text-secondary); cursor: pointer; padding: 2px 6px; border-radius: 4px; }
        .clear-btn:hover { color: var(--accent); }
        .clear-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .settings-modal { background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 14px; width: 480px; max-width: 95vw; max-height: 85vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
        .settings-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--border-color); }
        .settings-header h3 { margin: 0; font-size: 1rem; }
        .settings-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-secondary); }
        .settings-body { padding: 20px; display: flex; flex-direction: column; gap: 16px; }
        .setting-row { display: flex; flex-direction: column; gap: 6px; }
        .setting-label { font-size: 0.8rem; font-weight: 600; color: var(--text-primary); }
        .setting-input { padding: 8px 12px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-secondary); color: var(--text-primary); font-size: 0.85rem; outline: none; }
        .setting-input:focus { border-color: var(--accent); }
        .setting-input.narrow { width: 100px; }
        .setting-hint { font-size: 0.7rem; color: var(--text-secondary); }
        .api-key-row { display: flex; gap: 6px; }
        .api-key-row .setting-input { flex: 1; }
        .toggle-key-btn { background: none; border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; font-size: 1rem; padding: 4px 10px; }
        .setting-row-group { display: flex; gap: 16px; }
        .setting-row.half { flex: 1; }
        .range-row { display: flex; align-items: center; gap: 8px; }
        .setting-range { flex: 1; accent-color: var(--accent); }
        .range-val { font-size: 0.85rem; font-weight: 600; color: var(--accent); min-width: 28px; text-align: center; }
        .setting-presets { padding-top: 8px; border-top: 1px solid var(--border-color); }
        .preset-label { font-size: 0.75rem; color: var(--text-secondary); }
        .preset-buttons { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
        .preset-btn { padding: 6px 14px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-secondary); cursor: pointer; font-size: 0.8rem; color: var(--text-primary); }
        .preset-btn:hover { border-color: var(--accent); color: var(--accent); }
        .settings-footer { display: flex; gap: 8px; justify-content: flex-end; padding: 16px 20px; border-top: 1px solid var(--border-color); }
        .tb-btn { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); color: var(--text-primary); font-size: 0.8rem; cursor: pointer; }
        .tb-btn:hover { border-color: var(--accent); }
        .tb-btn.primary { background: var(--accent); color: white; border-color: var(--accent); }
        .tb-btn.primary:hover { filter: brightness(1.1); }
        .tb-btn.secondary { background: var(--bg-secondary); }
        .connection-status { padding: 10px 20px; font-size: 0.8rem; font-weight: 600; }
        .conn-ok { background: rgba(0,220,130,0.08); color: #00a86b; }
        .conn-err { background: rgba(255,107,107,0.08); color: #d32f2f; }

        .toggle-switch { position: relative; display: inline-block; width: 44px; height: 24px; }
        .toggle-switch input { opacity: 0; width: 0; height: 0; }
        .toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background: var(--border-color); border-radius: 24px; transition: 0.3s; }
        .toggle-slider::before { content: ''; position: absolute; height: 18px; width: 18px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.3s; }
        .toggle-switch input:checked + .toggle-slider { background: var(--accent); }
        .toggle-switch input:checked + .toggle-slider::before { transform: translateX(20px); }

        .code-block { display: block; padding: 12px; background: #1e1e2e; color: #cdd6f4; border-radius: 8px; font-size: 0.8rem; overflow-x: auto; margin: 8px 0; font-family: 'JetBrains Mono', monospace; line-height: 1.4; }
        .inline-code { padding: 2px 6px; background: rgba(102,126,234,0.1); border-radius: 4px; font-size: 0.8rem; font-family: 'JetBrains Mono', monospace; color: var(--accent); }
        strong { font-weight: 700; }
        em { font-style: italic; }
        blockquote { border-left: 3px solid var(--accent); padding: 8px 12px; margin: 8px 0; background: rgba(102,126,234,0.04); border-radius: 4px; color: var(--text-secondary); }

        @media (max-width: 768px) {
          .chat-sidebar { position: absolute; left: 0; top: 0; bottom: 0; z-index: 10; transform: translateX(-100%); }
          .chat-sidebar.open { transform: translateX(0); box-shadow: 4px 0 20px rgba(0,0,0,0.15); }
          .sidebar-close { display: block; }
          .ai-chat { position: relative; }
          .message { max-width: 95%; }
        }
      `}</style>
    </div>
  )
}
