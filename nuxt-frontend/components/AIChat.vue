<template>
  <div class="ai-chat">
    <!-- Settings sidebar toggle -->
    <div class="chat-layout">
      <!-- Sidebar -->
      <aside class="chat-sidebar" :class="{ open: sidebarOpen }">
        <div class="sidebar-header">
          <h3>💬 AI Chat</h3>
          <button class="sidebar-close" @click="sidebarOpen = false">✕</button>
        </div>

        <button class="new-chat-btn" @click="newConversation">+ New Chat</button>

        <div class="conv-list">
          <button
            v-for="(conv, i) in conversations"
            :key="conv.id"
            :class="['conv-item', { active: i === activeConvIdx }]"
            @click="switchConversation(i)"
          >
            <span class="conv-icon">{{ conv.messages.length > 1 ? '💬' : '✨' }}</span>
            <span class="conv-title">{{ conv.title }}</span>
            <button class="conv-delete" @click.stop="deleteConversation(i)" title="Delete">🗑️</button>
          </button>
          <div v-if="conversations.length === 0" class="conv-empty">No conversations yet</div>
        </div>

        <div class="sidebar-footer">
          <div class="mode-badge" :class="settings.useApi ? 'mode-api' : 'mode-demo'">
            {{ settings.useApi ? '🔌 API Mode' : '🎮 Demo Mode' }}
          </div>
          <button class="settings-btn" @click="showSettings = true">⚙️ Settings</button>
        </div>
      </aside>

      <!-- Main chat area -->
      <div class="chat-main">
        <!-- Messages -->
        <div class="messages-container" ref="messagesRef">
          <div v-if="currentMessages.length === 0" class="messages-empty">
            <div class="welcome-card">
              <div class="welcome-icon">🤖</div>
              <h2>AI Chat</h2>
              <p v-if="settings.useApi">Connected to <strong>{{ settings.model }}</strong></p>
              <p v-else>Running in <strong>Demo Mode</strong> — responses are simulated.</p>
              <p class="welcome-hint">Configure your API in Settings ⚙️ or start chatting below!</p>
            </div>
          </div>

          <div v-for="(msg, i) in currentMessages" :key="i" :class="['message', msg.role]">
            <div class="msg-avatar">{{ msg.role === 'user' ? '👤' : '🤖' }}</div>
            <div class="msg-content">
              <div class="msg-bubble" v-html="renderMarkdown(msg.content)"></div>
              <div class="msg-time">{{ msg.timestamp }}</div>
            </div>
          </div>

          <!-- Typing indicator -->
          <div v-if="isTyping" class="message assistant">
            <div class="msg-avatar">🤖</div>
            <div class="msg-content">
              <div class="msg-bubble typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- Input bar -->
        <div class="input-bar">
          <div class="input-wrapper">
            <textarea
              v-model="inputText"
              class="chat-input"
              placeholder="Type your message..."
              rows="1"
              @keydown.enter.prevent="sendMessage"
              @input="autoResize"
              :disabled="isTyping"
            ></textarea>
            <button class="send-btn" :disabled="!inputText.trim() || isTyping" @click="sendMessage">
              {{ isTyping ? '...' : '➤' }}
            </button>
          </div>
          <div class="input-footer">
            <span class="model-indicator">{{ settings.useApi ? settings.model : 'Demo Mode' }}</span>
            <button class="clear-btn" @click="clearMessages" :disabled="currentMessages.length === 0">Clear</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Settings Modal -->
    <Teleport to="body">
      <div v-if="showSettings" class="modal-overlay" @click.self="showSettings = false">
        <div class="settings-modal">
          <div class="settings-header">
            <h3>⚙️ API Settings</h3>
            <button class="settings-close" @click="showSettings = false">✕</button>
          </div>

          <div class="settings-body">
            <label class="setting-row">
              <span class="setting-label">API Mode</span>
              <label class="toggle-switch">
                <input type="checkbox" v-model="settings.useApi" />
                <span class="toggle-slider"></span>
              </label>
              <span class="setting-hint">{{ settings.useApi ? 'Using real API' : 'Demo (no API key needed)' }}</span>
            </label>

            <template v-if="settings.useApi">
              <label class="setting-row">
                <span class="setting-label">API Endpoint</span>
                <input v-model="settings.endpoint" type="text" class="setting-input" placeholder="https://api.openai.com/v1" />
                <span class="setting-hint">OpenAI-compatible chat completions endpoint</span>
              </label>

              <label class="setting-row">
                <span class="setting-label">API Key</span>
                <div class="api-key-row">
                  <input v-model="settings.apiKey" :type="showKey ? 'text' : 'password'" class="setting-input" placeholder="sk-..." />
                  <button class="toggle-key-btn" @click="showKey = !showKey">{{ showKey ? '🙈' : '👁️' }}</button>
                </div>
              </label>

              <label class="setting-row">
                <span class="setting-label">Model</span>
                <input v-model="settings.model" type="text" class="setting-input" placeholder="gpt-4o-mini" />
              </label>

              <div class="setting-row-group">
                <label class="setting-row half">
                  <span class="setting-label">Temperature</span>
                  <div class="range-row">
                    <input type="range" v-model.number="settings.temperature" min="0" max="2" step="0.1" class="setting-range" />
                    <span class="range-val">{{ settings.temperature }}</span>
                  </div>
                </label>
                <label class="setting-row half">
                  <span class="setting-label">Max Tokens</span>
                  <input v-model.number="settings.maxTokens" type="number" min="64" max="8192" step="64" class="setting-input narrow" />
                </label>
              </div>
            </template>

            <div class="setting-presets">
              <span class="preset-label">Quick presets:</span>
              <div class="preset-buttons">
                <button class="preset-btn" @click="applyPreset('openai')">OpenAI</button>
                <button class="preset-btn" @click="applyPreset('ollama')">Ollama</button>
                <button class="preset-btn" @click="applyPreset('deepseek')">DeepSeek</button>
                <button class="preset-btn" @click="applyPreset('groq')">Groq</button>
              </div>
            </div>
          </div>

          <div class="settings-footer">
            <button class="tb-btn secondary" @click="testConnection" :disabled="testingConnection">
              {{ testingConnection ? 'Testing...' : '🔍 Test Connection' }}
            </button>
            <button class="tb-btn primary" @click="saveSettings">Save Settings</button>
          </div>

          <div v-if="connectionStatus" class="connection-status" :class="connectionStatus.ok ? 'conn-ok' : 'conn-err'">
            {{ connectionStatus.ok ? '✅ Connected successfully!' : '❌ ' + connectionStatus.error }}
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, onMounted } from 'vue'

