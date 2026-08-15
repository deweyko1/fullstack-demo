export type StockSummary = {
  symbol: string
  name: string
  sector: string
  price: number
  changePct: number
}

export type StockDetail = StockSummary & {
  marketCap: number
  peRatio: number
  eps: number
  dividendYield: number
  week52High: number
  week52Low: number
  avgVolume: number
  description: string
}

export type HistoryPoint = {
  date: string
  close: number
  volume: number
}

export type AnalysisSignal = {
  label: string
  value: string | number
  bias: 'positive' | 'negative' | 'neutral'
}

export type StockAnalysis = {
  symbol: string
  trend: string
  momentum: string
  summary: string
  signals: AnalysisSignal[]
  metrics: {
    lastClose: number
    dayChangePct: number
    weekChangePct: number
    monthChangePct: number
    sma20: number
    sma50: number
    volatilityPct: number
  }
}

type SeedStock = {
  symbol: string
  name: string
  sector: string
  startPrice: number
  dailyVol: number
  marketCap: number
  peRatio: number
  eps: number
  dividendYield: number
  description: string
}

const SEED: SeedStock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', startPrice: 178.4, dailyVol: 1.4, marketCap: 2.8e12, peRatio: 29.4, eps: 6.42, dividendYield: 0.5, description: 'Consumer electronics, services, and platform software leader.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology', startPrice: 415.2, dailyVol: 1.2, marketCap: 3.1e12, peRatio: 35.1, eps: 11.8, dividendYield: 0.7, description: 'Cloud, productivity, and enterprise software franchise.' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Communication Services', startPrice: 141.6, dailyVol: 1.5, marketCap: 1.8e12, peRatio: 24.8, eps: 5.8, dividendYield: 0.0, description: 'Search, advertising, cloud, and AI infrastructure.' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary', startPrice: 178.9, dailyVol: 1.8, marketCap: 1.9e12, peRatio: 52.3, eps: 3.4, dividendYield: 0.0, description: 'E-commerce, logistics, and AWS cloud platform.' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', startPrice: 875.3, dailyVol: 2.8, marketCap: 2.2e12, peRatio: 68.2, eps: 12.9, dividendYield: 0.03, description: 'Accelerated computing and AI GPU leader.' },
  { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Communication Services', startPrice: 505.7, dailyVol: 1.9, marketCap: 1.3e12, peRatio: 27.6, eps: 18.4, dividendYield: 0.4, description: 'Social platforms and Reality Labs investment cycle.' },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Discretionary', startPrice: 248.1, dailyVol: 3.2, marketCap: 7.9e11, peRatio: 62.4, eps: 3.9, dividendYield: 0.0, description: 'Electric vehicles, energy storage, and autonomy bets.' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financials', startPrice: 198.5, dailyVol: 1.1, marketCap: 5.7e11, peRatio: 12.1, eps: 16.4, dividendYield: 2.3, description: 'Diversified banking and capital markets franchise.' },
  { symbol: 'V', name: 'Visa Inc.', sector: 'Financials', startPrice: 279.4, dailyVol: 1.0, marketCap: 5.4e11, peRatio: 30.2, eps: 9.1, dividendYield: 0.8, description: 'Global payments network with high operating leverage.' },
  { symbol: 'XOM', name: 'Exxon Mobil Corporation', sector: 'Energy', startPrice: 112.8, dailyVol: 1.3, marketCap: 4.5e11, peRatio: 13.4, eps: 8.9, dividendYield: 3.4, description: 'Integrated oil and gas major with upstream exposure.' },
]

