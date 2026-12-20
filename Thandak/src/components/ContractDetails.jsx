import { useState } from 'react'

const detailTabs = ['Contra details', 'Service', 'Product data', 'Notes']

function ContractDetails({ contract, customer, products, installations, services, onBack, onEditService }) {
  const [activeTab, setActiveTab] = useState(detailTabs[0])
  const contractType = contract.Contra_type?.toLowerCase()
  const serviceCount = contractType === 'amc' ? '4' : contractType === 'warranty' ? '3' : null
  const contractUnits = contract.units?.length
    ? contract.units
    : [{ model_number: contract.model_number, serial_number: contract.serial_number }]

  return (
    <section className="contract-details">
      <button className="back-link" onClick={onBack}>← Back to contract details</button>
      <div className="contract-title-row">
        <div>
          <span className="eyebrow">CUSTOMER / CONTRACT RECORD</span>
          <h1>{customer?.name || 'Customer details'} <span>·</span> {contract.contra_id}</h1>
          <p>{contract.Contra_type} contract · {contract.contra_start_date} to {contract.contra_end_date}</p>
        </div>
        <span className={`contract-type-badge ${contract.Contra_type?.toLowerCase() || ''}`}>{contract.Contra_type || 'Contract'}</span>
      </div>

      <section className="panel customer-summary">
        <div className="customer-summary-heading"><span className="customer-avatar">{customer?.name?.slice(0, 1) || '?'}</span><div><strong>{customer?.name || 'Customer not found'}</strong><small>Customer ID: {contract.cust_id || '—'}</small></div></div>
        <div className="customer-summary-fields">
          <div><span>Phone</span><strong>{customer?.['mobile no.'] || '—'}</strong></div>
          <div><span>Email</span><strong>{customer?.email || '—'}</strong></div>
          <div><span>Address</span><strong>{customer?.address || '—'}</strong></div>
          <div><span>Area / city</span><strong>{[customer?.area, customer?.city].filter(Boolean).join(', ') || '—'}</strong></div>
          <div><span>Customer since</span><strong>{customer?.customer_added_date || '—'}</strong></div>
        </div>
      </section>

      <nav className="detail-tabs" aria-label="Contract record details">
        {detailTabs.map((tab) => (
          <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)} aria-current={activeTab === tab ? 'page' : undefined}>
            {tab}
            {tab === 'Service' && <span className="tab-count">{services.length}</span>}
          </button>
        ))}
      </nav>

      {activeTab === 'Contra details' && (
        <section className="panel detail-panel">
          <div className="detail-panel-heading"><h2>Contract details</h2><span>{contract.payment_status || 'Status not set'}</span></div>
          <div className="contract-field-grid">
            {[
              ['Contract ID', contract.contra_id],
              ['Customer ID', contract.cust_id],
              ['Contract type', contract.Contra_type],
              ['Start date', contract.contra_start_date],
              ['End date', contract.contra_end_date],
              ['AC units', contractUnits.length],
              ['Amount', contract.Amount],
              ['Payment status', contract.payment_status],
            ].map(([label, value]) => <div className="contract-field" key={label}><span>{label}</span><strong>{value || '—'}</strong></div>)}
          </div>
          <div className="contract-unit-list">
            {contractUnits.map((unit, index) => (
              <div className="contract-unit-row" key={`${unit.serial_number}-${index}`}>
                <strong>AC unit {index + 1}</strong>
                <span>Model: {unit.model_number || '—'}</span>
                <span>Serial: {unit.serial_number || '—'}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'Service' && (
        <section className="panel detail-panel">
          <div className="detail-panel-heading"><div><h2>Scheduled services</h2><p>{serviceCount ? `${contract.Contra_type} includes ${serviceCount} visits per contract year.` : 'No automatic visit schedule is configured for this contract type.'}</p></div></div>
          <div className="table-scroll">
            <table className="data-table service-visit-table">
              <thead><tr><th>VISIT</th><th>SCHEDULED</th><th>STATUS</th><th>TECHNICIAN</th><th>ASSIGNED ON</th><th>CLOSED ON</th><th>NOTES</th><th /></tr></thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.service_id}>
                    <td>{service.service_priod}</td>
                    <td>{service.scheduled_date}</td>
                    <td><span className={`visit-status ${service.status.toLowerCase()}`}>{service.status}</span></td>
                    <td>{service.technician || 'Unassigned'}</td>
                    <td>{service.assigned_on || '—'}</td>
                    <td>{service.closed_on || '—'}</td>
                    <td>{service.notes || '—'}</td>
                    <td><button className="row-action" onClick={() => onEditService(service)}>Update</button></td>
                  </tr>
                ))}
                {!services.length && <tr><td className="empty-row" colSpan="8">No service visits are scheduled for this contract.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'Product data' && (
        <section className="detail-stack">
          <div className="panel detail-panel">
            <div className="detail-panel-heading"><h2>Products on this contract</h2><span>{products.length} matched</span></div>
            {products.length ? (
              <div className="product-card-list">{products.map((product, index) => (
                <div className="product-detail-card" key={`${product.serial_no}-${index}`}>
                  <span className="product-symbol">◈</span>
                  <div><strong>{product.product_type} · {product.Brand}</strong><small>Model: {product.model_no} · Serial: {product.serial_no}</small></div>
                </div>
              ))}</div>
            ) : <p className="detail-empty">No product record matches this contract's model or serial number.</p>}
          </div>
          <div className="panel detail-panel">
            <div className="detail-panel-heading"><h2>Installation data</h2><span>{installations.length} matched</span></div>
            {installations.length ? (
              <div className="installation-list">{installations.map((installation, index) => (
                <div className="installation-row" key={`${installation['bill_no.']}-${index}`}>
                  <div><span>Delivery date</span><strong>{installation.delivery_date || '—'}</strong></div>
                  <div><span>Product</span><strong>{installation.product_type || '—'}</strong></div>
                  <div><span>Bill</span><strong>{installation['bill_no.'] || '—'}</strong></div>
                  <div><span>Bill date</span><strong>{installation.bill_date || '—'}</strong></div>
                  {(installation.units?.length ? installation.units : [{
                    'IDU_model_no.': installation['IDU_model_no.'],
                    'IDU_Serial_no.': installation['IDU_Serial_no.'],
                    'ODU_model_no.': installation['ODU_model_no.'],
                    'ODU_Serial_no.': installation['ODU_Serial_no.'],
                  }]).map((unit, unitIndex) => (
                    <div className="installation-unit" key={`${unit['IDU_Serial_no.']}-${unitIndex}`}>
                      <strong className="installation-unit-title">Unit {unitIndex + 1}</strong>
                      {[
                        ['IDU', unit['IDU_model_no.'], unit['IDU_Serial_no.']],
                        ['ODU', unit['ODU_model_no.'], unit['ODU_Serial_no.']],
                      ].map(([equipment, model, serial]) => (
                        <div className="installation-equipment-pair" key={equipment}>
                          <strong className="equipment-type">{equipment}</strong>
                          <div><span>Model number</span><strong>{model || '—'}</strong></div>
                          <div><span>Serial number</span><strong>{serial || '—'}</strong></div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}</div>
            ) : <p className="detail-empty">No installation record is linked to this customer.</p>}
          </div>
        </section>
      )}

      {activeTab === 'Notes' && (
        <section className="panel detail-panel">
          <div className="detail-panel-heading"><h2>Contract and service notes</h2></div>
          <div className="note-entry"><span>CONTRACT NOTE</span><p>{contract.notes || 'No contract notes have been added.'}</p></div>
          {services.filter((service) => service.notes).map((service) => (
            <div className="note-entry" key={service.service_id}><span>{service.service_priod} · {service.scheduled_date}</span><p>{service.notes}</p></div>
          ))}
        </section>
      )}
    </section>
  )
}

export default ContractDetails
