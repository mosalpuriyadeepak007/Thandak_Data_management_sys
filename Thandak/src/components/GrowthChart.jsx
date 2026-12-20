import { useId } from 'react'

function GrowthChart({ title, description, data, formatValue, formatAxis }) {
  const gradientId = `chart-fill-${useId().replaceAll(':', '')}`
  const width = 620
  const height = 220
  const plot = { left: 55, right: 604, top: 18, bottom: 177 }
  const maxValue = Math.max(1, ...data.map((point) => point.value))
  const points = data.map((point, index) => ({
    ...point,
    x: plot.left + index * ((plot.right - plot.left) / Math.max(data.length - 1, 1)),
    y: plot.bottom - (point.value / maxValue) * (plot.bottom - plot.top),
  }))
  const linePath = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ')
  const areaPath = `${linePath} L ${plot.right} ${plot.bottom} L ${plot.left} ${plot.bottom} Z`
  const previous = data[data.length - 2]?.value ?? 0
  const current = data[data.length - 1]?.value ?? 0
  const change = previous ? ((current - previous) / previous) * 100 : null
  const changeTone = change === null && current > 0 || change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'

  return (
    <article className="panel trend-panel">
      <div className="trend-panel-heading">
        <div><h2>{title}</h2><p>{description}</p></div>
        <span className={`trend-change ${changeTone}`}>
          {change === null ? current > 0 ? 'New activity' : 'No prior month' : `${change > 0 ? '+' : ''}${change.toFixed(0)}%`}
        </span>
      </div>
      <div className="trend-chart">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title} over six months`}>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#5a9b69" stopOpacity=".24" />
              <stop offset="100%" stopColor="#5a9b69" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((step) => {
            const y = plot.bottom - step * ((plot.bottom - plot.top) / 3)
            const value = maxValue * step / 3
            return (
              <g key={step}>
                <line x1={plot.left} x2={plot.right} y1={y} y2={y} className="chart-grid-line" />
                <text x={plot.left - 9} y={y + 3} textAnchor="end" className="chart-axis-label">{formatAxis(value)}</text>
              </g>
            )
          })}
          <path d={areaPath} fill={`url(#${gradientId})`} />
          <path d={linePath} className="trend-line" />
          {points.map((point) => (
            <g key={point.month}>
              <circle cx={point.x} cy={point.y} r="4" className="trend-point"><title>{point.month}: {formatValue(point.value)}</title></circle>
              <text x={point.x} y={height - 13} textAnchor="middle" className="chart-axis-label">{point.month}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="trend-panel-footer"><span><i />{title}</span><small>Based on recorded dates</small></div>
    </article>
  )
}

export default GrowthChart