// ===== Types =====
interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
}

interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
}

interface ChatSettings {
  useApi: boolean
  endpoint: string
  apiKey: string
  model: string
  temperature: number
  maxTokens: number
}

// ===== State =====
const inputText = ref('')
const isTyping = ref(false)
const sidebarOpen = ref(true)
const showSettings = ref(false)
const showKey = ref(false)
const testingConnection = ref(false)
const connectionStatus = ref<{ ok: boolean; error?: string } | null>(null)
const messagesRef = ref<HTMLElement | null>(null)

// ===== Settings =====
const defaultSettings: ChatSettings = {
  useApi: false,
  endpoint: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'gpt-4o-mini',
  temperature: 0.7,
  maxTokens: 1024,
}

const settings = reactive<ChatSettings>({ ...defaultSettings })

onMounted(() => {
  const saved = localStorage.getItem('ai-chat-settings')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      Object.assign(settings, parsed)
    } catch {}
  }
  const savedConvs = localStorage.getItem('ai-chat-conversations')
  if (savedConvs) {
    try { conversations.value = JSON.parse(savedConvs) } catch {}
  }
})

watch(settings, () => {
  localStorage.setItem('ai-chat-settings', JSON.stringify({ ...settings }))
}, { deep: true })

// ===== Conversations =====
const conversations = ref<Conversation[]>([])
const activeConvIdx = ref(0)

