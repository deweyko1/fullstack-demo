# Stock Analysis

A market research demo for searching tickers, reviewing price history, and reading simple technical signals.

## What's included

- **`stock-analysis/`** — React + Vite frontend (port `5173`)
- **Spring Boot API** — `/api/stocks` endpoints for search, quote, history, and analysis

## Run the frontend

```bash
cd stock-analysis
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The UI works with local demo data if the backend is offline. When Spring Boot is running on port `8080`, Vite proxies `/api` to it.

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/stocks?q=` | Search tickers by symbol, name, or sector |
| `GET /api/stocks/{symbol}` | Quote and fundamentals |
| `GET /api/stocks/{symbol}/history?days=90` | Closing price history |
| `GET /api/stocks/{symbol}/analysis` | Trend, SMA, volatility, and return signals |

Demo tickers: `AAPL`, `MSFT`, `GOOGL`, `AMZN`, `NVDA`, `META`, `TSLA`, `JPM`, `V`, `XOM`.
