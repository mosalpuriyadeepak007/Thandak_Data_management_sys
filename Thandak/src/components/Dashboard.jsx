import DataTable from './DataTable'
import GrowthChart from './GrowthChart'
import ServiceHealth from './ServiceHealth'
import { workbookSections } from '../data/crmData'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function amountValue(value) {
  const parsed = Number(String(value || '').replace(/[^\d.-]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

function monthKey(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date.slice(0, 7) : ''
}

function createMonthlyTrends(customers, contracts) {
  const datedValues = [
    ...customers.map((customer) => customer.customer_added_date),
    ...contracts.map((contract) => contract.contra_start_date),
  ].filter((date) => monthKey(date))
  const anchor = datedValues.sort().at(-1) || new Date().toISOString().slice(0, 10)
  const [year, month] = anchor.slice(0, 7).split('-').map(Number)
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - 5 + index, 1))
    const key = date.toISOString().slice(0, 7)
    return {
      key,
      month: new Intl.DateTimeFormat('en-IN', { month: 'short', timeZone: 'UTC' }).format(date),
    }
  })
  const firstMonth = months[0].key
  let runningCustomers = customers.filter((customer) => {
    const key = monthKey(customer.customer_added_date)
    return key && key < firstMonth
  }).length
  const customerGrowth = months.map((period) => {
    runningCustomers += customers.filter((customer) => monthKey(customer.customer_added_date) === period.key).length
    return { ...period, value: runningCustomers }
  })
  const contractValues = months.map((period) => ({
    ...period,
    value: contracts
      .filter((contract) => monthKey(contract.contra_start_date) === period.key)
      .reduce((total, contract) => total + amountValue(contract.Amount), 0),
  }))

  return { customerGrowth, contractValues }
}

function Dashboard({ records, query, onNavigate }) {
  const customers = records.customers
  const contracts = records.contracts
  const services = records.services
  const totalContractValue = contracts.reduce((total, contract) => total + amountValue(contract.Amount), 0)
  const outstandingValue = contracts
    .filter((contract) => (contract.payment_status || '').toLowerCase() !== 'paid')
    .reduce((total, contract) => total + amountValue(contract.Amount), 0)
  const openVisitCount = services.filter((service) =>
    !['closed', 'completed', 'done', 'cancelled'].includes((service.status || '').toLowerCase()),
  ).length
  const metrics = [
    { label: 'Customers', value: customers.length, detail: 'Customer records', key: 'Customer data' },
    { label: 'Contract value', value: currency.format(totalContractValue), detail: `${contracts.length} contracts`, key: 'Contract details' },
    { label: 'Service visits', value: services.length, detail: `${openVisitCount} open visits`, key: 'Service data' },
    { label: 'Outstanding', value: currency.format(outstandingValue), detail: 'Unpaid contract amount', key: 'Contract details' },
  ]
  const trends = createMonthlyTrends(customers, contracts)

  return (
    <>
      <div className="page-intro">
        <div>
          <span className="eyebrow">THANDAK SERVICES</span>
          <h1>Business dashboard</h1>
          <p>Growth, contract value, and service performance at a glance.</p>
        </div>
        <span className="workbook-badge"><span /> Live from current records</span>
      </div>

      <section className="metrics-grid" aria-label="Business key performance indicators">
        {metrics.map((metric, index) => (
          <button
            className={`metric-card metric-card-${index + 1}`}
            key={metric.label}
            onClick={() => onNavigate(metric.key)}
          >
            <span className="metric-label">{metric.label}</span>
            <strong>{metric.value}</strong>
            <span className="metric-detail">{metric.detail}</span>
          </button>
        ))}
      </section>

      <section className="dashboard-analytics" aria-label="Growth charts and service activity">
        <GrowthChart
          title="Contract value trend"
          description="Contract amounts by start month"
          data={trends.contractValues}
          formatValue={currency.format}
          formatAxis={(value) => value === 0 ? '₹0' : `₹${Math.round(value / 1000)}k`}
        />
        <GrowthChart
          title="Customer growth"
          description="Cumulative customers added by month"
          data={trends.customerGrowth}
          formatValue={(value) => `${value} customers`}
          formatAxis={(value) => String(Math.round(value))}
        />
        <ServiceHealth services={services} />
      </section>

      <section className="overview-lower">
        <DataTable
          section={workbookSections[0]}
          rows={customers}
          query={query}
          compact
          onCreate={() => onNavigate('Customer data')}
        />
        <aside className="panel workbook-panel">
          <div className="workbook-panel-heading"><span className="eyebrow">YOUR WORKBOOK</span><h2>Six connected data areas</h2><p>Choose a sheet to view its records and fields.</p></div>
          <div className="sheet-list">
            {workbookSections.map((section) => (
              <button key={section.key} className="sheet-link" onClick={() => onNavigate(section.title)}>
                <span>{section.title}</span><small>{section.columns.length} fields</small>
              </button>
            ))}
          </div>
        </aside>
      </section>
    </>
  )
}

export default Dashboard
