import { useState } from 'react'

function RecordModal({ section, initialValues, onClose, onSubmit }) {
  const [error, setError] = useState('')
  const isEditing = Boolean(initialValues)

  function getInputType(column) {
    if (column.toLowerCase().includes('date')) return 'date'
    if (/qty|amount/i.test(column)) return 'number'
    return 'text'
  }

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = Object.fromEntries(section.columns.map((column) => [column, String(formData.get(column) || '').trim()]))
    if (!values[section.columns[0]]) {
      setError(`${section.columns[0]} is required.`)
      return
    }
    if (section.key === 'contracts') {
      if (!values.contra_start_date || !values.contra_end_date) {
        setError('Enter both contract dates to create the service schedule.')
        return
      }
      if (values.contra_start_date > values.contra_end_date) {
        setError('The contract end date must be on or after the start date.')
        return
      }
    }
    onSubmit(values)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div><span className="eyebrow">WORKBOOK DATA</span><h2 id="modal-title">{isEditing ? 'Update service visit' : `Add to ${section.title}`}</h2></div>
          <button className="close-button" aria-label="Close dialog" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {section.columns.map((column, index) => (
              <label key={column}>
                {column.replaceAll('_', ' ')}{index === 0 && <span className="required-mark"> *</span>}
                <input
                  name={column}
                  type={getInputType(column)}
                  min={getInputType(column) === 'number' ? '0' : undefined}
                  step={column.toLowerCase().includes('amount') ? '0.01' : undefined}
                  defaultValue={initialValues?.[column] || ''}
                  required={index === 0 || (section.key === 'contracts' && ['Contra_type', 'contra_start_date', 'contra_end_date'].includes(column))}
                />
              </label>
            ))}
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-footer">
            <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary">{isEditing ? 'Save changes' : 'Add record'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default RecordModal
