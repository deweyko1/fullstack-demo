<template>
  <div class="spike-layout">
    <!-- Loading Overlay -->
    <Transition name="fade">
      <div v-if="loading" class="loading-overlay">
        <div class="loader-spinner"></div>
        <span>Loading Dashboard...</span>
      </div>
    </Transition>

    <!-- Toast Notification -->
    <Transition name="slide-down">
      <div v-if="showWelcome" class="welcome-toast">
        <span class="toast-icon">🎉</span>
        <span>Welcome back, Jonathan! You have 38% more sales today.</span>
        <button class="toast-close" @click="showWelcome = false">✕</button>
      </div>
    </Transition>

    <!-- Sidebar -->
    <aside class="spike-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo-area">
          <span class="logo-icon">⚡</span>
          <span class="logo-text" v-show="!sidebarCollapsed">SpikeAdmin</span>
        </div>
        <button class="collapse-btn" @click="toggleSidebar">
          <span :class="{ 'rotated': sidebarCollapsed }">◀</span>
        </button>
      </div>
      <nav class="sidebar-nav">
        <a v-for="item in navItems" :key="item.label" :class="['nav-item', { active: item.active }]" href="#">
          <span class="nav-icon" v-html="item.icon"></span>
          <span class="nav-label" v-show="!sidebarCollapsed">{{ item.label }}</span>
          <span v-if="item.badge" class="nav-badge" :style="{ background: item.badgeColor }">{{ item.badge }}</span>
        </a>
      </nav>
      <div class="sidebar-user" v-show="!sidebarCollapsed">
        <div class="user-avatar">
          <img src="https://i.pravatar.cc/40?img=11" alt="user" />
          <span class="online-dot"></span>
        </div>
        <div class="user-info">
          <span class="user-name">Mike Nielsen</span>
          <span class="user-role">Admin</span>
        </div>
      </div>
    </aside>

    <!-- Main Area -->
    <div class="spike-main">
      <!-- Top Header -->
      <header class="spike-header">
        <div class="header-search">
          <span class="search-icon">🔍</span>
          <input type="text" placeholder="Search..." v-model="searchQuery" @focus="searchFocused = true" @blur="searchFocused = false" :class="{ focused: searchFocused }" />
        </div>
        <div class="header-actions">
          <button class="action-btn" title="Notifications" @click="toggleNotifPanel">
            <span>🔔</span>
            <span class="action-badge">{{ notifications.length }}</span>
            <span v-if="notifPulse" class="pulse-ring"></span>
          </button>
          <button class="action-btn" title="Messages">
            <span>✉️</span>
            <span class="action-badge">7</span>
          </button>
          <button class="action-btn" title="Fullscreen" @click="toggleFullscreen">
            <span :class="{ 'spin-once': isFullscreen }">⤢</span>
          </button>
          <div class="header-profile">
            <img src="https://i.pravatar.cc/32?img=11" alt="profile" />
            <span class="profile-name">Mike</span>
          </div>
        </div>
      </header>

      <!-- Notification Panel -->
      <Transition name="slide-right">
        <div v-if="showNotifPanel" class="notif-panel">
          <div class="notif-panel-header">
            <h4>Notifications</h4>
            <button @click="showNotifPanel = false">✕</button>
          </div>
          <div class="notif-list">
            <div v-for="(n, i) in notifications" :key="i" class="notif-item" :class="{ unread: !n.read }">
              <span class="notif-dot"></span>
              <div class="notif-content">
                <p>{{ n.text }}</p>
                <small>{{ n.time }}</small>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Dashboard Content -->
      <div class="spike-content">
        <!-- Breadcrumb -->
        <div class="content-header animate-in">
          <div class="header-title-area">
            <h2>Dashboard</h2>
            <div class="breadcrumb">
              <span>Home</span>
              <span class="sep">/</span>
              <span class="current">Dashboard</span>
            </div>
          </div>
          <div class="header-actions-right">
            <button class="action-pill" @click="refreshDashboard">
              <span :class="{ spinning: refreshing }">🔄</span>
              Refresh
            </button>
            <button class="action-pill primary" @click="showDatePicker = !showDatePicker">
              📅 {{ selectedWeek }}
            </button>
          </div>
        </div>

        <!-- Congratulations + Stats Row -->
        <div class="congrats-row">
          <div class="congrats-card animate-slide-up" style="animation-delay: 0.05s">
            <div class="congrats-text">
              <span class="congrats-subtitle">Welcome back,</span>
              <h3>Congratulations Jonathan!</h3>
              <p>You have done <strong>38%</strong> more sales today. Check your new badge in your profile.</p>
              <button class="congrats-btn">
                View Profile
                <span class="btn-arrow">→</span>
              </button>
            </div>
            <div class="congrats-illustration">
              <svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="40" y="80" width="120" height="60" rx="8" fill="rgba(255,255,255,0.15)"/>
                <rect x="60" y="90" width="80" height="40" rx="4" fill="rgba(255,255,255,0.1)"/>
                <circle cx="100" cy="70" r="25" fill="rgba(255,255,255,0.2)"/>
                <circle cx="100" cy="65" r="10" fill="rgba(255,255,255,0.3)"/>
                <rect x="85" y="75" width="30" height="15" rx="4" fill="rgba(255,255,255,0.25)"/>
                <rect x="140" y="100" width="20" height="30" rx="4" fill="rgba(255,255,255,0.15)"/>
                <rect x="40" y="110" width="20" height="20" rx="4" fill="rgba(255,255,255,0.15)"/>
                <line x1="95" y1="55" x2="95" y2="45" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
                <line x1="105" y1="55" x2="105" y2="45" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
                <circle cx="160" cy="40" r="3" fill="rgba(255,255,255,0.3)">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite"/>
                </circle>
                <circle cx="30" cy="50" r="2" fill="rgba(255,255,255,0.2)">
                  <animate attributeName="opacity" values="0.2;0.8;0.2" dur="3s" repeatCount="indefinite"/>
                </circle>
              </svg>
            </div>
          </div>

          <div class="stat-mini-cards">
            <div v-for="(s, i) in miniStats" :key="s.label" class="stat-mini animate-slide-up" :style="{ animationDelay: `${0.1 + i * 0.05}s`, background: s.bg }">
              <div class="mini-icon" :style="{ background: s.iconBg }">
                <span class="bounce-icon" v-html="s.icon"></span>
              </div>
              <div class="mini-info">
                <span class="mini-value">{{ animateNumber(s.targetValue, s.animatedValue) }}</span>
                <span class="mini-label">{{ s.label }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="charts-row">
          <!-- Total Orders (Bar Chart) -->
          <div class="chart-card wide-card animate-slide-up" style="animation-delay: 0.2s">
            <div class="card-header">
              <div>
                <h4>Total Orders</h4>
                <span class="card-subtitle">Weekly order updates</span>
              </div>
              <select v-model="selectedWeek" class="card-select" @change="animateBars = false; $nextTick(() => animateBars = true)">
                <option>This Week</option>
                <option>Last Week</option>
                <option>This Month</option>
              </select>
            </div>
            <div class="bar-chart" ref="barChartRef">
              <div class="bar-item" v-for="(b, i) in weeklyOrders" :key="i">
                <div class="bar" :class="{ 'bar-animated': animateBars }"
                  :style="{ height: animateBars ? b.pct + '%' : '0%', '--delay': i * 0.08 + 's' }">
                  <span class="bar-val">{{ b.val }}</span>
                </div>
                <span class="bar-label">{{ b.label }}</span>
              </div>
            </div>
          </div>

          <!-- Payments -->
          <div class="chart-card animate-slide-up" style="animation-delay: 0.25s">
            <div class="card-header">
              <div>
                <h4>Payments</h4>
                <span class="card-subtitle">Last 7 days</span>
              </div>
            </div>
            <div class="donut-container">
              <div class="donut-chart" ref="donutRef">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(0,0,0,0.06)" stroke-width="12" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#5D87FF" stroke-width="12"
                    stroke-dasharray="251.2 251.2"
                    :stroke-dashoffset="donutOffset1"
                    transform="rotate(-90, 50, 50)"
                    class="donut-segment" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#49BEFF" stroke-width="12"
                    stroke-dasharray="125.6 251.2"
                    :stroke-dashoffset="donutOffset2"
                    transform="rotate(-90, 50, 50)"
                    class="donut-segment" style="animation-delay: 0.4s" />
                </svg>
                <div class="donut-center">
                  <span class="donut-total">{{ animateNumber(12389, animatedPayments) }}</span>
                  <span class="donut-change">
                    <span class="change-arrow">↓</span> 3.8%
                  </span>
                </div>
              </div>
              <div class="donut-legend">
                <div class="legend-item">
                  <span class="legend-dot" style="background:#5D87FF"></span>
                  <span>PayPal</span>
                  <span class="legend-pct">52%</span>
                </div>
                <div class="legend-item">
                  <span class="legend-dot" style="background:#49BEFF"></span>
                  <span>Credit Card</span>
                  <span class="legend-pct">48%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Row 2 -->
        <div class="stats-row-2">
          <div class="chart-card small-stat-card animate-slide-up" style="animation-delay: 0.3s">
            <div class="card-header">
              <h4>Products</h4>
              <span class="trend-badge up">▲ +26.5%</span>
            </div>
            <div class="stat-big">
              <span class="stat-big-value">{{ animateNumber(432, animatedProducts) }}</span>
            </div>
            <span class="stat-big-sub">$18k Profit more than last month</span>
            <div class="mini-sparkline">
              <div v-for="(v, i) in sparklineAnimated" :key="i" class="spark-bar"
                :style="{ height: v + '%', '--spark-delay': i * 0.03 + 's' }">
              </div>
            </div>
          </div>

          <div class="chart-card small-stat-card animate-slide-up" style="animation-delay: 0.35s">
            <div class="card-header">
              <h4>Latest Deal</h4>
              <span class="trend-badge up">▲ +18%</span>
            </div>
            <div class="deal-progress">
              <div class="deal-amounts">
                <span class="deal-current">{{ animateNumber(98500, animatedDeal) }}</span>
                <span class="deal-target">$1,22,900</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" :style="{ width: dealProgressPct + '%' }"></div>
              </div>
              <span class="deal-sub">Coupons used: <strong>18/22</strong></span>
            </div>
          </div>

          <div class="chart-card small-stat-card animate-slide-up" style="animation-delay: 0.4s">
            <div class="card-header">
              <h4>Recent Purchasers</h4>
            </div>
            <div class="purchaser-avatars">
              <div class="avatar-stack">
                <img v-for="(p, i) in purchasers" :key="i" :src="p" alt="purchaser" class="purchaser-avatar"
                  :style="{ zIndex: purchasers.length - i, '--avatar-delay': i * 0.1 + 's' }" />
              </div>
              <span class="avatar-more">+8</span>
            </div>
            <div class="purchaser-stats">
              <span class="purchaser-label">New today</span>
              <span class="purchaser-count" ref="purchaserCountRef">{{ animateNumber(8, animatedPurchasers) }}</span>
            </div>
          </div>

          <div class="chart-card small-stat-card animate-slide-up" style="animation-delay: 0.45s">
            <div class="card-header">
              <h4>Customers</h4>
              <span class="trend-badge up">▲ +26.5%</span>
            </div>
            <div class="stat-big">
              <span class="stat-big-value">{{ animateNumber(6380, animatedCustomers) }}</span>
            </div>
            <span class="stat-big-sub">April 07 - April 14</span>
            <div class="customers-bar">
              <div class="cust-row">
                <span class="cust-label">6,380</span>
                <div class="cust-bar-track">
                  <div class="cust-bar-fill" style="width: 100%"></div>
                </div>
              </div>
              <div class="cust-row">
                <span class="cust-label">4,298</span>
                <div class="cust-bar-track">
                  <div class="cust-bar-fill" :style="{ width: customerBarPct + '%' }"></div>
                </div>
              </div>
              <span class="cust-label-foot">Last Week</span>
            </div>
          </div>
        </div>

        <!-- Table Section -->
        <div class="table-section">
          <div class="chart-card wide-card animate-slide-up" style="animation-delay: 0.5s">
            <div class="card-header">
              <h4>Product Orders</h4>
              <div class="table-tabs">
                <button v-for="tab in ['all', 'confirmed', 'pending', 'cancelled']" :key="tab"
                  :class="{ active: ordersTab === tab }" @click="ordersTab = tab">
                  {{ tab.charAt(0).toUpperCase() + tab.slice(1) }}
                </button>
              </div>
            </div>
            <div class="data-table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Products</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, i) in filteredOrders" :key="i"
                    :style="{ '--row-delay': i * 0.05 + 's' }" class="table-row-anim">
                    <td class="td-product">{{ row.product }}</td>
                    <td class="td-payment">{{ row.payment }}</td>
                    <td>
                      <span :class="['status-badge', 'pulse-badge', row.statusClass]">{{ row.status }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="table-footer">
              <span>1-6 of 32</span>
              <div class="pagination-controls">
                <button class="page-btn" @click="pageAnim('prev')">◀</button>
                <button class="page-btn active">1</button>
                <button class="page-btn">2</button>
                <button class="page-btn">3</button>
                <button class="page-btn" @click="pageAnim('next')">▶</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Row -->
        <div class="bottom-row">
          <div class="chart-card animate-slide-up" style="animation-delay: 0.55s">
            <div class="card-header">
              <h4>Visit From USA</h4>
            </div>
            <div class="usa-stats">
              <div v-for="(loc, i) in locations" :key="loc.name" class="usa-item">
                <span class="usa-name">{{ loc.name }}</span>
                <div class="usa-bar-track">
                  <div class="usa-bar-fill" :style="{ width: usaBarWidths[i] + '%', background: loc.color }"></div>
                </div>
                <span class="usa-pct">{{ loc.pct }}%</span>
              </div>
            </div>
          </div>

          <div class="chart-card wide-card animate-slide-up" style="animation-delay: 0.6s">
            <div class="card-header">
              <h4>Latest Reviews</h4>
              <span class="card-subtitle">Reviewed across all channels</span>
            </div>
            <div class="data-table-wrapper">
              <table class="data-table reviews-table">
                <thead>
                  <tr>
                    <th>Products</th>
                    <th>Customer</th>
                    <th>Review</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(review, i) in reviews" :key="i" class="table-row-anim" :style="{ '--row-delay': i * 0.05 + 's' }">
                    <td class="td-product">{{ review.product }}</td>
                    <td class="td-customer">
                      <strong>{{ review.customer }}</strong>
                      <br /><small>{{ review.email }}</small>
                    </td>
                    <td class="td-review">
                      <div class="stars">
                        <span v-for="s in 5" :key="s" :class="['star', { filled: s <= review.rating }]"
                          :style="{ '--star-delay': s * 0.1 + 's' }">★</span>
                      </div>
                      <p class="review-text">{{ review.text }}</p>
                    </td>
                    <td>
                      <span :class="['status-badge', 'pulse-badge', review.statusClass]">{{ review.status }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="table-footer">
                <span>1-6 of 32</span>
                <div class="pagination-controls">
                  <button class="page-btn">◀</button>
                  <button class="page-btn active">1</button>
                  <button class="page-btn">2</button>
                  <button class="page-btn">3</button>
                  <button class="page-btn">▶</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Top Selling Products -->
        <div class="products-section animate-slide-up" style="animation-delay: 0.65s">
          <div class="section-header-bar">
            <h4>Top Selling Products</h4>
            <button class="view-all-btn">View All →</button>
          </div>
          <div class="products-grid">
            <div class="product-card" v-for="product in topProducts" :key="product.name"
              :style="{ '--prod-delay': product.rating * 0.1 + 's' }">
              <div class="product-img" :style="{ background: product.imgBg }">
                <span class="product-emoji">{{ product.emoji }}</span>
              </div>
              <div class="product-info">
                <h5>{{ product.name }}</h5>
                <div class="product-pricing">
                  <span class="product-price">${{ product.price }}</span>
                  <span class="product-original">${{ product.original }}</span>
                </div>
                <div class="product-stars">
                  <span v-for="s in 5" :key="s" :class="['star', { filled: s <= product.rating }]">★</span>
                </div>
                <button class="add-cart-btn" @click="addToCart(product.name)">
                  <span class="btn-default">Add to Cart</span>
                  <span class="btn-done">✓ Added</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <footer class="spike-footer">
        <span>Design inspired by <strong>SpikeAdmin</strong></span>
        <span>© 2026 Fullstack Demo</span>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

// Animation States
const loading = ref(true)
const showWelcome = ref(false)
const showNotifPanel = ref(false)
const notifPulse = ref(true)
const sidebarCollapsed = ref(false)
const searchQuery = ref('')
const searchFocused = ref(false)
const isFullscreen = ref(false)
const selectedWeek = ref('This Week')
const ordersTab = ref('all')
const animatedPayments = ref(0)
const animatedProducts = ref(0)
const animatedDeal = ref(0)
const animatedPurchasers = ref(0)
const animatedCustomers = ref(0)
const animateBars = ref(false)
const refreshing = ref(false)
const showDatePicker = ref(false)
const donutOffset1 = ref(251.2)
const donutOffset2 = ref(251.2)
const sparklineAnimated = ref<number[]>([])
const usaBarWidths = ref<number[]>([])
const dealProgressPct = ref(0)
const customerBarPct = ref(0)
const cartAnimating = ref<string | null>(null)

const productSparklineData = [30, 45, 25, 60, 40, 55, 70, 50, 65, 35, 80, 45, 55, 60, 40]
const miniStatsTargets = [64, 4, 12, 6380]

const navItems = [
  { icon: '&#9679;', label: 'Dashboard', active: true, badge: null as string | null, badgeColor: '' },
  { icon: '&#9632;', label: 'Analytics', active: false, badge: 'Pro', badgeColor: '#FF6B6B' },
  { icon: '&#9671;', label: 'eCommerce', active: false, badge: null, badgeColor: '' },
  { icon: '&#9638;', label: 'CRM', active: false, badge: null, badgeColor: '' },
  { icon: '&#9776;', label: 'Apps', active: false, badge: '3', badgeColor: '#5D87FF' },
  { icon: '&#9881;', label: 'Settings', active: false, badge: null, badgeColor: '' },
]

const miniStats = computed(() => [
  { value: '64', targetValue: 64, animatedValue: animatedPurchasers, label: 'New Orders', icon: '&#9889;', bg: 'linear-gradient(135deg, #5D87FF, #3D5AFE)', iconBg: 'rgba(255,255,255,0.2)' },
  { value: '4', targetValue: 4, animatedValue: animatedPurchasers, label: 'On Hold', icon: '&#9200;', bg: 'linear-gradient(135deg, #FFAE1F, #FF8F00)', iconBg: 'rgba(255,255,255,0.2)' },
  { value: '12', targetValue: 12, animatedValue: animatedPurchasers, label: 'Delivered', icon: '&#10003;', bg: 'linear-gradient(135deg, #39B69A, #1B8368)', iconBg: 'rgba(255,255,255,0.2)' },
  { value: '6,380', targetValue: 6380, animatedValue: animatedCustomers, label: 'Customers', icon: '&#128101;', bg: 'linear-gradient(135deg, #FF6B6B, #D32F2F)', iconBg: 'rgba(255,255,255,0.2)' },
])

const weeklyOrders = [
  { label: 'Mon', val: 32, pct: 100 },
  { label: 'Tue', val: 24, pct: 75 },
  { label: 'Wed', val: 16, pct: 50 },
  { label: 'Thu', val: 16, pct: 50 },
  { label: 'Fri', val: 8, pct: 25 },
  { label: 'Sat', val: 0, pct: 3 },
  { label: 'Sun', val: 0, pct: 3 },
]

const purchasers = [
  'https://i.pravatar.cc/36?img=1',
  'https://i.pravatar.cc/36?img=2',
  'https://i.pravatar.cc/36?img=3',
  'https://i.pravatar.cc/36?img=4',
  'https://i.pravatar.cc/36?img=5',
]

const notifications = ref([
  { text: 'New order received from John Doe ($385.90)', time: '2 min ago', read: false },
  { text: 'Payment of $64.95 was made to Michael', time: '15 min ago', read: false },
  { text: 'New sale recorded - iPhone 13 Pro', time: '1 hour ago', read: false },
])

const orders = [
  { product: 'iPhone 13 pro max - Pacific Blue - 128GB', payment: '$180 / $499 Partially paid', status: 'Confirmed', statusClass: 'confirmed' },
  { product: 'Apple MacBook Pro 13 inch - M1 - 8/256GB', payment: '$120 / $499 Full paid', status: 'Confirmed', statusClass: 'confirmed' },
  { product: 'PlayStation 5 DualSense Wireless Controller', payment: '$120 / $499 Cancelled', status: 'Cancelled', statusClass: 'cancelled' },
  { product: 'Amazon Basics Mesh, Mid-Back Swivel Office', payment: '$120 / $499 Partially paid', status: 'Confirmed', statusClass: 'confirmed' },
  { product: 'Sony X85J 75 Inch Sony 4K Ultra HD LED Smart', payment: '$120 / $499 Full paid', status: 'Confirmed', statusClass: 'confirmed' },
  { product: 'Samsung Galaxy Watch 4 Classic 42mm', payment: '$90 / $349 Partially paid', status: 'Pending', statusClass: 'pending' },
  { product: 'Bose QuietComfort 45 Wireless Headphones', payment: '$200 / $329 Full paid', status: 'Pending', statusClass: 'pending' },
]

const filteredOrders = computed(() => {
  if (ordersTab.value === 'all') return orders
  return orders.filter(o => o.statusClass === ordersTab.value)
})

const locations = [
  { name: 'LA', pct: 28, color: '#5D87FF' },
  { name: 'NY', pct: 21, color: '#49BEFF' },
  { name: 'KA', pct: 18, color: '#39B69A' },
  { name: 'AZ', pct: 12, color: '#FFAE1F' },
  { name: 'TX', pct: 8, color: '#FF6B6B' },
  { name: 'FL', pct: 5, color: '#A78BFA' },
]

const reviews = [
  { product: 'iPhone 13 pro max', customer: 'Arlene McCoy', email: 'macoy@arlene.com', rating: 5, text: 'This theme is great. Clean and easy to understand.', status: 'Confirmed', statusClass: 'confirmed' },
  { product: 'Apple MacBook Pro 13 inch', customer: 'Jerome Bell', email: 'belljerome@yahoo.com', rating: 4, text: 'It is a Mac, after all. Once you have gone Mac, no going back.', status: 'Pending', statusClass: 'pending' },
  { product: 'PlayStation 5 DualSense', customer: 'Jacob Jones', email: 'jones009@hotmail.com', rating: 5, text: 'The best experience we could hope for. Amazing service.', status: 'Pending', statusClass: 'pending' },
  { product: 'Amazon Basics Office Chair', customer: 'Annette Black', email: 'blackanne@yahoo.com', rating: 3, text: 'The controller is quite comfy for me.', status: 'Confirmed', statusClass: 'confirmed' },
  { product: 'Sony 4K Ultra HD LED Smart', customer: 'Albert Flores', email: 'albertflo9@gmail.com', rating: 4, text: 'This theme is great. Perfect for those who don\'t have time.', status: 'Pending', statusClass: 'pending' },
]

const topProducts = [
  { name: 'Boat Headphone', price: 285, original: 375, rating: 4, emoji: '🎧', imgBg: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)' },
  { name: 'MacBook Air Pro', price: 900, original: 650, rating: 5, emoji: '💻', imgBg: 'linear-gradient(135deg, #F3E5F5, #E1BEE7)' },
  { name: 'Red Velvet Dress', price: 200, original: 150, rating: 3, emoji: '👗', imgBg: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)' },
  { name: 'Cute Soft Teddybear', price: 345, original: 285, rating: 4, emoji: '🧸', imgBg: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)' },
]

// Animations
function animateNumber(target: number, current: number): string {
  if (target >= 1000) {
    const val = Math.min(current, target)
    return '$' + val.toLocaleString()
  }
  return String(Math.min(Math.round(current), target))
}

function animateValue(target: number, ref: { value: number }, duration = 1000) {
  const start = performance.now()
  function step(now: number) {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3) // easeOutCubic
    ref.value = Math.round(target * eased)
    if (progress < 1) requestAnimationFrame(step)
    else ref.value = target
  }
  requestAnimationFrame(step)
}

function animateBarsSequence() {
  animateBars.value = false
  setTimeout(() => { animateBars.value = true }, 50)
}

function animateSparkline() {
  sparklineAnimated.value = productSparklineData.map(() => 0)
  productSparklineData.forEach((v, i) => {
    setTimeout(() => {
      sparklineAnimated.value[i] = v
    }, i * 30)
  })
}

function animateUsaBars() {
  usaBarWidths.value = locations.map(() => 0)
  locations.forEach((loc, i) => {
    setTimeout(() => {
      usaBarWidths.value[i] = loc.pct
    }, i * 80)
  })
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

function toggleNotifPanel() {
  showNotifPanel.value = !showNotifPanel.value
  if (showNotifPanel.value) {
    notifications.value.forEach(n => n.read = true)
    notifPulse.value = false
  }
}

function pageAnim(dir: string) {
  const btns = document.querySelectorAll('.page-btn')
  btns.forEach(b => b.classList.remove('active'))
  const target = dir === 'next' ? btns[2] : btns[1]
  if (target) target.classList.add('active')
}

function addToCart(name: string) {
  cartAnimating.value = name
  setTimeout(() => { cartAnimating.value = null }, 1200)
}

function refreshDashboard() {
  refreshing.value = true
  setTimeout(() => {
    refreshing.value = false
    initAnimations()
  }, 800)
}

function initAnimations() {
  const dur = 1200
  animateValue(12389, { value: animatedPayments }, dur)
  animateValue(432, { value: animatedProducts }, dur)
  animateValue(98500, { value: animatedDeal }, dur)
  animateValue(8, { value: animatedPurchasers }, dur)
  animateValue(6380, { value: animatedCustomers }, dur)
  animateBarsSequence()
  animateSparkline()
  animateUsaBars()
  animateValue(86.5, { value: dealProgressPct }, 1000)
  animateValue(67, { value: customerBarPct }, 1000)
}

onMounted(() => {
  // Simulate loading
  setTimeout(() => {
    loading.value = false
    setTimeout(() => { showWelcome.value = true }, 300)
    initAnimations()
  }, 1200)
})
</script>

<style scoped>
/* ======================= LAYOUT ======================= */
.spike-layout {
  display: flex;
  min-height: 100vh;
  background: #F0F5FA;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #2A3547;
}

/* ======================= LOADING ======================= */
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(240,245,250,0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 9999;
  font-size: 14px;
  color: #5D87FF;
  font-weight: 500;
}
.loader-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #E8EDF3;
  border-top-color: #5D87FF;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ======================= WELCOME TOAST ======================= */
.welcome-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #2A3547;
  color: #fff;
  padding: 14px 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 999;
  box-shadow: 0 8px 32px rgba(0,0,0,0.15);
  font-size: 14px;
  animation: toastIn 0.5s ease-out;
}
@keyframes toastIn {
  from { transform: translateX(-50%) translateY(-100px); opacity: 0; }
  to { transform: translateX(-50%) translateY(0); opacity: 1; }
}
.toast-icon { font-size: 20px; }
.toast-close {
  background: rgba(255,255,255,0.1);
  border: none;
  color: #fff;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 12px;
  transition: background 0.2s;
}
.toast-close:hover { background: rgba(255,255,255,0.2); }
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.4s ease; }
.slide-down-enter-from, .slide-down-leave-to { transform: translateX(-50%) translateY(-100px); opacity: 0; }

/* ======================= SIDEBAR ======================= */
.spike-sidebar {
  width: 260px;
  background: #fff;
  border-right: 1px solid #E8EDF3;
  display: flex;
  flex-direction: column;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  z-index: 100;
}
.spike-sidebar.collapsed { width: 70px; }
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid #E8EDF3;
}
.logo-area { display: flex; align-items: center; gap: 10px; }
.logo-icon { font-size: 24px; color: #5D87FF; }
.logo-text { font-size: 20px; font-weight: 700; color: #2A3547; white-space: nowrap; }
.collapse-btn {
  background: none; border: none; font-size: 12px; color: #98A4B3;
  cursor: pointer; padding: 4px 6px; border-radius: 4px; transition: all 0.2s;
}
.collapse-btn:hover { background: #F0F5FA; color: #5D87FF; }
.collapse-btn .rotated { transform: rotate(180deg); display: inline-block; }
.sidebar-nav { flex: 1; padding: 12px 0; }
.nav-item {
  display: flex; align-items: center; gap: 12px; padding: 10px 18px;
  color: #5A6A85; text-decoration: none; font-size: 14px; font-weight: 500;
  border-radius: 0 30px 30px 0; margin: 2px 12px 2px 0;
  transition: all 0.2s; position: relative; overflow: hidden;
}
.nav-item::after {
  content: ''; position: absolute; left: 0; top: 0; width: 3px; height: 100%;
  background: #5D87FF; transform: scaleY(0); transition: transform 0.2s;
}
.nav-item.active::after { transform: scaleY(1); }
.nav-item:hover { background: #F0F5FA; color: #5D87FF; }
.nav-item.active {
  background: linear-gradient(90deg, #E8F0FE, transparent);
  color: #5D87FF; font-weight: 600;
}
.nav-icon { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; }
.nav-label { flex: 1; white-space: nowrap; }
.nav-badge { padding: 2px 8px; border-radius: 12px; color: #fff; font-size: 11px; font-weight: 600; }
.sidebar-user {
  display: flex; align-items: center; gap: 12px; padding: 16px 18px;
  border-top: 1px solid #E8EDF3; position: relative;
}
.user-avatar { position: relative; }
.user-avatar img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
.online-dot {
  position: absolute; bottom: 0; right: 0; width: 10px; height: 10px;
  background: #39B69A; border: 2px solid #fff; border-radius: 50%;
}
.user-info { display: flex; flex-direction: column; }
.user-name { font-size: 14px; font-weight: 600; color: #2A3547; }
.user-role { font-size: 12px; color: #98A4B3; }

/* ======================= MAIN ======================= */
.spike-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }

/* Header */
.spike-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 28px; background: #fff;
  border-bottom: 1px solid #E8EDF3;
  position: sticky; top: 0; z-index: 50;
}
.header-search {
  display: flex; align-items: center; gap: 10px;
  background: #F5F7FA; padding: 8px 16px; border-radius: 8px; width: 280px;
  transition: all 0.3s;
}
.header-search:focus-within { background: #fff; box-shadow: 0 0 0 2px #5D87FF; }
.header-search input {
  border: none; background: none; outline: none; font-size: 14px; color: #2A3547; width: 100%;
  transition: all 0.3s;
}
.header-search input::placeholder { color: #98A4B3; }
.header-actions { display: flex; align-items: center; gap: 8px; }
.action-btn {
  position: relative; background: none; border: none; font-size: 18px;
  cursor: pointer; padding: 8px; border-radius: 8px; transition: all 0.2s; color: #5A6A85;
}
.action-btn:hover { background: #F5F7FA; transform: scale(1.05); }
.action-btn:active { transform: scale(0.95); }
.action-badge {
  position: absolute; top: 2px; right: 2px; background: #FF6B6B; color: #fff;
  font-size: 10px; font-weight: 700; padding: 1px 5px; border-radius: 10px;
  min-width: 16px; text-align: center; animation: badgePop 0.3s ease-out;
}
@keyframes badgePop {
  0% { transform: scale(0); }
  50% { transform: scale(1.3); }
  100% { transform: scale(1); }
}
.pulse-ring {
  position: absolute; inset: -4px; border-radius: 50%;
  border: 2px solid #FF6B6B; animation: pulseRing 2s ease-out infinite;
}
@keyframes pulseRing {
  0% { transform: scale(0.8); opacity: 0.5; }
  100% { transform: scale(1.3); opacity: 0; }
}
.spin-once { animation: spinOnce 0.5s ease-out; display: inline-block; }
@keyframes spinOnce { to { transform: rotate(180deg); } }
.header-profile {
  display: flex; align-items: center; gap: 8px;
  padding: 4px 8px 4px 4px; border-radius: 8px; cursor: pointer; transition: all 0.2s;
}
.header-profile:hover { background: #F5F7FA; }
.header-profile img { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
.profile-name { font-size: 14px; font-weight: 500; color: #2A3547; }

/* Notification Panel */
.notif-panel {
  position: fixed; top: 64px; right: 20px; width: 340px;
  background: #fff; border-radius: 14px; box-shadow: 0 8px 40px rgba(0,0,0,0.12);
  z-index: 200; border: 1px solid #E8EDF3; overflow: hidden;
}
.notif-panel-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 20px; border-bottom: 1px solid #E8EDF3;
}
.notif-panel-header h4 { margin: 0; font-size: 16px; }
.notif-panel-header button {
  background: none; border: none; font-size: 16px; cursor: pointer; color: #98A4B3;
}
.notif-list { max-height: 320px; overflow-y: auto; }
.notif-item {
  display: flex; gap: 12px; padding: 14px 20px; border-bottom: 1px solid #F0F4F9;
  transition: background 0.2s;
}
.notif-item:hover { background: #F8FAFC; }
.notif-item.unread { background: #F0F5FA; }
.notif-dot {
  width: 8px; height: 8px; border-radius: 50%; background: #5D87FF;
  margin-top: 6px; flex-shrink: 0;
}
.notif-item.unread .notif-dot { animation: notifPulse 1.5s ease-in-out infinite; }
@keyframes notifPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.notif-content p { margin: 0; font-size: 13px; color: #2A3547; }
.notif-content small { font-size: 11px; color: #98A4B3; }
.slide-right-enter-active, .slide-right-leave-active { transition: all 0.3s ease; }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(100px); opacity: 0; }

/* ======================= CONTENT ======================= */
.spike-content { padding: 24px 28px; flex: 1; }

/* Animate In */
.animate-in {
  animation: fadeInUp 0.6s ease-out;
}
.animate-slide-up {
  opacity: 0;
  animation: fadeInUp 0.6s ease-out forwards;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.content-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.content-header h2 { font-size: 22px; font-weight: 700; color: #2A3547; margin: 0; }
.header-title-area { display: flex; flex-direction: column; gap: 4px; }
.breadcrumb { font-size: 13px; color: #98A4B3; }
.breadcrumb .sep { margin: 0 6px; }
.breadcrumb .current { color: #5D87FF; font-weight: 500; }
.header-actions-right { display: flex; gap: 8px; }
.action-pill {
  background: #fff; border: 1px solid #E8EDF3; padding: 8px 16px;
  border-radius: 8px; font-size: 13px; color: #5A6A85; cursor: pointer;
  display: flex; align-items: center; gap: 6px; transition: all 0.2s;
}
.action-pill:hover { border-color: #5D87FF; color: #5D87FF; }
.action-pill.primary { background: #5D87FF; color: #fff; border-color: #5D87FF; }
.action-pill.primary:hover { background: #3D5AFE; }
.spinning { animation: spin 0.6s linear infinite; display: inline-block; }

/* ======================= CONGRATULATIONS ======================= */
.congrats-row { display: grid; grid-template-columns: 1.3fr 1fr; gap: 20px; margin-bottom: 20px; }
.congrats-card {
  background: linear-gradient(135deg, #5D87FF, #3D5AFE);
  border-radius: 14px; padding: 28px 32px;
  display: flex; justify-content: space-between; align-items: center;
  color: #fff; overflow: hidden; position: relative;
}
.congrats-card::before {
  content: ''; position: absolute; top: -50%; right: -20%;
  width: 300px; height: 300px; border-radius: 50%;
  background: rgba(255,255,255,0.05); pointer-events: none;
}
.congrats-text { max-width: 60%; position: relative; z-index: 1; }
.congrats-subtitle { font-size: 13px; opacity: 0.85; margin-bottom: 4px; display: block; }
.congrats-text h3 { font-size: 22px; font-weight: 700; margin: 0 0 8px 0; }
.congrats-text p { font-size: 13px; opacity: 0.9; line-height: 1.5; margin: 0 0 18px 0; }
.congrats-btn {
  background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.3);
  color: #fff; padding: 8px 20px; border-radius: 8px; font-size: 13px;
  font-weight: 500; cursor: pointer; transition: all 0.2s;
  display: inline-flex; align-items: center; gap: 8px;
}
.congrats-btn:hover { background: rgba(255,255,255,0.3); gap: 12px; }
.btn-arrow { transition: transform 0.2s; }
.congrats-btn:hover .btn-arrow { transform: translateX(4px); }
.congrats-illustration { flex-shrink: 0; position: relative; z-index: 1; }
.congrats-illustration svg { width: 160px; height: 130px; }

/* Mini Stat Cards */
.stat-mini-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.stat-mini {
  display: flex; align-items: center; gap: 14px; padding: 18px 16px;
  border-radius: 12px; color: #fff; cursor: pointer;
  transition: all 0.3s; position: relative; overflow: hidden;
}
.stat-mini:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
.stat-mini:active { transform: scale(0.98); }
.mini-icon {
  width: 42px; height: 42px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;
}
.bounce-icon { animation: bounceIn 0.5s ease-out; display: inline-block; }
@keyframes bounceIn {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}
.mini-info { display: flex; flex-direction: column; }
.mini-value { font-size: 20px; font-weight: 700; }
.mini-label { font-size: 12px; opacity: 0.85; }

/* ======================= CHARTS ======================= */
.charts-row { display: grid; grid-template-columns: 1.6fr 1fr; gap: 20px; margin-bottom: 20px; }
.chart-card {
  background: #fff; border-radius: 14px; padding: 22px 24px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04); border: 1px solid #ECF0F5;
  transition: box-shadow 0.3s, transform 0.3s;
}
.chart-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.06); transform: translateY(-1px); }
.card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; }
.card-header h4 { font-size: 16px; font-weight: 600; margin: 0; color: #2A3547; }
.card-subtitle { font-size: 12px; color: #98A4B3; margin-top: 2px; display: block; }
.card-select {
  background: #F5F7FA; border: 1px solid #E8EDF3; border-radius: 6px;
  padding: 6px 10px; font-size: 12px; color: #5A6A85; cursor: pointer; transition: border-color 0.2s;
}
.card-select:hover { border-color: #5D87FF; }

/* Bar Chart Animation */
.bar-chart {
  display: flex; align-items: flex-end; justify-content: space-between;
  height: 200px; padding-top: 10px; gap: 6px;
}
.bar-item { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
.bar {
  width: 100%; max-width: 40px;
  background: linear-gradient(180deg, #5D87FF, #3D5AFE);
  border-radius: 6px 6px 2px 2px; min-height: 4px; position: relative;
  display: flex; align-items: flex-start; justify-content: center;
}
.bar-animated {
  animation: barGrow 0.5s ease-out forwards;
  animation-delay: var(--delay, 0s);
}
@keyframes barGrow {
  from { height: 0% !important; opacity: 0; }
  to { opacity: 1; }
}
.bar:hover { filter: brightness(1.1); }
.bar-val { font-size: 10px; color: #fff; font-weight: 600; margin-top: 4px; }
.bar-label { font-size: 11px; color: #98A4B3; margin-top: 6px; }

/* Donut Animation */
.donut-container { display: flex; align-items: center; gap: 20px; padding: 10px 0; }
.donut-chart { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
.donut-chart svg { width: 100%; height: 100%; }
.donut-segment {
  transition: stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1);
}
.donut-center {
  position: absolute; inset: 0; display: flex;
  flex-direction: column; align-items: center; justify-content: center;
  animation: scaleIn 0.6s ease-out 0.5s both;
}
@keyframes scaleIn {
  from { transform: scale(0); }
  to { transform: scale(1); }
}
.donut-total { font-size: 16px; font-weight: 700; color: #2A3547; }
.donut-change { font-size: 12px; color: #FF6B6B; font-weight: 500; display: flex; align-items: center; gap: 2px; }
.change-arrow { animation: arrowBounce 1s ease-in-out infinite; display: inline-block; }
@keyframes arrowBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(2px); }
}
.donut-legend { display: flex; flex-direction: column; gap: 10px; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5A6A85; }
.legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.legend-pct { margin-left: auto; font-weight: 600; color: #2A3547; }

/* Stats Row 2 */
.stats-row-2 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
.small-stat-card { }
.stat-big { display: flex; align-items: baseline; gap: 8px; margin: 8px 0 4px; }
.stat-big-value { font-size: 28px; font-weight: 700; color: #2A3547; }
.trend-badge { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 20px; }
.trend-badge.up { color: #39B69A; background: rgba(57,182,154,0.1); }
.stat-big-sub { font-size: 12px; color: #98A4B3; display: block; margin-bottom: 10px; }

/* Sparkline Animation */
.mini-sparkline { display: flex; align-items: flex-end; gap: 2px; height: 40px; }
.spark-bar {
  flex: 1; background: linear-gradient(180deg, #5D87FF, #3D5AFE);
  border-radius: 2px; min-height: 2px;
  animation: sparkGrow 0.4s ease-out forwards;
  animation-delay: var(--spark-delay, 0s);
}
@keyframes sparkGrow {
  from { height: 0% !important; }
}

/* Deal Progress */
.deal-progress { padding: 10px 0; }
.deal-amounts { display: flex; justify-content: space-between; margin-bottom: 10px; }
.deal-current { font-size: 22px; font-weight: 700; color: #2A3547; }
.deal-target { font-size: 14px; color: #98A4B3; text-decoration: line-through; }
.progress-track { height: 8px; background: #ECF0F5; border-radius: 10px; overflow: hidden; margin-bottom: 8px; }
.progress-fill {
  height: 100%; background: linear-gradient(90deg, #5D87FF, #49BEFF);
  border-radius: 10px;
  transition: width 1.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.deal-sub { font-size: 12px; color: #98A4B3; }
.deal-sub strong { color: #2A3547; }

/* Purchaser Avatars */
.purchaser-avatars { display: flex; align-items: center; gap: 4px; padding: 14px 0; }
.avatar-stack { display: flex; }
.purchaser-avatar {
  width: 36px; height: 36px; border-radius: 50%; border: 2px solid #fff;
  margin-left: -8px; object-fit: cover;
  animation: avatarPop 0.4s ease-out forwards;
  animation-delay: var(--avatar-delay, 0s); opacity: 0;
}
@keyframes avatarPop {
  from { opacity: 0; transform: scale(0) translateX(-20px); }
  to { opacity: 1; transform: scale(1) translateX(0); }
}
.purchaser-avatar:first-child { margin-left: 0; }
.avatar-more {
  background: #5D87FF; color: #fff; width: 36px; height: 36px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 600; margin-left: -8px; border: 2px solid #fff;
  animation: avatarPop 0.4s ease-out 0.5s forwards; opacity: 0;
}
.purchaser-stats { display: flex; align-items: center; justify-content: space-between; }
.purchaser-label { font-size: 11px; color: #98A4B3; }
.purchaser-count { font-size: 18px; font-weight: 700; color: #2A3547; }

/* Customers */
.customers-bar { margin-top: 12px; }
.cust-row { margin-bottom: 8px; }
.cust-label { font-size: 13px; font-weight: 600; color: #2A3547; display: block; margin-bottom: 4px; }
.cust-label-foot { font-size: 12px; color: #98A4B3; margin-top: 2px; display: block; }
.cust-bar-track { height: 8px; background: #ECF0F5; border-radius: 10px; overflow: hidden; }
.cust-bar-fill {
  height: 100%; background: linear-gradient(90deg, #5D87FF, #49BEFF);
  border-radius: 10px;
  transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
}

/* ======================= TABLE ======================= */
.table-section { margin-bottom: 20px; }
.table-tabs { display: flex; gap: 4px; }
.table-tabs button {
  background: none; border: none; padding: 6px 14px; font-size: 12px;
  color: #5A6A85; border-radius: 20px; cursor: pointer; transition: all 0.2s; font-weight: 500;
}
.table-tabs button:hover { background: #F0F5FA; }
.table-tabs button.active { background: #5D87FF; color: #fff; }
.data-table-wrapper { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.data-table th {
  text-align: left; padding: 12px 14px; font-weight: 600; color: #98A4B3;
  font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #ECF0F5;
}
.data-table td { padding: 14px; border-bottom: 1px solid #F0F4F9; color: #5A6A85; }
.data-table tbody tr:hover { background: #F8FAFC; }
.table-row-anim {
  animation: rowFadeIn 0.4s ease-out forwards;
  animation-delay: var(--row-delay, 0s); opacity: 0;
}
@keyframes rowFadeIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
.td-product { font-weight: 500; color: #2A3547; max-width: 240px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.td-payment { font-size: 12px; }
.status-badge { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; display: inline-block; }
.pulse-badge { animation: badgeFadeIn 0.3s ease-out; }
@keyframes badgeFadeIn {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.status-badge.confirmed { background: rgba(57,182,154,0.1); color: #39B69A; }
.status-badge.pending { background: rgba(255,174,31,0.1); color: #FFAE1F; }
.status-badge.cancelled { background: rgba(255,107,107,0.1); color: #FF6B6B; }
.table-footer { display: flex; justify-content: space-between; align-items: center; padding: 14px 0 4px; font-size: 12px; color: #98A4B3; }
.pagination-controls { display: flex; gap: 4px; }
.page-btn {
  background: none; border: 1px solid #E8EDF3; padding: 4px 10px;
  border-radius: 6px; font-size: 12px; color: #5A6A85; cursor: pointer;
  transition: all 0.2s;
}
.page-btn:hover { border-color: #5D87FF; color: #5D87FF; }
.page-btn.active { background: #5D87FF; color: #fff; border-color: #5D87FF; }

/* ======================= BOTTOM ROW ======================= */
.bottom-row { display: grid; grid-template-columns: 1fr 1.7fr; gap: 20px; margin-bottom: 20px; }

/* USA Stats */
.usa-stats { display: flex; flex-direction: column; gap: 14px; padding: 6px 0; }
.usa-item { display: flex; align-items: center; gap: 12px; }
.usa-name { width: 30px; font-size: 13px; font-weight: 600; color: #2A3547; }
.usa-bar-track { flex: 1; height: 8px; background: #ECF0F5; border-radius: 10px; overflow: hidden; }
.usa-bar-fill { height: 100%; border-radius: 10px; transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1); }
.usa-pct { width: 36px; text-align: right; font-size: 13px; font-weight: 600; color: #2A3547; }

/* Reviews */
.td-customer { font-size: 12px; }
.td-customer small { color: #98A4B3; }
.stars { display: flex; gap: 2px; margin-bottom: 4px; }
.star { font-size: 14px; color: #E0E4EA; transition: all 0.2s; }
.star.filled { color: #FFAE1F; }
.star.filled { animation: starPop 0.3s ease-out forwards; animation-delay: var(--star-delay, 0s); }
@keyframes starPop {
  from { transform: scale(0); }
  50% { transform: scale(1.3); }
  to { transform: scale(1); }
}
.review-text { font-size: 12px; color: #98A4B3; margin: 0; line-height: 1.4; max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ======================= PRODUCTS ======================= */
.products-section {
  background: #fff; border-radius: 14px; padding: 22px 24px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04); border: 1px solid #ECF0F5; margin-bottom: 20px;
}
.section-header-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.section-header-bar h4 { font-size: 16px; font-weight: 600; margin: 0; color: #2A3547; }
.view-all-btn {
  background: none; border: none; font-size: 13px; color: #5D87FF;
  font-weight: 500; cursor: pointer; transition: gap 0.2s; display: flex; align-items: center; gap: 4px;
}
.view-all-btn:hover { gap: 8px; }
.products-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.product-card {
  background: #fff; border: 1px solid #ECF0F5; border-radius: 12px; overflow: hidden;
  transition: all 0.3s;
  animation: cardPop 0.4s ease-out forwards;
  animation-delay: var(--prod-delay, 0s); opacity: 0;
}
@keyframes cardPop {
  from { opacity: 0; transform: scale(0.9) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
.product-card:hover {
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  transform: translateY(-4px);
}
.product-img { height: 120px; display: flex; align-items: center; justify-content: center; transition: transform 0.3s; }
.product-card:hover .product-img { transform: scale(1.05); }
.product-emoji { font-size: 40px; }
.product-info { padding: 14px; }
.product-info h5 { font-size: 14px; font-weight: 600; margin: 0 0 8px 0; color: #2A3547; }
.product-pricing { display: flex; gap: 8px; align-items: baseline; margin-bottom: 6px; }
.product-price { font-size: 16px; font-weight: 700; color: #2A3547; }
.product-original { font-size: 12px; color: #98A4B3; text-decoration: line-through; }
.product-stars { display: flex; gap: 2px; margin-bottom: 10px; }
.add-cart-btn {
  width: 100%; background: #F0F5FA; border: none; padding: 8px;
  border-radius: 8px; font-size: 12px; font-weight: 600; color: #5D87FF;
  cursor: pointer; transition: all 0.2s; position: relative; overflow: hidden;
}
.add-cart-btn:hover { background: #5D87FF; color: #fff; }
.add-cart-btn:active { transform: scale(0.97); }
.btn-default, .btn-done { transition: all 0.3s; }
.btn-done { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) scale(0); opacity: 0; }
.product-card:has(.add-cart-btn:focus) .btn-default,
.product-card:has(.add-cart-btn:focus) .btn-done { transform: translate(-50%, -50%) scale(1); opacity: 1; }

/* ======================= FOOTER ======================= */
.spike-footer {
  display: flex; justify-content: space-between; padding: 16px 28px;
  background: #fff; border-top: 1px solid #E8EDF3; font-size: 13px; color: #98A4B3;
}
.spike-footer strong { color: #5D87FF; }

/* ======================= RESPONSIVE ======================= */
@media (max-width: 1200px) {
  .stats-row-2 { grid-template-columns: repeat(2, 1fr); }
  .products-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 992px) {
  .congrats-row { grid-template-columns: 1fr; }
  .stat-mini-cards { grid-template-columns: repeat(2, 1fr); }
  .charts-row { grid-template-columns: 1fr; }
  .bottom-row { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .spike-sidebar { width: 70px; }
  .spike-sidebar .logo-text, .spike-sidebar .nav-label,
  .spike-sidebar .sidebar-user, .spike-sidebar .nav-badge,
  .spike-sidebar .collapse-btn { display: none; }
  .stats-row-2 { grid-template-columns: 1fr; }
  .products-grid { grid-template-columns: 1fr; }
  .header-search { width: 140px; }
  .content-header { flex-direction: column; align-items: flex-start; gap: 8px; }
}
</style>
