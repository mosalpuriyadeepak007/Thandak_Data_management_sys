function formatColumn(column) {
  return column.replaceAll('_', ' ').replace(/\.$/, '').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function DataTable({ section, rows, query, onCreate, onSelectRecord, onOpenContract, onEditRecord, compact = false }) {
  const visibleRows = rows.filter((row) =>
    Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <section className={`data-section${compact ? ' data-section-compact' : ''}`}>
      {!compact && (
        <div className="section-heading">
          <div>
            <span className="eyebrow">WORKBOOK DATA</span>
            <h1>{section.title}</h1>
            <p>{section.description}</p>
          </div>
          <button className="button button-primary" onClick={onCreate}>Add record</button>
        </div>
      )}
      <div className="panel table-panel">
        <div className="table-heading">
          <div><strong>{section.title}</strong><span>{visibleRows.length} records</span></div>
          {compact && <span className="sheet-caption">From your workbook structure</span>}
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                {section.columns.map((column) => <th key={column}>{formatColumn(column)}</th>)}
                {onEditRecord && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row, index) => (
                <tr
                  key={`${row[section.columns[0]] || 'record'}-${index}`}
                  className={onSelectRecord ? 'selectable-row' : undefined}
                  onClick={onSelectRecord ? () => onSelectRecord(row) : undefined}
                  onKeyDown={onSelectRecord ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelectRecord(row)
                    }
                  } : undefined}
                  tabIndex={onSelectRecord ? 0 : undefined}
                  aria-label={onSelectRecord ? `View ${section.title} record` : undefined}
                >
                  {section.columns.map((column) => (
                    <td
                      key={column}
                      className={section.key === 'installations' && ['IDU_model_no.', 'IDU_Serial_no.', 'ODU_model_no.', 'ODU_Serial_no.'].includes(column) ? 'installation-unit-cell' : undefined}
                    >
                      {section.key === 'contracts' && column === 'contra_id' && onSelectRecord ? (
                        <button className="record-link" onClick={(event) => {
                          event.stopPropagation()
                          onOpenContract(row)
                        }}>{row[column]}</button>
                      ) : row[column] || '—'}
                    </td>
                  ))}
                  {onEditRecord && <td><button className="row-action" onClick={() => onEditRecord(row)}>Update visit</button></td>}
                </tr>
              ))}
              {!visibleRows.length && (
                <tr><td className="empty-row" colSpan={section.columns.length + (onEditRecord ? 1 : 0)}>No records found. Add a record or change your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span>Showing <strong>{visibleRows.length}</strong> of <strong>{rows.length}</strong> records</span>
          <span className="table-source">Columns follow the Excel sheet</span>
        </div>
      </div>
    </section>
  )
}

export default DataTable