const currentMessages = computed(() => {
  if (conversations.value.length === 0) return []
  return conversations.value[activeConvIdx.value]?.messages ?? []
})

function saveConvs() {
  localStorage.setItem('ai-chat-conversations', JSON.stringify(conversations.value))
}

function newConversation() {
  const conv: Conversation = {
    id: Date.now().toString(),
    title: 'New Chat',
    messages: [],
  }
  conversations.value.push(conv)
  activeConvIdx.value = conversations.value.length - 1
  saveConvs()
  sidebarOpen.value = false
}

function switchConversation(i: number) {
  activeConvIdx.value = i
  sidebarOpen.value = false
}

function deleteConversation(i: number) {
  conversations.value.splice(i, 1)
  if (activeConvIdx.value >= conversations.value.length) {
    activeConvIdx.value = Math.max(0, conversations.value.length - 1)
  }
  saveConvs()
}

function clearMessages() {
  if (conversations.value[activeConvIdx.value]) {
    conversations.value[activeConvIdx.value].messages = []
    saveConvs()
  }
}

function generateTitle(messages: ChatMessage[]): string {
  if (messages.length === 0) return 'New Chat'
  const first = messages.find(m => m.role === 'user')
  if (!first) return 'New Chat'
  const text = first.content.slice(0, 40)
  return text.length < first.content.length ? text + '...' : text
}

// ===== Chat logic =====
function autoResize(e: Event) {
  const el = e.target as HTMLTextAreaElement
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 150) + 'px'
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

function timeStr() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

// ===== Send =====
async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || isTyping.value) return

  // Ensure active conversation
  if (conversations.value.length === 0) newConversation()

  const userMsg: ChatMessage = { role: 'user', content: text, timestamp: timeStr() }
  conversations.value[activeConvIdx.value].messages.push(userMsg)
  conversations.value[activeConvIdx.value].title = generateTitle(conversations.value[activeConvIdx.value].messages)
  saveConvs()

  inputText.value = ''
  scrollToBottom()

  isTyping.value = true

  try {
    let responseText = ''

    if (settings.useApi && settings.apiKey) {
      responseText = await callApi(text)
    } else {
      responseText = await simulateResponse(text)
    }

    const assistantMsg: ChatMessage = {
      role: 'assistant',
      content: responseText,
      timestamp: timeStr(),
    }
    conversations.value[activeConvIdx.value].messages.push(assistantMsg)
    saveConvs()
  } catch (err: any) {
    const errorMsg: ChatMessage = {
      role: 'assistant',
      content: `⚠️ Error: ${err.message || 'Failed to get response. Please check your API settings.'}`,
      timestamp: timeStr(),
    }
    conversations.value[activeConvIdx.value].messages.push(errorMsg)
    saveConvs()
  }

  isTyping.value = false
  scrollToBottom()
}

