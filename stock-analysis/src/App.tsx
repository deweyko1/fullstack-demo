import { useEffect, useState, type FormEvent } from 'react'
import PriceChart from './components/PriceChart'
import {
  formatMarketCap,
  formatVolume,
  getAnalysis,
  getHistory,
  getStock,
  searchStocks,
  type HistoryPoint,
  type StockAnalysis,
  type StockDetail,
  type StockSummary,
} from './api/stocks'

export default function App() {
  const [query, setQuery] = useState('AAPL')
  const [symbol, setSymbol] = useState('AAPL')
  const [results, setResults] = useState<StockSummary[]>([])
  const [stock, setStock] = useState<StockDetail | null>(null)
  const [history, setHistory] = useState<HistoryPoint[]>([])
  const [analysis, setAnalysis] = useState<StockAnalysis | null>(null)
  const [range, setRange] = useState(90)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      const [detail, points, report, list] = await Promise.all([
        getStock(symbol),
        getHistory(symbol, range),
        getAnalysis(symbol),
        searchStocks(''),
      ])
      if (cancelled) return
      if (!detail) {
        setError(`No data found for ${symbol}.`)
        setStock(null)
        setHistory([])
        setAnalysis(null)
      } else {
        setStock(detail)
        setHistory(points)
        setAnalysis(report)
      }
      setResults(list)
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [symbol, range])

  async function onSearch(event: FormEvent) {
    event.preventDefault()
    const matches = await searchStocks(query)
    setResults(matches)
    if (matches[0]) {
      setSymbol(matches[0].symbol)
      setQuery(matches[0].symbol)
    } else {
      setError(`No tickers matched “${query}”.`)
    }
  }

  const positive = (stock?.changePct ?? 0) >= 0

  return (
    <div className="page">
      <div className="atmosphere" aria-hidden="true" />

      <header className="hero">
        <div className="hero-copy">
          <p className="brand">Stock Analysis</p>
          <h1>Read the tape before you move.</h1>
          <p className="lede">
            Search a ticker, inspect price action, and surface trend signals from moving averages and recent returns.
          </p>
          <form className="search" onSubmit={onSearch}>
            <label className="sr-only" htmlFor="ticker">
              Search ticker
            </label>
            <input
              id="ticker"
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder="Search AAPL, NVDA, JPM…"
              autoComplete="off"
            />
            <button type="submit">Analyze</button>
          </form>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit" />
          <div className="ticker-tape">
            {results.slice(0, 6).map((item) => (
              <span key={item.symbol}>
                {item.symbol} {item.changePct >= 0 ? '+' : ''}
                {item.changePct.toFixed(2)}%
              </span>
            ))}
          </div>
        </div>
      </header>

      <section className="watchlist" aria-label="Watchlist">
        {results.map((item) => (
          <button
            key={item.symbol}
            type="button"
            className={`watch-item${item.symbol === symbol ? ' active' : ''}`}
            onClick={() => {
              setSymbol(item.symbol)
              setQuery(item.symbol)
            }}
          >
            <span className="watch-symbol">{item.symbol}</span>
            <span className="watch-name">{item.name}</span>
            <span className={`watch-change${item.changePct >= 0 ? ' up' : ' down'}`}>
              {item.changePct >= 0 ? '+' : ''}
              {item.changePct.toFixed(2)}%
            </span>
          </button>
        ))}
      </section>

      <section className="workspace" aria-live="polite">
        {loading && <p className="status">Loading market view…</p>}
        {!loading && error && <p className="status error">{error}</p>}

        {!loading && stock && analysis && (
          <>
            <div className="quote-row">
              <div>
                <p className="sector">{stock.sector}</p>
                <h2>
                  {stock.symbol}
                  <span>{stock.name}</span>
                </h2>
                <p className="description">{stock.description}</p>
              </div>
              <div className="quote-price">
                <p className="price">${stock.price.toFixed(2)}</p>
                <p className={`change${positive ? ' up' : ' down'}`}>
                  {positive ? '+' : ''}
                  {stock.changePct.toFixed(2)}% today
                </p>
                <p className={`trend trend-${analysis.trend.toLowerCase()}`}>{analysis.trend} trend</p>
              </div>
            </div>

            <div className="range-row">
              {[30, 60, 90].map((days) => (
                <button
                  key={days}
                  type="button"
                  className={`range-btn${range === days ? ' active' : ''}`}
                  onClick={() => setRange(days)}
                >
                  {days}D
                </button>
              ))}
            </div>

            <PriceChart data={history} positive={positive} />

            <div className="metrics">
              <article>
                <h3>Fundamentals</h3>
                <dl>
                  <div>
                    <dt>Market cap</dt>
                    <dd>{formatMarketCap(stock.marketCap)}</dd>
                  </div>
                  <div>
                    <dt>P/E</dt>
                    <dd>{stock.peRatio.toFixed(1)}</dd>
                  </div>
                  <div>
                    <dt>EPS</dt>
                    <dd>${stock.eps.toFixed(2)}</dd>
                  </div>
                  <div>
                    <dt>Dividend yield</dt>
                    <dd>{stock.dividendYield.toFixed(2)}%</dd>
                  </div>
                  <div>
                    <dt>52-week range</dt>
                    <dd>
                      ${stock.week52Low.toFixed(2)} – ${stock.week52High.toFixed(2)}
                    </dd>
                  </div>
                  <div>
                    <dt>Avg volume</dt>
                    <dd>{formatVolume(stock.avgVolume)}</dd>
                  </div>
                </dl>
              </article>

              <article>
                <h3>Technical read</h3>
                <p className="analysis-copy">{analysis.summary}</p>
                <ul className="signals">
                  {analysis.signals.map((signal) => (
                    <li key={signal.label} className={`signal ${signal.bias}`}>
                      <span>{signal.label}</span>
                      <strong>{signal.value}</strong>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </>
        )}
      </section>

      <footer className="footer">
        <span>Stock Analysis</span>
        <span>Demo market data for research workflows</span>
      </footer>
    </div>
  )
}
