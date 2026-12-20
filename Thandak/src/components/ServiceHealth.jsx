const statusGroups = [
  { label: 'Completed', color: '#4d9664', matches: ['closed', 'completed', 'done'] },
  { label: 'In progress', color: '#82afd0', matches: ['assigned', 'in progress', 'in-progress'] },
  { label: 'Scheduled', color: '#e4b96e', matches: ['scheduled', 'open', 'pending'] },
  { label: 'Other', color: '#cdd7ce', matches: [] },
]

function ServiceHealth({ services }) {
  const totals = statusGroups.map((group) => ({
    ...group,
    count: services.filter((service) => {
      const status = (service.status || '').toLowerCase()
      return group.matches.includes(status) || (group.label === 'Other' && !statusGroups.slice(0, 3).some((item) => item.matches.includes(status)))
    }).length,
  }))
  const total = services.length
  let offset = 0
  const segments = totals.map((group) => {
    const start = offset
    offset += total ? (group.count / total) * 100 : 0
    return `${group.color} ${start}% ${offset}%`
  })
  const donutStyle = { background: total ? `conic-gradient(${segments.join(', ')})` : '#e8eee8' }
  const date = new Date()
  const today = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
  const overdue = services.filter((service) =>
    service.scheduled_date && service.scheduled_date < today
    && !['closed', 'completed', 'done', 'cancelled'].includes((service.status || '').toLowerCase()),
  ).length
  const unassigned = services.filter((service) => !service.technician && !['closed', 'completed', 'done'].includes((service.status || '').toLowerCase())).length

  return (
    <article className="panel service-health-panel">
      <div className="trend-panel-heading">
        <div><h2>Service activity</h2><p>Visit status across all contracts</p></div>
        <span className="service-total-label">{total} visits</span>
      </div>
      <div className="service-health-content">
        <div className="service-donut" style={donutStyle} role="img" aria-label={`${total} service visits by status`}>
          <div><strong>{total}</strong><span>visits</span></div>
        </div>
        <div className="service-legend">
          {totals.map((group) => (
            <div key={group.label}><span><i style={{ backgroundColor: group.color }} />{group.label}</span><strong>{group.count}</strong></div>
          ))}
        </div>
      </div>
      <div className="service-alerts">
        <div><span className="alert-dot overdue-dot" /><span>Overdue</span><strong>{overdue}</strong></div>
        <div><span className="alert-dot unassigned-dot" /><span>Unassigned</span><strong>{unassigned}</strong></div>
      </div>
    </article>
  )
}

export default ServiceHealth