// ===== API Call (OpenAI-compatible) =====
async function callApi(userText: string): Promise<string> {
  const msgs = currentMessages.value.map(m => ({ role: m.role, content: m.content }))

  const response = await fetch(`${settings.endpoint.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      messages: msgs,
      temperature: settings.temperature,
      max_tokens: settings.maxTokens,
    }),
  })

  if (!response.ok) {
    const errBody = await response.text()
    throw new Error(`API ${response.status}: ${errBody.slice(0, 200)}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || 'No response from model.'
}

// ===== Simulated Response =====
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

async function simulateResponse(userText: string): Promise<string> {
  // Simulate network delay
  const delay = 800 + Math.random() * 1200
  await new Promise(r => setTimeout(r, delay))

  // Try to generate a context-aware response
  const lower = userText.toLowerCase()
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return "Hello! 👋 Welcome to AI Chat! I'm running in **Demo Mode** right now. To connect a real AI model, click the ⚙️ Settings button in the sidebar and configure your API endpoint.\n\nWhat would you like to chat about?"
  }
  if (lower.includes('api') || lower.includes('key') || lower.includes('settings')) {
    return "To configure a real AI model, open **Settings** (⚙️ icon in the sidebar) and:\n\n1. Toggle **API Mode** on\n2. Enter your **API Endpoint** (e.g., `https://api.openai.com/v1`)\n3. Enter your **API Key**\n4. Choose a **Model** (e.g., `gpt-4o-mini`, `deepseek-chat`, etc.)\n\nYou can also try the preset buttons for OpenAI, Ollama, DeepSeek, or Groq!"
  }
  if (lower.includes('code') || lower.includes('function') || lower.includes('program')) {
    return "Here's an example of what I can help with:\n\n```python\ndef fibonacci(n):\n    \"\"\"Generate fibonacci sequence up to n terms.\"\"\"\n    a, b = 0, 1\n    result = []\n    for _ in range(n):\n        result.append(a)\n        a, b = b, a + b\n    return result\n\nprint(fibonacci(10))\n# Output: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]\n```\n\nWhat kind of code would you like to explore? Connect a real API for better responses!"
  }

  const idx = Math.floor(Math.random() * demoResponses.length)
  return demoResponses[idx]
}

// ===== Test Connection =====
async function testConnection() {
  testingConnection.value = true
  connectionStatus.value = null
  try {
    const response = await fetch(`${settings.endpoint.replace(/\/$/, '')}/models`, {
      headers: { 'Authorization': `Bearer ${settings.apiKey}` },
    })
    if (response.ok) {
      connectionStatus.value = { ok: true }
    } else {
      const err = await response.text()
      connectionStatus.value = { ok: false, error: `HTTP ${response.status}: ${err.slice(0, 100)}` }
    }
  } catch (err: any) {
    connectionStatus.value = { ok: false, error: err.message || 'Connection failed' }
  }
  testingConnection.value = false
}

function saveSettings() {
  localStorage.setItem('ai-chat-settings', JSON.stringify({ ...settings }))
  showSettings.value = false
}

// ===== Presets =====
function applyPreset(name: string) {
  switch (name) {
    case 'openai':
      settings.endpoint = 'https://api.openai.com/v1'
      settings.model = 'gpt-4o-mini'
      break
    case 'ollama':
      settings.endpoint = 'http://localhost:11434/v1'
      settings.model = 'llama3.2'
      break
    case 'deepseek':
      settings.endpoint = 'https://api.deepseek.com/v1'
      settings.model = 'deepseek-chat'
      break
    case 'groq':
      settings.endpoint = 'https://api.groq.com/openai/v1'
      settings.model = 'llama-3.3-70b-versatile'
      break
  }
}

// ===== Markdown render =====
function renderMarkdown(text: string): string {
  let html = text
    // Code blocks
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="code-block">$2</code></pre>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // Tables (simple)
    .replace(/\|(.+)\|\n\|[-| ]+\|\n((?:\|.+\|\n?)*)/g, (_, header, rows) => {
      const headers = header.split('|').map((h: string) => h.trim()).filter(Boolean)
      const rowList = rows.trim().split('\n').map((r: string) => r.split('|').map((c: string) => c.trim()).filter(Boolean))
      let table = '<table class="md-table"><thead><tr>'
      headers.forEach((h: string) => { table += `<th>${h}</th>` })
      table += '</tr></thead><tbody>'
      rowList.forEach((row: string[]) => {
        table += '<tr>'
        row.forEach((c: string) => { table += `<td>${c}</td>` })
        table += '</tr>'
      })
      table += '</tbody></table>'
      return table
    })
    // Blockquote
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    // Unordered list
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    // Ordered list
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // Line breaks
    .replace(/\n/g, '<br/>')
  return html
}
</script>