type LocalSeries = {
  profile: StockDetail
  history: HistoryPoint[]
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand: () => number) {
  const u = 1 - rand()
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function round(value: number) {
  return Math.round(value * 100) / 100
}

function buildSeries(seed: SeedStock): LocalSeries {
  const rand = mulberry32(seed.symbol.split('').reduce((a, c) => a + c.charCodeAt(0), 0))
  const closes: number[] = []
  const history: HistoryPoint[] = []
  let price = seed.startPrice * 0.82
  const start = new Date()
  start.setDate(start.getDate() - 119)

  for (let i = 0; i < 120; i++) {
    const day = new Date(start)
    day.setDate(start.getDate() + i)
    price = Math.max(5, price * (1 + 0.0008 + gaussian(rand) * (seed.dailyVol / 100)))
    closes.push(price)
    history.push({
      date: day.toISOString().slice(0, 10),
      close: price,
      volume: Math.round(8_000_000 + rand() * 25_000_000),
    })
  }

  const scale = seed.startPrice / closes[closes.length - 1]
  history.forEach((point, index) => {
    point.close = round(closes[index] * scale)
  })

  const latest = history[history.length - 1].close
  const prev = history[history.length - 2].close
  const highs = history.map((p) => p.close)
  const profile: StockDetail = {
    symbol: seed.symbol,
    name: seed.name,
    sector: seed.sector,
    price: latest,
    changePct: round(((latest - prev) / prev) * 100),
    marketCap: seed.marketCap,
    peRatio: seed.peRatio,
    eps: seed.eps,
    dividendYield: seed.dividendYield,
    week52High: round(Math.max(...highs)),
    week52Low: round(Math.min(...highs)),
    avgVolume: Math.round(history.reduce((sum, p) => sum + p.volume, 0) / history.length),
    description: seed.description,
  }

  return { profile, history }
}

const LOCAL = Object.fromEntries(SEED.map((seed) => [seed.symbol, buildSeries(seed)])) as Record<string, LocalSeries>

function average(values: number[], window: number) {
  const slice = values.slice(-window)
  return slice.reduce((a, b) => a + b, 0) / slice.length
}

function analyzeLocal(symbol: string): StockAnalysis | null {
  const series = LOCAL[symbol.toUpperCase()]
  if (!series) return null
  const closes = series.history.map((p) => p.close)
  const latest = closes[closes.length - 1]
  const prev = closes[closes.length - 2]
  const weekAgo = closes[Math.max(0, closes.length - 6)]
  const monthAgo = closes[Math.max(0, closes.length - 22)]
  const sma20 = average(closes, 20)
  const sma50 = average(closes, 50)
  const weekPct = ((latest - weekAgo) / weekAgo) * 100
  const monthPct = ((latest - monthAgo) / monthAgo) * 100
  const dayChangePct = ((latest - prev) / prev) * 100

  const returns: number[] = []
  for (let i = closes.length - 20; i < closes.length; i++) {
    returns.push(Math.log(closes[i] / closes[i - 1]))
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / (returns.length - 1)
  const volatility = Math.sqrt(variance) * Math.sqrt(252) * 100

  const trend = latest > sma20 && sma20 > sma50 ? 'Bullish' : latest < sma20 && sma20 < sma50 ? 'Bearish' : 'Neutral'
  const momentum =
    weekPct >= 3
      ? 'Strong upward momentum over the past week.'
      : weekPct <= -3
        ? 'Downward pressure over the past week.'
        : 'Price action is consolidating near recent levels.'
  const relative =
    latest >= sma20
      ? 'Trading above the 20-day average, which often signals short-term strength.'
      : 'Trading below the 20-day average, which can signal short-term weakness.'

  return {
    symbol,
    trend,
    momentum,
    summary: `${relative} ${momentum}`,
    signals: [
      { label: '20-day SMA', value: round(sma20), bias: latest >= sma20 ? 'positive' : 'negative' },
      { label: '50-day SMA', value: round(sma50), bias: latest >= sma50 ? 'positive' : 'negative' },
      { label: '20-day Volatility', value: `${round(volatility)}%`, bias: volatility > 35 ? 'negative' : 'neutral' },
      { label: '1-week Return', value: `${weekPct > 0 ? '+' : ''}${round(weekPct)}%`, bias: weekPct >= 0 ? 'positive' : 'negative' },
      { label: '1-month Return', value: `${monthPct > 0 ? '+' : ''}${round(monthPct)}%`, bias: monthPct >= 0 ? 'positive' : 'negative' },
    ],
    metrics: {
      lastClose: round(latest),
      dayChangePct: round(dayChangePct),
      weekChangePct: round(weekPct),
      monthChangePct: round(monthPct),
      sma20: round(sma20),
      sma50: round(sma50),
      volatilityPct: round(volatility),
    },
  }
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url)
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

export async function searchStocks(query: string): Promise<StockSummary[]> {
  const remote = await fetchJson<StockSummary[]>(`/api/stocks${query ? `?q=${encodeURIComponent(query)}` : ''}`)
  if (remote) return remote
  const q = query.trim().toLowerCase()
  return Object.values(LOCAL)
    .map((s) => ({
      symbol: s.profile.symbol,
      name: s.profile.name,
      sector: s.profile.sector,
      price: s.profile.price,
      changePct: s.profile.changePct,
    }))
    .filter(
      (s) =>
        !q ||
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q),
    )
}

export async function getStock(symbol: string): Promise<StockDetail | null> {
  const remote = await fetchJson<StockDetail>(`/api/stocks/${encodeURIComponent(symbol)}`)
  if (remote) return remote
  return LOCAL[symbol.toUpperCase()]?.profile ?? null
}

export async function getHistory(symbol: string, days = 90): Promise<HistoryPoint[]> {
  const remote = await fetchJson<HistoryPoint[]>(`/api/stocks/${encodeURIComponent(symbol)}/history?days=${days}`)
  if (remote) return remote
  const series = LOCAL[symbol.toUpperCase()]
  if (!series) return []
  return series.history.slice(-Math.max(7, days))
}

export async function getAnalysis(symbol: string): Promise<StockAnalysis | null> {
  const remote = await fetchJson<StockAnalysis>(`/api/stocks/${encodeURIComponent(symbol)}/analysis`)
  if (remote) return remote
  return analyzeLocal(symbol)
}

export function formatMarketCap(value: number) {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`
  if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`
  return `$${value.toLocaleString()}`
}

export function formatVolume(value: number) {
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`
  return value.toLocaleString()
}
