function formatLabel(column) {
  return column
    .replaceAll('_', ' ')
    .replace(/\.$/, '')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function RecordInfoModal({ section, record, onClose }) {
  const isInstallation = section.key === 'installations'
  const equipmentColumns = isInstallation
    ? ['IDU_model_no.', 'IDU_Serial_no.', 'ODU_model_no.', 'ODU_Serial_no.']
    : ['model_number', 'serial_number']
  const title = record.name || record.Customer_name || record.contra_id || record.customer_id || record.employee_id || record['bill_no.'] || section.title
  const columns = section.columns.filter((column) => !(record.units?.length && equipmentColumns.includes(column)))

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal record-info-modal" role="dialog" aria-modal="true" aria-labelledby="record-info-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{section.title.toUpperCase()} · READ ONLY</span>
            <h2 id="record-info-title">{title}</h2>
          </div>
          <button className="close-button" aria-label="Close record information" onClick={onClose}>×</button>
        </div>
        <div className="record-info-grid">
          {columns.map((column) => (
            <div className="record-info-field" key={column}>
              <span>{formatLabel(column)}</span>
              <strong>{record[column] || '—'}</strong>
            </div>
          ))}
        </div>
        {record.units?.length > 0 && (
          <section className="record-info-units">
            <h3>Equipment units</h3>
            {record.units.map((unit, index) => (
              <div className="record-info-unit" key={`${unit.serial_number || unit['IDU_Serial_no.'] || 'unit'}-${index}`}>
                <strong className="record-info-unit-title">Unit {index + 1}</strong>
                {isInstallation ? (
                  <>
                    {[
                      ['IDU', unit['IDU_model_no.'], unit['IDU_Serial_no.']],
                      ['ODU', unit['ODU_model_no.'], unit['ODU_Serial_no.']],
                    ].map(([equipment, model, serial]) => (
                      <div className="record-info-pair" key={equipment}>
                        <strong>{equipment}</strong>
                        <div><span>Model number</span><strong>{model || '—'}</strong></div>
                        <div><span>Serial number</span><strong>{serial || '—'}</strong></div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="record-info-pair">
                    <div><span>Model number</span><strong>{unit.model_number || '—'}</strong></div>
                    <div><span>Serial number</span><strong>{unit.serial_number || '—'}</strong></div>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}
      </section>
    </div>
  )
}

export default RecordInfoModal