<style scoped>
.ai-chat { height: calc(100vh - 180px); min-height: 450px; }
.chat-layout { display: flex; height: 100%; border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden; background: var(--card-bg); }

/* Sidebar */
.chat-sidebar {
  width: 260px; background: var(--bg-secondary); border-right: 1px solid var(--border-color);
  display: flex; flex-direction: column; flex-shrink: 0; transition: transform 0.25s ease;
}
.sidebar-header { display: flex; justify-content: space-between; align-items: center; padding: 16px; border-bottom: 1px solid var(--border-color); }
.sidebar-header h3 { margin: 0; font-size: 1rem; }
.sidebar-close { display: none; background: none; border: none; font-size: 1.1rem; cursor: pointer; color: var(--text-secondary); }
.new-chat-btn { margin: 12px 12px 8px; padding: 10px; background: var(--accent); color: white; border: none; border-radius: 8px; font-size: 0.85rem; cursor: pointer; font-weight: 600; transition: filter 0.2s; }
.new-chat-btn:hover { filter: brightness(1.1); }
.conv-list { flex: 1; overflow-y: auto; padding: 4px 8px; }
.conv-item { display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px 12px; border: none; background: none; border-radius: 8px; cursor: pointer; text-align: left; font-size: 0.82rem; color: var(--text-primary); transition: background 0.15s; margin-bottom: 2px; }
.conv-item:hover { background: rgba(0,0,0,0.04); }
.conv-item.active { background: rgba(102,126,234,0.1); color: var(--accent); }
.conv-icon { font-size: 0.9rem; flex-shrink: 0; }
.conv-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.conv-delete { background: none; border: none; cursor: pointer; font-size: 0.75rem; opacity: 0; padding: 2px; transition: opacity 0.15s; }
.conv-item:hover .conv-delete { opacity: 0.6; }
.conv-delete:hover { opacity: 1 !important; }
.conv-empty { padding: 20px; text-align: center; color: var(--text-secondary); font-size: 0.8rem; }

.sidebar-footer { padding: 12px; border-top: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 8px; }
.mode-badge { font-size: 0.75rem; padding: 4px 10px; border-radius: 6px; text-align: center; font-weight: 600; }
.mode-badge.mode-api { background: rgba(0,220,130,0.1); color: #00a86b; }
.mode-badge.mode-demo { background: rgba(255,217,61,0.15); color: #b8860b; }
.settings-btn { padding: 8px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); cursor: pointer; font-size: 0.8rem; color: var(--text-primary); transition: border-color 0.2s; }
.settings-btn:hover { border-color: var(--accent); }

/* Main */
.chat-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }

/* Messages */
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

/* Typing */
.typing-indicator { display: flex; gap: 4px; padding: 14px 18px !important; align-items: center; }
.typing-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--text-secondary); animation: typingBounce 1.4s ease infinite; }
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes typingBounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-8px); } }

/* Input bar */
.input-bar { padding: 12px 16px 16px; border-top: 1px solid var(--border-color); background: var(--card-bg); }
.input-wrapper { display: flex; gap: 8px; align-items: flex-end; background: var(--bg-secondary); border: 1px solid var(--border-color); border-radius: 12px; padding: 4px; transition: border-color 0.2s; }
.input-wrapper:focus-within { border-color: var(--accent); }
.chat-input { flex: 1; border: none; background: none; padding: 10px 12px; font-size: 0.9rem; color: var(--text-primary); outline: none; resize: none; max-height: 150px; font-family: inherit; }
.chat-input::placeholder { color: var(--text-secondary); }
.send-btn { width: 40px; height: 40px; border-radius: 10px; border: none; background: var(--accent); color: white; font-size: 1.1rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
.send-btn:hover:not(:disabled) { filter: brightness(1.1); }
.send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.input-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 6px; padding: 0 4px; }
.model-indicator { font-size: 0.7rem; color: var(--text-secondary); }
.clear-btn { background: none; border: none; font-size: 0.7rem; color: var(--text-secondary); cursor: pointer; padding: 2px 6px; border-radius: 4px; }
.clear-btn:hover { color: var(--accent); }
.clear-btn:disabled { opacity: 0.3; cursor: not-allowed; }

