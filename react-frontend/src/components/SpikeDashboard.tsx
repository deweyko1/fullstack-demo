import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'

const navItems = [
  { icon: '\u25CF', label: 'Dashboard', active: true, badge: null as string | null, badgeColor: '' },
  { icon: '\u25A0', label: 'Analytics', active: false, badge: 'Pro', badgeColor: '#FF6B6B' },
  { icon: '\u25C1', label: 'eCommerce', active: false, badge: null },
  { icon: '\u25E6', label: 'CRM', active: false, badge: null },
  { icon: '\u2630', label: 'Apps', active: false, badge: '3', badgeColor: '#5D87FF' },
  { icon: '\u2699', label: 'Settings', active: false, badge: null },
]

const miniStatsData = [
  { value: 64, label: 'New Orders', icon: '\u26A1', bg: 'linear-gradient(135deg, #5D87FF, #3D5AFE)' },
  { value: 4, label: 'On Hold', icon: '\u23F0', bg: 'linear-gradient(135deg, #FFAE1F, #FF8F00)' },
  { value: 12, label: 'Delivered', icon: '\u2713', bg: 'linear-gradient(135deg, #39B69A, #1B8368)' },
  { value: 6380, label: 'Customers', icon: '\uD83D\uDC65', bg: 'linear-gradient(135deg, #FF6B6B, #D32F2F)' },
]

const weeklyOrders = [
  { label: 'Mon', val: 32, pct: 100 },
  { label: 'Tue', val: 24, pct: 75 },
  { label: 'Wed', val: 16, pct: 50 },
  { label: 'Thu', val: 16, pct: 50 },
  { label: 'Fri', val: 8, pct: 25 },
  { label: 'Sat', val: 0, pct: 3 },
  { label: 'Sun', val: 0, pct: 3 },
]

const productSparklineData = [30, 45, 25, 60, 40, 55, 70, 50, 65, 35, 80, 45, 55, 60, 40]

const purchasersData = [
  'https://i.pravatar.cc/36?img=1',
  'https://i.pravatar.cc/36?img=2',
  'https://i.pravatar.cc/36?img=3',
  'https://i.pravatar.cc/36?img=4',
  'https://i.pravatar.cc/36?img=5',
]

const ordersData = [
  { product: 'iPhone 13 pro max - Pacific Blue - 128GB', payment: '$180 / $499 Partially paid', status: 'Confirmed', statusClass: 'confirmed' as const },
  { product: 'Apple MacBook Pro 13 inch - M1 - 8/256GB', payment: '$120 / $499 Full paid', status: 'Confirmed', statusClass: 'confirmed' as const },
  { product: 'PlayStation 5 DualSense Wireless Controller', payment: '$120 / $499 Cancelled', status: 'Cancelled', statusClass: 'cancelled' as const },
  { product: 'Amazon Basics Mesh, Mid-Back Swivel Office', payment: '$120 / $499 Partially paid', status: 'Confirmed', statusClass: 'confirmed' as const },
  { product: 'Sony X85J 75 Inch Sony 4K Ultra HD LED Smart', payment: '$120 / $499 Full paid', status: 'Confirmed', statusClass: 'confirmed' as const },
  { product: 'Samsung Galaxy Watch 4 Classic 42mm', payment: '$90 / $349 Partially paid', status: 'Pending', statusClass: 'pending' as const },
  { product: 'Bose QuietComfort 45 Wireless Headphones', payment: '$200 / $329 Full paid', status: 'Pending', statusClass: 'pending' as const },
]

const locationsData = [
  { name: 'LA', pct: 28, color: '#5D87FF' },
  { name: 'NY', pct: 21, color: '#49BEFF' },
  { name: 'KA', pct: 18, color: '#39B69A' },
  { name: 'AZ', pct: 12, color: '#FFAE1F' },
  { name: 'TX', pct: 8, color: '#FF6B6B' },
  { name: 'FL', pct: 5, color: '#A78BFA' },
]

const reviewsData = [
  { product: 'iPhone 13 pro max', customer: 'Arlene McCoy', email: 'macoy@arlene.com', rating: 5, text: 'This theme is great. Clean and easy to understand.', status: 'Confirmed', statusClass: 'confirmed' as const },
  { product: 'Apple MacBook Pro 13 inch', customer: 'Jerome Bell', email: 'belljerome@yahoo.com', rating: 4, text: 'It is a Mac, after all. Once you have gone Mac, no going back.', status: 'Pending', statusClass: 'pending' as const },
  { product: 'PlayStation 5 DualSense', customer: 'Jacob Jones', email: 'jones009@hotmail.com', rating: 5, text: 'The best experience we could hope for. Amazing service.', status: 'Pending', statusClass: 'pending' as const },
  { product: 'Amazon Basics Office Chair', customer: 'Annette Black', email: 'blackanne@yahoo.com', rating: 3, text: 'The controller is quite comfy for me.', status: 'Confirmed', statusClass: 'confirmed' as const },
  { product: 'Sony 4K Ultra HD LED Smart', customer: 'Albert Flores', email: 'albertflo9@gmail.com', rating: 4, text: 'This theme is great. Perfect for those who don\'t have time.', status: 'Pending', statusClass: 'pending' as const },
]

const topProductsData = [
  { name: 'Boat Headphone', price: 285, original: 375, rating: 4, emoji: '\uD83C\uDFA7', imgBg: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)' },
  { name: 'MacBook Air Pro', price: 900, original: 650, rating: 5, emoji: '\uD83D\uDCBB', imgBg: 'linear-gradient(135deg, #F3E5F5, #E1BEE7)' },
  { name: 'Red Velvet Dress', price: 200, original: 150, rating: 3, emoji: '\uD83D\uDC57', imgBg: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)' },
  { name: 'Cute Soft Teddybear', price: 345, original: 285, rating: 4, emoji: '\uD83E\uDDF8', imgBg: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)' },
]

