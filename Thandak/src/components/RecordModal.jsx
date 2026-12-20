import { useState } from 'react'

function RecordModal({ section, initialValues, onClose, onSubmit }) {
  const [error, setError] = useState('')
  const [units, setUnits] = useState(() => {
    if (section.key === 'contracts') {
      return initialValues?.units?.length
        ? initialValues.units
        : [{ model_number: initialValues?.model_number || '', serial_number: initialValues?.serial_number || '' }]
    }
    if (section.key === 'installations') {
      return initialValues?.units?.length
        ? initialValues.units
        : [{
          'IDU_model_no.': initialValues?.['IDU_model_no.'] || '',
          'IDU_Serial_no.': initialValues?.['IDU_Serial_no.'] || '',
          'ODU_model_no.': initialValues?.['ODU_model_no.'] || '',
          'ODU_Serial_no.': initialValues?.['ODU_Serial_no.'] || '',
        }]
    }
    return []
  })
  const isEditing = Boolean(initialValues)
  const unitFields = section.key === 'contracts'
    ? ['model_number', 'serial_number']
    : section.key === 'installations'
      ? ['IDU_model_no.', 'IDU_Serial_no.', 'ODU_model_no.', 'ODU_Serial_no.']
      : []
  const regularColumns = section.columns.filter((column) =>
    !unitFields.includes(column) && !(section.key === 'contracts' && column === 'qty'),
  )

  function getInputType(column) {
    if (column.toLowerCase().includes('date')) return 'date'
    if (/qty|amount/i.test(column)) return 'number'
    return 'text'
  }

  function updateUnit(index, field, value) {
    setUnits((current) => current.map((unit, unitIndex) =>
      unitIndex === index ? { ...unit, [field]: value } : unit,
    ))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const values = Object.fromEntries(regularColumns.map((column) => [column, String(formData.get(column) || '').trim()]))
    if (!values[section.columns[0]]) {
      setError(`${section.columns[0]} is required.`)
      return
    }
    if (unitFields.length) {
      const cleanUnits = units.map((unit) =>
        Object.fromEntries(unitFields.map((field) => [field, String(unit[field] || '').trim()])),
      )
      if (!cleanUnits.length || cleanUnits.some((unit) => unitFields.some((field) => !unit[field]))) {
        setError(`Enter all model and serial numbers for each ${section.key === 'contracts' ? 'AC' : 'indoor and outdoor'} unit.`)
        return
      }
      values.units = cleanUnits
      if (section.key === 'contracts') {
        values.model_number = cleanUnits.map((unit) => unit.model_number).join(', ')
        values.serial_number = cleanUnits.map((unit) => unit.serial_number).join(', ')
        values.qty = String(cleanUnits.length)
      } else {
        unitFields.forEach((field) => {
          values[field] = cleanUnits.map((unit) => unit[field]).join('\n')
        })
      }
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
            {regularColumns.map((column) => (
              <label key={column}>
                {column.replaceAll('_', ' ')}{column === section.columns[0] && <span className="required-mark"> *</span>}
                <input
                  name={column}
                  type={getInputType(column)}
                  min={getInputType(column) === 'number' ? '0' : undefined}
                  step={column.toLowerCase().includes('amount') ? '0.01' : undefined}
                  defaultValue={initialValues?.[column] || ''}
                  required={column === section.columns[0] || (section.key === 'contracts' && ['Contra_type', 'contra_start_date', 'contra_end_date'].includes(column))}
                />
              </label>
            ))}
          </div>
          {unitFields.length > 0 && (
            <section className="unit-editor" aria-label={section.key === 'contracts' ? 'Contract equipment' : 'Installation equipment'}>
              <div className="unit-editor-heading">
                <div>
                  <strong>{section.key === 'contracts' ? 'AC units on this contract' : 'AC units on this bill'}</strong>
                  <span>{units.length} {units.length === 1 ? 'unit' : 'units'}</span>
                </div>
                <button className="row-action" type="button" onClick={() => setUnits((current) => [...current, Object.fromEntries(unitFields.map((field) => [field, '']))])}>Add unit</button>
              </div>
              {units.map((unit, index) => (
                <fieldset className="unit-editor-row" key={index}>
                  <legend>Unit {index + 1}</legend>
                  {unitFields.map((field) => (
                    <label key={field}>
                      {field.replaceAll('_', ' ').replaceAll('.', '')}<span className="required-mark"> *</span>
                      <input
                        value={unit[field] || ''}
                        onChange={(event) => updateUnit(index, field, event.target.value)}
                        required
                      />
                    </label>
                  ))}
                  {units.length > 1 && (
                    <button className="row-action unit-remove" type="button" onClick={() => setUnits((current) => current.filter((_, unitIndex) => unitIndex !== index))}>
                      Remove
                    </button>
                  )}
                </fieldset>
              ))}
            </section>
          )}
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