/* Markdown */
:deep(.code-block) { display: block; padding: 12px; background: #1e1e2e; color: #cdd6f4; border-radius: 8px; font-size: 0.8rem; overflow-x: auto; margin: 8px 0; font-family: 'JetBrains Mono', monospace; line-height: 1.4; }
:deep(.inline-code) { padding: 2px 6px; background: rgba(102,126,234,0.1); border-radius: 4px; font-size: 0.8rem; font-family: 'JetBrains Mono', monospace; color: var(--accent); }
:deep(strong) { font-weight: 700; }
:deep(em) { font-style: italic; }
:deep(blockquote) { border-left: 3px solid var(--accent); padding: 8px 12px; margin: 8px 0; background: rgba(102,126,234,0.04); border-radius: 4px; color: var(--text-secondary); }
:deep(.md-table) { border-collapse: collapse; margin: 8px 0; font-size: 0.8rem; width: 100%; }
:deep(.md-table th) { padding: 6px 12px; background: rgba(102,126,234,0.06); font-weight: 600; text-align: left; border: 1px solid var(--border-color); }
:deep(.md-table td) { padding: 6px 12px; border: 1px solid var(--border-color); }
:deep(li) { margin: 4px 0; padding-left: 4px; color: var(--text-primary); }

/* Settings Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; animation: fadeIn 0.2s; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.settings-modal { background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 14px; width: 480px; max-width: 95vw; max-height: 85vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3); animation: slideUp 0.25s ease; }
@keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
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
.preset-btn { padding: 6px 14px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--bg-secondary); cursor: pointer; font-size: 0.8rem; color: var(--text-primary); transition: all 0.2s; }
.preset-btn:hover { border-color: var(--accent); color: var(--accent); }

.settings-footer { display: flex; gap: 8px; justify-content: flex-end; padding: 16px 20px; border-top: 1px solid var(--border-color); }
.tb-btn { padding: 8px 16px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--card-bg); color: var(--text-primary); font-size: 0.8rem; cursor: pointer; transition: all 0.2s; }
.tb-btn:hover { border-color: var(--accent); }
.tb-btn.primary { background: var(--accent); color: white; border-color: var(--accent); }
.tb-btn.primary:hover { filter: brightness(1.1); }
.tb-btn.secondary { background: var(--bg-secondary); }

.connection-status { padding: 10px 20px; font-size: 0.8rem; font-weight: 600; }
.conn-ok { background: rgba(0,220,130,0.08); color: #00a86b; }
.conn-err { background: rgba(255,107,107,0.08); color: #d32f2f; }

/* Toggle switch */
.toggle-switch { position: relative; display: inline-block; width: 44px; height: 24px; }
.toggle-switch input { opacity: 0; width: 0; height: 0; }
.toggle-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background: var(--border-color); border-radius: 24px; transition: 0.3s; }
.toggle-slider::before { content: ''; position: absolute; height: 18px; width: 18px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.3s; }
.toggle-switch input:checked + .toggle-slider { background: var(--accent); }
.toggle-switch input:checked + .toggle-slider::before { transform: translateX(20px); }

@media (max-width: 768px) {
  .chat-sidebar { position: absolute; left: 0; top: 0; bottom: 0; z-index: 10; transform: translateX(-100%); }
  .chat-sidebar.open { transform: translateX(0); box-shadow: 4px 0 20px rgba(0,0,0,0.15); }
  .sidebar-close { display: block; }
  .ai-chat { position: relative; }
  .message { max-width: 95%; }
  .settings-modal { width: 100%; max-width: 100%; height: 100%; max-height: 100%; border-radius: 0; }
}
</style>