// Hook for counting numbers
function useCounter(target: number, duration = 1200): number {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let raf: number
    const start = performance.now()
    function step(now: number) {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(step)
      else setVal(target)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return val
}

// Animated sparkline
function useAnimatedValues(targets: number[], delayPer = 30): number[] {
  const [vals, setVals] = useState<number[]>(targets.map(() => 0))
  useEffect(() => {
    const timers: NodeJS.Timeout[] = []
    targets.forEach((v, i) => {
      timers.push(setTimeout(() => {
        setVals(prev => { const n = [...prev]; n[i] = v; return n })
      }, i * delayPer))
    })
    return () => timers.forEach(clearTimeout)
  }, [targets.join(',')])
  return vals
}

export default function SpikeDashboard() {
  const [loading, setLoading] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedWeek, setSelectedWeek] = useState('This Week')
  const [ordersTab, setOrdersTab] = useState('all')
  const [showNotifPanel, setShowNotifPanel] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [animateBars, setAnimateBars] = useState(false)
  const [notifPulse, setNotifPulse] = useState(true)
  const [notifications, setNotifications] = useState([
    { text: 'New order received from John Doe ($385.90)', time: '2 min ago', read: false },
    { text: 'Payment of $64.95 was made to Michael', time: '15 min ago', read: false },
    { text: 'New sale recorded - iPhone 13 Pro', time: '1 hour ago', read: false },
  ])

  const animatedPayments = useCounter(12389)
  const animatedProducts = useCounter(432)
  const animatedDeal = useCounter(98500)
  const animatedPurchasers = useCounter(8)
  const animatedCustomers = useCounter(6380)
  const [dealProgress, setDealProgress] = useState(0)
  const [customerBar, setCustomerBar] = useState(0)
  const sparklineVals = useAnimatedValues(productSparklineData)
  const usaBarValues = useAnimatedValues(locationsData.map(l => l.pct), 80)
  const miniVals = miniStatsData.map(s => useCounter(s.value))

  useEffect(() => {
    const t1 = setTimeout(() => setLoading(false), 1200)
    const t2 = setTimeout(() => setShowWelcome(true), 1500)
    const t3 = setTimeout(() => setAnimateBars(true), 1300)
    const t4 = setTimeout(() => setDealProgress(86.5), 1300)
    const t5 = setTimeout(() => setCustomerBar(67), 1300)
    const t6 = setTimeout(() => setNotifPulse(false), 5000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5); clearTimeout(t6) }
  }, [])

  const filteredOrders = useMemo(() => {
    if (ordersTab === 'all') return ordersData
    return ordersData.filter(o => o.statusClass === ordersTab)
  }, [ordersTab])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen(); setIsFullscreen(true) }
    else { document.exitFullscreen(); setIsFullscreen(false) }
  }, [])

  const toggleNotifPanel = useCallback(() => {
    setShowNotifPanel(prev => !prev)
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }, [])

  const refreshDashboard = useCallback(() => {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      setAnimateBars(false)
      setTimeout(() => { setAnimateBars(true); setDealProgress(86.5); setCustomerBar(67) }, 50)
    }, 800)
  }, [])

  const fmtNum = (n: number) => n >= 1000 ? '$' + n.toLocaleString() : String(n)

  return (
    <div className="spike-layout-r">
      {/* Loading */}
      {loading && (
        <div className="loading-overlay-r">
          <div className="loader-spinner-r"></div>
          <span>Loading Dashboard...</span>
        </div>
      )}

      {/* Welcome Toast */}
      <div className={`welcome-toast-r ${showWelcome ? 'show' : ''}`}>
        <span className="toast-icon-r">🎉</span>
        <span>Welcome back, Jonathan! You have 38% more sales today.</span>
        <button className="toast-close-r" onClick={() => setShowWelcome(false)}>✕</button>
      </div>

      {/* Sidebar */}
      <aside className={`spike-sidebar-r ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header-r">
          <div className="logo-area-r">
            <span className="logo-icon-r">⚡</span>
            {!sidebarCollapsed && <span className="logo-text-r">SpikeAdmin</span>}
          </div>
          <button className="collapse-btn-r" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            <span className={sidebarCollapsed ? 'rotated' : ''}>◀</span>
          </button>
        </div>
        <nav className="sidebar-nav-r">
          {navItems.map(item => (
            <a key={item.label} href="#" className={`nav-item-r ${item.active ? 'active' : ''}`}>
              <span className="nav-icon-r" dangerouslySetInnerHTML={{ __html: item.icon }} />
              {!sidebarCollapsed && <span className="nav-label-r">{item.label}</span>}
              {item.badge && <span className="nav-badge-r" style={{ background: item.badgeColor || '#FF6B6B' }}>{item.badge}</span>}
            </a>
          ))}
        </nav>
        {!sidebarCollapsed && (
          <div className="sidebar-user-r">
            <div className="user-avatar-r">
              <img src="https://i.pravatar.cc/40?img=11" alt="user" />
              <span className="online-dot-r"></span>
            </div>
            <div className="user-info-r">
              <span className="user-name-r">Mike Nielsen</span>
              <span className="user-role-r">Admin</span>
            </div>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="spike-main-r">
        {/* Header */}
        <header className="spike-header-r">
          <div className="header-search-r">
            <span className="search-icon-r">🔍</span>
            <input type="text" placeholder="Search..." value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)} />
          </div>
          <div className="header-actions-r">
            <button className="action-btn-r" title="Notifications" onClick={toggleNotifPanel}>
              <span>🔔</span>
              <span className="action-badge-r">{notifications.length}</span>
              {notifPulse && <span className="pulse-ring-r"></span>}
            </button>
            <button className="action-btn-r" title="Messages"><span>✉️</span><span className="action-badge-r">7</span></button>
            <button className="action-btn-r" title="Fullscreen" onClick={toggleFullscreen}>
              <span className={isFullscreen ? 'spin-once' : ''}>⤢</span>
            </button>
            <div className="header-profile-r">
              <img src="https://i.pravatar.cc/32?img=11" alt="profile" />
              <span className="profile-name-r">Mike</span>
            </div>
          </div>
        </header>

        {/* Notif Panel */}
        <div className={`notif-panel-r ${showNotifPanel ? 'show' : ''}`}>
          <div className="notif-panel-header-r">
            <h4>Notifications</h4>
            <button onClick={() => setShowNotifPanel(false)}>✕</button>
          </div>
          <div className="notif-list-r">
            {notifications.map((n, i) => (
              <div key={i} className={`notif-item-r ${!n.read ? 'unread' : ''}`}>
                <span className="notif-dot-r"></span>
                <div className="notif-content-r">
                  <p>{n.text}</p>
                  <small>{n.time}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="spike-content-r">
          <div className="content-header-r animate-in-r">
            <div className="header-title-area-r">
              <h2>Dashboard</h2>
              <div className="breadcrumb-r">
                <span>Home</span><span className="sep-r">/</span><span className="current-r">Dashboard</span>
              </div>
            </div>
            <div className="header-actions-right-r">
              <button className="action-pill-r" onClick={refreshDashboard}>
                <span className={refreshing ? 'spinning' : ''}>🔄</span> Refresh
              </button>
              <button className="action-pill-r primary" onClick={() => setShowDatePicker(!showDatePicker)}>
                📅 {selectedWeek}
              </button>
            </div>
          </div>

          {/* Congrats */}
          <div className="congrats-row-r">
            <div className="congrats-card-r animate-slide-up-r" style={{ animationDelay: '0.05s' }}>
              <div className="congrats-text-r">
                <span className="congrats-subtitle-r">Welcome back,</span>
                <h3>Congratulations Jonathan!</h3>
                <p>You have done <strong>38%</strong> more sales today. Check your new badge in your profile.</p>
                <button className="congrats-btn-r">View Profile <span className="btn-arrow-r">→</span></button>
              </div>
              <div className="congrats-illustration-r">
                <svg viewBox="0 0 200 160" fill="none">
                  <rect x="40" y="80" width="120" height="60" rx="8" fill="rgba(255,255,255,0.15)"/>
                  <rect x="60" y="90" width="80" height="40" rx="4" fill="rgba(255,255,255,0.1)"/>
                  <circle cx="100" cy="70" r="25" fill="rgba(255,255,255,0.2)"/>
                  <circle cx="100" cy="65" r="10" fill="rgba(255,255,255,0.3)"/>
                  <rect x="85" y="75" width="30" height="15" rx="4" fill="rgba(255,255,255,0.25)"/>
                  <rect x="140" y="100" width="20" height="30" rx="4" fill="rgba(255,255,255,0.15)"/>
                  <rect x="40" y="110" width="20" height="20" rx="4" fill="rgba(255,255,255,0.15)"/>
                  <line x1="95" y1="55" x2="95" y2="45" stroke="rgba(255,255,255,0.4)" strokeWidth="2"/>
                  <line x1="105" y1="55" x2="105" y2="45" stroke="rgba(255,255,255,0.4)" strokeWidth="2"/>
                  <circle cx="160" cy="40" r="3" fill="rgba(255,255,255,0.3)"><animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite"/></circle>
                  <circle cx="30" cy="50" r="2" fill="rgba(255,255,255,0.2)"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="3s" repeatCount="indefinite"/></circle>
                </svg>
              </div>
            </div>
            <div className="stat-mini-cards-r">
              {miniStatsData.map((s, i) => (
                <div key={s.label} className="stat-mini-r animate-slide-up-r"
                  style={{ animationDelay: `${0.1 + i * 0.05}s`, background: s.bg }}>
                  <div className="mini-icon-r" style={{ background: 'rgba(255,255,255,0.2)' }}>
                    <span className="bounce-icon-r" dangerouslySetInnerHTML={{ __html: s.icon }} />
                  </div>
                  <div className="mini-info-r">
                    <span className="mini-value-r">{fmtNum(miniVals[i])}</span>
                    <span className="mini-label-r">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Charts */}
          <div className="charts-row-r">
            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.2s' }}>
              <div className="card-header-r">
                <div><h4>Total Orders</h4><span className="card-subtitle-r">Weekly order updates</span></div>
                <select className="card-select-r" value={selectedWeek} onChange={e => { setSelectedWeek(e.target.value); setAnimateBars(false); setTimeout(() => setAnimateBars(true), 50) }}>
                  <option>This Week</option><option>Last Week</option><option>This Month</option>
                </select>
              </div>
              <div className="bar-chart-r">
                {weeklyOrders.map((b, i) => (
                  <div key={i} className="bar-item-r">
                    <div className="bar-r" style={{
                      height: animateBars ? b.pct + '%' : '0%',
                      animationDelay: i * 0.08 + 's',
                      transition: 'height 0.5s ease-out ' + (i * 0.08) + 's'
                    }}>
                      <span className="bar-val-r">{b.val}</span>
                    </div>
                    <span className="bar-label-r">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.25s' }}>
              <div className="card-header-r"><div><h4>Payments</h4><span className="card-subtitle-r">Last 7 days</span></div></div>
              <div className="donut-container-r">
                <div className="donut-chart-r">
                  <svg viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="12" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#5D87FF" strokeWidth="12"
                      strokeDasharray="251.2 251.2"
                      strokeDashoffset={251.2 - (251.2 * 0.52)}
                      transform="rotate(-90, 50, 50)"
                      style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }} />
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#49BEFF" strokeWidth="12"
                      strokeDasharray="125.6 251.2"
                      strokeDashoffset={-12.56}
                      transform="rotate(-90, 50, 50)"
                      style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }} />
                  </svg>
                  <div className="donut-center-r">
                    <span className="donut-total-r">{fmtNum(animatedPayments)}</span>
                    <span className="donut-change-r"><span className="change-arrow-r">↓</span> 3.8%</span>
                  </div>
                </div>
                <div className="donut-legend-r">
                  <div className="legend-item-r"><span className="legend-dot-r" style={{ background: '#5D87FF' }}></span><span>PayPal</span><span className="legend-pct-r">52%</span></div>
                  <div className="legend-item-r"><span className="legend-dot-r" style={{ background: '#49BEFF' }}></span><span>Credit Card</span><span className="legend-pct-r">48%</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Row 2 */}
          <div className="stats-row-2-r">
            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.3s' }}>
              <div className="card-header-r"><h4>Products</h4><span className="trend-badge-r up-r">▲ +26.5%</span></div>
              <div className="stat-big-r"><span className="stat-big-value-r">{fmtNum(animatedProducts)}</span></div>
              <span className="stat-big-sub-r">$18k Profit more than last month</span>
              <div className="mini-sparkline-r">
                {sparklineVals.map((v, i) => (
                  <div key={i} className="spark-bar-r"
                    style={{
                      height: v + '%',
                      transition: 'height 0.3s ease-out ' + (i * 0.03) + 's'
                    }} />
                ))}
              </div>
            </div>

            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.35s' }}>
              <div className="card-header-r"><h4>Latest Deal</h4><span className="trend-badge-r up-r">▲ +18%</span></div>
              <div className="deal-progress-r">
                <div className="deal-amounts-r">
                  <span className="deal-current-r">{fmtNum(animatedDeal)}</span>
                  <span className="deal-target-r">$1,22,900</span>
                </div>
                <div className="progress-track-r">
                  <div className="progress-fill-r" style={{
                    width: dealProgress + '%',
                    transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)'
                  }} />
                </div>
                <span className="deal-sub-r">Coupons used: <strong>18/22</strong></span>
              </div>
            </div>

            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.4s' }}>
              <div className="card-header-r"><h4>Recent Purchasers</h4></div>
              <div className="purchaser-avatars-r">
                <div className="avatar-stack-r">
                  {purchasersData.map((p, i) => (
                    <img key={i} src={p} alt="purchaser" className="purchaser-avatar-r"
                      style={{
                        zIndex: purchasersData.length - i,
                        animation: `avatarPopR 0.4s ease-out ${i * 0.1}s forwards`,
                        opacity: 0
                      }} />
                  ))}
                </div>
                <span className="avatar-more-r"
                  style={{ animation: 'avatarPopR 0.4s ease-out 0.5s forwards', opacity: 0 }}>+8</span>
              </div>
              <div className="purchaser-stats-r">
                <span className="purchaser-label-r">New today</span>
                <span className="purchaser-count-r">{fmtNum(animatedPurchasers)}</span>
              </div>
            </div>

            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.45s' }}>
              <div className="card-header-r"><h4>Customers</h4><span className="trend-badge-r up-r">▲ +26.5%</span></div>
              <div className="stat-big-r"><span className="stat-big-value-r">{fmtNum(animatedCustomers)}</span></div>
              <span className="stat-big-sub-r">April 07 - April 14</span>
              <div className="customers-bar-r">
                <div className="cust-row-r"><span className="cust-label-r">6,380</span><div className="cust-bar-track-r"><div className="cust-bar-fill-r" style={{ width: '100%' }} /></div></div>
                <div className="cust-row-r"><span className="cust-label-r">4,298</span><div className="cust-bar-track-r"><div className="cust-bar-fill-r" style={{ width: customerBar + '%', transition: 'width 1s cubic-bezier(0.4,0,0.2,1)' }} /></div></div>
                <span className="cust-label-foot-r">Last Week</span>
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="table-section-r animate-slide-up-r" style={{ animationDelay: '0.5s' }}>
            <div className="chart-card-r">
              <div className="card-header-r">
                <h4>Product Orders</h4>
                <div className="table-tabs-r">
                  {['all', 'confirmed', 'pending', 'cancelled'].map(tab => (
                    <button key={tab} className={ordersTab === tab ? 'active' : ''} onClick={() => setOrdersTab(tab)}>
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="data-table-wrapper-r">
                <table className="data-table-r">
                  <thead><tr><th>Products</th><th>Payment</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredOrders.map((row, i) => (
                      <tr key={i} className="table-row-anim-r"
                        style={{ animationDelay: i * 0.05 + 's' }}>
                        <td className="td-product-r">{row.product}</td>
                        <td className="td-payment-r">{row.payment}</td>
                        <td><span className={`status-badge-r ${row.statusClass}`}>{row.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="table-footer-r">
                <span>1-6 of 32</span>
                <div className="pagination-controls-r">
                  <button className="page-btn-r">◀</button>
                  <button className="page-btn-r active">1</button>
                  <button className="page-btn-r">2</button>
                  <button className="page-btn-r">3</button>
                  <button className="page-btn-r">▶</button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="bottom-row-r">
            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.55s' }}>
              <div className="card-header-r"><h4>Visit From USA</h4></div>
              <div className="usa-stats-r">
                {locationsData.map((loc, i) => (
                  <div key={loc.name} className="usa-item-r">
                    <span className="usa-name-r">{loc.name}</span>
                    <div className="usa-bar-track-r">
                      <div className="usa-bar-fill-r"
                        style={{
                          width: usaBarValues[i] + '%',
                          background: loc.color,
                          transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1) ' + (i * 0.08) + 's'
                        }} />
                    </div>
                    <span className="usa-pct-r">{loc.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="chart-card-r animate-slide-up-r" style={{ animationDelay: '0.6s' }}>
              <div className="card-header-r"><h4>Latest Reviews</h4><span className="card-subtitle-r">Reviewed across all channels</span></div>
              <div className="data-table-wrapper-r">
                <table className="data-table-r">
                  <thead><tr><th>Products</th><th>Customer</th><th>Review</th><th>Status</th></tr></thead>
                  <tbody>
                    {reviewsData.map((r, i) => (
                      <tr key={i} className="table-row-anim-r" style={{ animationDelay: i * 0.05 + 's' }}>
                        <td className="td-product-r">{r.product}</td>
                        <td className="td-customer-r"><strong>{r.customer}</strong><br /><small>{r.email}</small></td>
                        <td className="td-review-r">
                          <div className="stars-r">
                            {[1,2,3,4,5].map(s => (
                              <span key={s} className={`star-r ${s <= r.rating ? 'filled' : ''}`}
                                style={{ animationDelay: s * 0.1 + 's' }}>★</span>
                            ))}
                          </div>
                          <p className="review-text-r">{r.text}</p>
                        </td>
                        <td><span className={`status-badge-r ${r.statusClass}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="table-footer-r">
                  <span>1-6 of 32</span>
                  <div className="pagination-controls-r">
                    <button className="page-btn-r">◀</button>
                    <button className="page-btn-r active">1</button>
                    <button className="page-btn-r">2</button>
                    <button className="page-btn-r">3</button>
                    <button className="page-btn-r">▶</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products */}
          <div className="products-section-r animate-slide-up-r" style={{ animationDelay: '0.65s' }}>
            <div className="section-header-bar-r">
              <h4>Top Selling Products</h4>
              <button className="view-all-btn-r">View All →</button>
            </div>
            <div className="products-grid-r">
              {topProductsData.map((p, i) => (
                <div key={p.name} className="product-card-r"
                  style={{
                    animationDelay: i * 0.1 + 's',
                    animation: 'cardPopR 0.4s ease-out ' + (i * 0.1) + 's forwards',
                    opacity: 0
                  }}>
                  <div className="product-img-r" style={{ background: p.imgBg }}>
                    <span className="product-emoji-r">{p.emoji}</span>
                  </div>
                  <div className="product-info-r">
                    <h5>{p.name}</h5>
                    <div className="product-pricing-r">
                      <span className="product-price-r">${p.price}</span>
                      <span className="product-original-r">${p.original}</span>
                    </div>
                    <div className="product-stars-r">
                      {[1,2,3,4,5].map(s => (
                        <span key={s} className={`star-r ${s <= p.rating ? 'filled' : ''}`}>★</span>
                      ))}
                    </div>
                    <button className="add-cart-btn-r">Add to Cart</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="spike-footer-r">
          <span>Design inspired by <strong>SpikeAdmin</strong></span>
          <span>© 2026 Fullstack Demo</span>
        </footer>
      </div>

      <style>{`
        .spike-layout-r { display: flex; min-height: 100vh; background: #F0F5FA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #2A3547; }
        .loading-overlay-r { position: fixed; inset: 0; background: rgba(240,245,250,0.95); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; z-index: 9999; font-size: 14px; color: #5D87FF; font-weight: 500; }
        .loader-spinner-r { width: 40px; height: 40px; border: 3px solid #E8EDF3; border-top-color: #5D87FF; border-radius: 50%; animation: spinR 0.8s linear infinite; }
        @keyframes spinR { to { transform: rotate(360deg); } }

        .welcome-toast-r { position: fixed; top: 20px; left: 50%; transform: translateX(-50%) translateY(-100px); background: #2A3547; color: #fff; padding: 14px 24px; border-radius: 12px; display: flex; align-items: center; gap: 12px; z-index: 999; box-shadow: 0 8px 32px rgba(0,0,0,0.15); font-size: 14px; transition: all 0.5s ease; opacity: 0; }
        .welcome-toast-r.show { transform: translateX(-50%) translateY(0); opacity: 1; }
        .toast-close-r { background: rgba(255,255,255,0.1); border: none; color: #fff; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-size: 12px; }

        .spike-sidebar-r { width: 260px; background: #fff; border-right: 1px solid #E8EDF3; display: flex; flex-direction: column; transition: width 0.3s cubic-bezier(0.4,0,0.2,1); position: sticky; top: 0; height: 100vh; overflow-y: auto; z-index: 100; }
        .spike-sidebar-r.collapsed { width: 70px; }
        .sidebar-header-r { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px; border-bottom: 1px solid #E8EDF3; }
        .logo-area-r { display: flex; align-items: center; gap: 10px; }
        .logo-icon-r { font-size: 24px; color: #5D87FF; }
        .logo-text-r { font-size: 20px; font-weight: 700; color: #2A3547; white-space: nowrap; }
        .collapse-btn-r { background: none; border: none; font-size: 12px; color: #98A4B3; cursor: pointer; padding: 4px 6px; border-radius: 4px; }
        .collapse-btn-r:hover { background: #F0F5FA; color: #5D87FF; }
        .collapsed .rotated { display: inline-block; transform: rotate(180deg); }
        .sidebar-nav-r { flex: 1; padding: 12px 0; }
        .nav-item-r { display: flex; align-items: center; gap: 12px; padding: 10px 18px; color: #5A6A85; text-decoration: none; font-size: 14px; font-weight: 500; border-radius: 0 30px 30px 0; margin: 2px 12px 2px 0; transition: all 0.2s; position: relative; overflow: hidden; }
        .nav-item-r::after { content: ''; position: absolute; left: 0; top: 0; width: 3px; height: 100%; background: #5D87FF; transform: scaleY(0); transition: transform 0.2s; }
        .nav-item-r.active::after { transform: scaleY(1); }
        .nav-item-r:hover { background: #F0F5FA; color: #5D87FF; }
        .nav-item-r.active { background: linear-gradient(90deg, #E8F0FE, transparent); color: #5D87FF; font-weight: 600; }
        .nav-icon-r { font-size: 16px; width: 22px; text-align: center; flex-shrink: 0; }
        .nav-label-r { flex: 1; white-space: nowrap; }
        .nav-badge-r { padding: 2px 8px; border-radius: 12px; color: #fff; font-size: 11px; font-weight: 600; }
        .sidebar-user-r { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-top: 1px solid #E8EDF3; }
        .user-avatar-r { position: relative; }
        .user-avatar-r img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
        .online-dot-r { position: absolute; bottom: 0; right: 0; width: 10px; height: 10px; background: #39B69A; border: 2px solid #fff; border-radius: 50%; }
        .user-info-r { display: flex; flex-direction: column; }
        .user-name-r { font-size: 14px; font-weight: 600; color: #2A3547; }
        .user-role-r { font-size: 12px; color: #98A4B3; }

        .spike-main-r { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .spike-header-r { display: flex; align-items: center; justify-content: space-between; padding: 12px 28px; background: #fff; border-bottom: 1px solid #E8EDF3; position: sticky; top: 0; z-index: 50; }
        .header-search-r { display: flex; align-items: center; gap: 10px; background: #F5F7FA; padding: 8px 16px; border-radius: 8px; width: 280px; transition: all 0.3s; }
        .header-search-r:focus-within { background: #fff; box-shadow: 0 0 0 2px #5D87FF; }
        .header-search-r input { border: none; background: none; outline: none; font-size: 14px; color: #2A3547; width: 100%; }
        .header-actions-r { display: flex; align-items: center; gap: 8px; }
        .action-btn-r { position: relative; background: none; border: none; font-size: 18px; cursor: pointer; padding: 8px; border-radius: 8px; color: #5A6A85; transition: all 0.2s; }
        .action-btn-r:hover { background: #F5F7FA; transform: scale(1.05); }
        .action-badge-r { position: absolute; top: 2px; right: 2px; background: #FF6B6B; color: #fff; font-size: 10px; font-weight: 700; padding: 1px 5px; border-radius: 10px; min-width: 16px; text-align: center; }
        .pulse-ring-r { position: absolute; inset: -4px; border-radius: 50%; border: 2px solid #FF6B6B; animation: pulseRingR 2s ease-out infinite; }
        @keyframes pulseRingR { 0% { transform: scale(0.8); opacity: 0.5; } 100% { transform: scale(1.3); opacity: 0; } }
        .spin-once { animation: spinOnceR 0.5s ease-out; display: inline-block; }
        @keyframes spinOnceR { to { transform: rotate(180deg); } }
        .header-profile-r { display: flex; align-items: center; gap: 8px; padding: 4px 8px 4px 4px; border-radius: 8px; cursor: pointer; }
        .header-profile-r:hover { background: #F5F7FA; }
        .header-profile-r img { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
        .profile-name-r { font-size: 14px; font-weight: 500; color: #2A3547; }

        .notif-panel-r { position: fixed; top: 64px; right: 20px; width: 340px; background: #fff; border-radius: 14px; box-shadow: 0 8px 40px rgba(0,0,0,0.12); z-index: 200; border: 1px solid #E8EDF3; overflow: hidden; transform: translateX(100px); opacity: 0; transition: all 0.3s ease; pointer-events: none; }
        .notif-panel-r.show { transform: translateX(0); opacity: 1; pointer-events: all; }
        .notif-panel-header-r { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid #E8EDF3; }
        .notif-panel-header-r h4 { margin: 0; font-size: 16px; }
        .notif-panel-header-r button { background: none; border: none; font-size: 16px; cursor: pointer; color: #98A4B3; }
        .notif-list-r { max-height: 320px; overflow-y: auto; }
        .notif-item-r { display: flex; gap: 12px; padding: 14px 20px; border-bottom: 1px solid #F0F4F9; }
        .notif-item-r:hover { background: #F8FAFC; }
        .notif-item-r.unread { background: #F0F5FA; }
        .notif-dot-r { width: 8px; height: 8px; border-radius: 50%; background: #5D87FF; margin-top: 6px; flex-shrink: 0; }
        .notif-content-r p { margin: 0; font-size: 13px; color: #2A3547; }
        .notif-content-r small { font-size: 11px; color: #98A4B3; }

        .spike-content-r { padding: 24px 28px; flex: 1; }
        .animate-in-r { animation: fadeInUpR 0.6s ease-out; }
        .animate-slide-up-r { opacity: 0; animation: fadeInUpR 0.6s ease-out forwards; }
        @keyframes fadeInUpR { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .content-header-r { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .content-header-r h2 { font-size: 22px; font-weight: 700; color: #2A3547; margin: 0; }
        .header-title-area-r { display: flex; flex-direction: column; gap: 4px; }
        .breadcrumb-r { font-size: 13px; color: #98A4B3; }
        .sep-r { margin: 0 6px; }
        .current-r { color: #5D87FF; font-weight: 500; }
        .header-actions-right-r { display: flex; gap: 8px; }
        .action-pill-r { background: #fff; border: 1px solid #E8EDF3; padding: 8px 16px; border-radius: 8px; font-size: 13px; color: #5A6A85; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
        .action-pill-r:hover { border-color: #5D87FF; color: #5D87FF; }
        .action-pill-r.primary { background: #5D87FF; color: #fff; border-color: #5D87FF; }
        .spinning { animation: spinR 0.6s linear infinite; display: inline-block; }

        .congrats-row-r { display: grid; grid-template-columns: 1.3fr 1fr; gap: 20px; margin-bottom: 20px; }
        .congrats-card-r { background: linear-gradient(135deg, #5D87FF, #3D5AFE); border-radius: 14px; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; color: #fff; overflow: hidden; position: relative; }
        .congrats-text-r { max-width: 60%; position: relative; z-index: 1; }
        .congrats-subtitle-r { font-size: 13px; opacity: 0.85; margin-bottom: 4px; display: block; }
        .congrats-text-r h3 { font-size: 22px; font-weight: 700; margin: 0 0 8px 0; }
        .congrats-text-r p { font-size: 13px; opacity: 0.9; line-height: 1.5; margin: 0 0 18px 0; }
        .congrats-btn-r { background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.3); color: #fff; padding: 8px 20px; border-radius: 8px; font-size: 13px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: all 0.2s; }
        .congrats-btn-r:hover { background: rgba(255,255,255,0.3); gap: 12px; }
        .congrats-illustration-r svg { width: 160px; height: 130px; }

        .stat-mini-cards-r { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .stat-mini-r { display: flex; align-items: center; gap: 14px; padding: 18px 16px; border-radius: 12px; color: #fff; cursor: pointer; transition: all 0.3s; }
        .stat-mini-r:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
        .mini-icon-r { width: 42px; height: 42px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
        .bounce-icon-r { animation: bounceInR 0.5s ease-out; display: inline-block; }
        @keyframes bounceInR { 0% { transform: scale(0); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
        .mini-info-r { display: flex; flex-direction: column; }
        .mini-value-r { font-size: 20px; font-weight: 700; }
        .mini-label-r { font-size: 12px; opacity: 0.85; }

        .charts-row-r { display: grid; grid-template-columns: 1.6fr 1fr; gap: 20px; margin-bottom: 20px; }
        .chart-card-r { background: #fff; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.04); border: 1px solid #ECF0F5; transition: box-shadow 0.3s, transform 0.3s; }
        .chart-card-r:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.06); transform: translateY(-1px); }
        .card-header-r { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; }
        .card-header-r h4 { font-size: 16px; font-weight: 600; margin: 0; color: #2A3547; }
        .card-subtitle-r { font-size: 12px; color: #98A4B3; margin-top: 2px; display: block; }
        .card-select-r { background: #F5F7FA; border: 1px solid #E8EDF3; border-radius: 6px; padding: 6px 10px; font-size: 12px; color: #5A6A85; cursor: pointer; }
        .bar-chart-r { display: flex; align-items: flex-end; justify-content: space-between; height: 200px; padding-top: 10px; gap: 6px; }
        .bar-item-r { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
        .bar-r { width: 100%; max-width: 40px; background: linear-gradient(180deg, #5D87FF, #3D5AFE); border-radius: 6px 6px 2px 2px; min-height: 4px; display: flex; align-items: flex-start; justify-content: center; }
        .bar-r:hover { filter: brightness(1.1); }
        .bar-val-r { font-size: 10px; color: #fff; font-weight: 600; margin-top: 4px; }
        .bar-label-r { font-size: 11px; color: #98A4B3; margin-top: 6px; }

        .donut-container-r { display: flex; align-items: center; gap: 20px; padding: 10px 0; }
        .donut-chart-r { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
        .donut-chart-r svg { width: 100%; height: 100%; }
        .donut-center-r { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; animation: scaleInR 0.6s ease-out 0.5s both; }
        @keyframes scaleInR { from { transform: scale(0); } to { transform: scale(1); } }
        .donut-total-r { font-size: 16px; font-weight: 700; color: #2A3547; }
        .donut-change-r { font-size: 12px; color: #FF6B6B; font-weight: 500; display: flex; align-items: center; gap: 2px; }
        .change-arrow-r { animation: arrowBounceR 1s ease-in-out infinite; display: inline-block; }
        @keyframes arrowBounceR { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(2px); } }
        .donut-legend-r { display: flex; flex-direction: column; gap: 10px; }
        .legend-item-r { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5A6A85; }
        .legend-dot-r { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .legend-pct-r { margin-left: auto; font-weight: 600; color: #2A3547; }

        .stats-row-2-r { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 20px; }
        .stat-big-r { display: flex; align-items: baseline; gap: 8px; margin: 8px 0 4px; }
        .stat-big-value-r { font-size: 28px; font-weight: 700; color: #2A3547; }
        .trend-badge-r { font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 20px; }
        .trend-badge-r.up-r { color: #39B69A; background: rgba(57,182,154,0.1); }
        .stat-big-sub-r { font-size: 12px; color: #98A4B3; display: block; margin-bottom: 10px; }
        .mini-sparkline-r { display: flex; align-items: flex-end; gap: 2px; height: 40px; }
        .spark-bar-r { flex: 1; background: linear-gradient(180deg, #5D87FF, #3D5AFE); border-radius: 2px; min-height: 2px; }
        .deal-progress-r { padding: 10px 0; }
        .deal-amounts-r { display: flex; justify-content: space-between; margin-bottom: 10px; }
        .deal-current-r { font-size: 22px; font-weight: 700; color: #2A3547; }
        .deal-target-r { font-size: 14px; color: #98A4B3; text-decoration: line-through; }
        .progress-track-r { height: 8px; background: #ECF0F5; border-radius: 10px; overflow: hidden; margin-bottom: 8px; }
        .progress-fill-r { height: 100%; background: linear-gradient(90deg, #5D87FF, #49BEFF); border-radius: 10px; }
        .deal-sub-r { font-size: 12px; color: #98A4B3; }
        .purchaser-avatars-r { display: flex; align-items: center; gap: 4px; padding: 14px 0; }
        .avatar-stack-r { display: flex; }
        .purchaser-avatar-r { width: 36px; height: 36px; border-radius: 50%; border: 2px solid #fff; margin-left: -8px; object-fit: cover; }
        .purchaser-avatar-r:first-child { margin-left: 0; }
        .avatar-more-r { background: #5D87FF; color: #fff; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; margin-left: -8px; border: 2px solid #fff; }
        @keyframes avatarPopR { from { opacity: 0; transform: scale(0) translateX(-20px); } to { opacity: 1; transform: scale(1) translateX(0); } }
        .purchaser-stats-r { display: flex; align-items: center; justify-content: space-between; }
        .purchaser-label-r { font-size: 11px; color: #98A4B3; }
        .purchaser-count-r { font-size: 18px; font-weight: 700; color: #2A3547; }
        .customers-bar-r { margin-top: 12px; }
        .cust-row-r { margin-bottom: 8px; }
        .cust-label-r { font-size: 13px; font-weight: 600; color: #2A3547; display: block; margin-bottom: 4px; }
        .cust-label-foot-r { font-size: 12px; color: #98A4B3; margin-top: 2px; display: block; }
        .cust-bar-track-r { height: 8px; background: #ECF0F5; border-radius: 10px; overflow: hidden; }
        .cust-bar-fill-r { height: 100%; background: linear-gradient(90deg, #5D87FF, #49BEFF); border-radius: 10px; }

        .table-section-r { margin-bottom: 20px; }
        .table-tabs-r { display: flex; gap: 4px; }
        .table-tabs-r button { background: none; border: none; padding: 6px 14px; font-size: 12px; color: #5A6A85; border-radius: 20px; cursor: pointer; font-weight: 500; }
        .table-tabs-r button:hover { background: #F0F5FA; }
        .table-tabs-r button.active { background: #5D87FF; color: #fff; }
        .data-table-wrapper-r { overflow-x: auto; }
        .data-table-r { width: 100%; border-collapse: collapse; font-size: 13px; }
        .data-table-r th { text-align: left; padding: 12px 14px; font-weight: 600; color: #98A4B3; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #ECF0F5; }
        .data-table-r td { padding: 14px; border-bottom: 1px solid #F0F4F9; color: #5A6A85; }
        .data-table-r tbody tr:hover { background: #F8FAFC; }
        .table-row-anim-r { animation: rowFadeInR 0.4s ease-out forwards; opacity: 0; }
        @keyframes rowFadeInR { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .td-product-r { font-weight: 500; color: #2A3547; max-width: 240px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .td-payment-r { font-size: 12px; }
        .status-badge-r { padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; display: inline-block; }
        .status-badge-r.confirmed { background: rgba(57,182,154,0.1); color: #39B69A; }
        .status-badge-r.pending { background: rgba(255,174,31,0.1); color: #FFAE1F; }
        .status-badge-r.cancelled { background: rgba(255,107,107,0.1); color: #FF6B6B; }
        .table-footer-r { display: flex; justify-content: space-between; align-items: center; padding: 14px 0 4px; font-size: 12px; color: #98A4B3; }
        .pagination-controls-r { display: flex; gap: 4px; }
        .page-btn-r { background: none; border: 1px solid #E8EDF3; padding: 4px 10px; border-radius: 6px; font-size: 12px; color: #5A6A85; cursor: pointer; }
        .page-btn-r:hover { border-color: #5D87FF; color: #5D87FF; }
        .page-btn-r.active { background: #5D87FF; color: #fff; border-color: #5D87FF; }

        .bottom-row-r { display: grid; grid-template-columns: 1fr 1.7fr; gap: 20px; margin-bottom: 20px; }
        .usa-stats-r { display: flex; flex-direction: column; gap: 14px; padding: 6px 0; }
        .usa-item-r { display: flex; align-items: center; gap: 12px; }
        .usa-name-r { width: 30px; font-size: 13px; font-weight: 600; color: #2A3547; }
        .usa-bar-track-r { flex: 1; height: 8px; background: #ECF0F5; border-radius: 10px; overflow: hidden; }
        .usa-bar-fill-r { height: 100%; border-radius: 10px; }
        .usa-pct-r { width: 36px; text-align: right; font-size: 13px; font-weight: 600; color: #2A3547; }

        .td-customer-r { font-size: 12px; }
        .td-customer-r small { color: #98A4B3; }
        .stars-r { display: flex; gap: 2px; margin-bottom: 4px; }
        .star-r { font-size: 14px; color: #E0E4EA; }
        .star-r.filled { color: #FFAE1F; animation: starPopR 0.3s ease-out forwards; }
        @keyframes starPopR { from { transform: scale(0); } 50% { transform: scale(1.3); } to { transform: scale(1); } }
        .review-text-r { font-size: 12px; color: #98A4B3; margin: 0; line-height: 1.4; max-width: 220px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .products-section-r { background: #fff; border-radius: 14px; padding: 22px 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.04); border: 1px solid #ECF0F5; margin-bottom: 20px; }
        .section-header-bar-r { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .section-header-bar-r h4 { font-size: 16px; font-weight: 600; margin: 0; color: #2A3547; }
        .view-all-btn-r { background: none; border: none; font-size: 13px; color: #5D87FF; font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 4px; }
        .products-grid-r { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .product-card-r { background: #fff; border: 1px solid #ECF0F5; border-radius: 12px; overflow: hidden; transition: all 0.3s; }
        .product-card-r:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.1); transform: translateY(-4px); }
        @keyframes cardPopR { from { opacity: 0; transform: scale(0.9) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        .product-img-r { height: 120px; display: flex; align-items: center; justify-content: center; transition: transform 0.3s; }
        .product-card-r:hover .product-img-r { transform: scale(1.05); }
        .product-emoji-r { font-size: 40px; }
        .product-info-r { padding: 14px; }
        .product-info-r h5 { font-size: 14px; font-weight: 600; margin: 0 0 8px 0; color: #2A3547; }
        .product-pricing-r { display: flex; gap: 8px; align-items: baseline; margin-bottom: 6px; }
        .product-price-r { font-size: 16px; font-weight: 700; color: #2A3547; }
        .product-original-r { font-size: 12px; color: #98A4B3; text-decoration: line-through; }
        .product-stars-r { display: flex; gap: 2px; margin-bottom: 10px; }
        .add-cart-btn-r { width: 100%; background: #F0F5FA; border: none; padding: 8px; border-radius: 8px; font-size: 12px; font-weight: 600; color: #5D87FF; cursor: pointer; transition: all 0.2s; }
        .add-cart-btn-r:hover { background: #5D87FF; color: #fff; }

        .spike-footer-r { display: flex; justify-content: space-between; padding: 16px 28px; background: #fff; border-top: 1px solid #E8EDF3; font-size: 13px; color: #98A4B3; }
        .spike-footer-r strong { color: #5D87FF; }

        @media (max-width: 1200px) { .stats-row-2-r { grid-template-columns: repeat(2,1fr); } .products-grid-r { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 992px) { .congrats-row-r { grid-template-columns: 1fr; } .stat-mini-cards-r { grid-template-columns: repeat(2,1fr); } .charts-row-r { grid-template-columns: 1fr; } .bottom-row-r { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .spike-sidebar-r { width: 70px; } .stats-row-2-r { grid-template-columns: 1fr; } .products-grid-r { grid-template-columns: 1fr; } .header-search-r { width: 140px; } .content-header-r { flex-direction: column; align-items: flex-start; gap: 8px; } }
      `}</style>
    </div>
  )
}
