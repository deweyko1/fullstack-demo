import type { HistoryPoint } from '../api/stocks'

type Props = {
  data: HistoryPoint[]
  positive: boolean
}

export default function PriceChart({ data, positive }: Props) {
  if (data.length < 2) {
    return <div className="chart-empty">Not enough history to chart.</div>
  }

  const width = 960
  const height = 340
  const padX = 16
  const padY = 24
  const prices = data.map((d) => d.close)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const range = Math.max(max - min, 0.01)

  const points = data.map((point, index) => {
    const x = padX + (index / (data.length - 1)) * (width - padX * 2)
    const y = padY + (1 - (point.close - min) / range) * (height - padY * 2)
    return { x, y, ...point }
  })

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ')
  const area = `${line} L ${points[points.length - 1].x.toFixed(2)} ${(height - padY / 2).toFixed(2)} L ${points[0].x.toFixed(2)} ${(height - padY / 2).toFixed(2)} Z`
  const stroke = positive ? '#2F9E6B' : '#C45C4A'
  const fill = positive ? 'url(#upFill)' : 'url(#downFill)'
  const latest = points[points.length - 1]
  const first = points[0]

  return (
    <div className="chart-shell">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Price history chart" className="price-chart">
        <defs>
          <linearGradient id="upFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F9E6B" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2F9E6B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="downFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C45C4A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#C45C4A" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + ratio * (height - padY * 2)
          return <line key={ratio} x1={padX} x2={width - padX} y1={y} y2={y} className="chart-grid" />
        })}

        <path d={area} fill={fill} className="chart-area" />
        <path d={line} fill="none" stroke={stroke} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="chart-line" />
        <circle cx={latest.x} cy={latest.y} r="5" fill={stroke} className="chart-dot" />

        <text x={padX} y={18} className="chart-label">
          ${max.toFixed(2)}
        </text>
        <text x={padX} y={height - 8} className="chart-label">
          ${min.toFixed(2)}
        </text>
        <text x={first.x} y={height - 8} className="chart-label chart-label-right">
          {first.date.slice(5)}
        </text>
        <text x={latest.x - 48} y={height - 8} className="chart-label">
          {latest.date.slice(5)}
        </text>
      </svg>
    </div>
  )
}
