import DataTable from './DataTable'
import { workbookSections } from '../data/crmData'

function Dashboard({ records, query, onNavigate }) {
  const totalRecords = Object.values(records).reduce((total, items) => total + items.length, 0)
  const customers = records.customers
  const metrics = [
    { label: 'Customers', value: customers.length, detail: 'Customer data', key: 'Customer data' },
    { label: 'Contracts', value: records.contracts.length, detail: 'Contract details', key: 'Contract details' },
    { label: 'Products', value: records.products.length, detail: 'Product details', key: 'Product details' },
    { label: 'Total records', value: totalRecords, detail: 'Across all workbook sheets', key: null },
  ]

  return (
    <>
      <div className="page-intro">
        <div><span className="eyebrow">THANDAK SERVICES</span><h1>Data overview</h1><p>Your workbook, organized into clear business records.</p></div>
        <span className="workbook-badge"><span /> Excel structure connected</span>
      </div>
      <section className="metrics-grid" aria-label="Workbook summary">
        {metrics.map((metric, index) => (
          <button
            className={`metric-card metric-card-${index + 1}`}
            key={metric.label}
            onClick={() => metric.key && onNavigate(metric.key)}
            disabled={!metric.key}
          >
            <span className="metric-label">{metric.label}</span>
            <strong>{metric.value}</strong>
            <span className="metric-detail">{metric.detail}</span>
          </button>
        ))}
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
