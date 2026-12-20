import { useState } from 'react'
import DataTable from './components/DataTable'
import Dashboard from './components/Dashboard'
import ContractDetails from './components/ContractDetails'
import RecordModal from './components/RecordModal'
import RecordInfoModal from './components/RecordInfoModal'
import TopNavigation from './components/TopNavigation'
import { createServiceSchedule, initialRecords, workbookSections } from './data/crmData'
import './App.css'

function App() {
  const [activeView, setActiveView] = useState('Overview')
  const [records, setRecords] = useState(initialRecords)
  const [query, setQuery] = useState('')
  const [recordModal, setRecordModal] = useState(null)
  const [selectedContractId, setSelectedContractId] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [notice, setNotice] = useState('')

  const activeSection = workbookSections.find((section) => section.title === activeView)

  function showNotice(message) {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3000)
  }

  function openRecordModal(sectionKey, initialValues = null) {
    setRecordModal({ sectionKey, initialValues })
  }

  function handleSaveRecord(values) {
    const section = workbookSections.find((item) => item.key === recordModal.sectionKey)
    if (recordModal.initialValues) {
      const recordId = section.columns[0]
      setRecords((current) => ({
        ...current,
        [section.key]: current[section.key].map((record) =>
          record[recordId] === recordModal.initialValues[recordId] ? values : record,
        ),
      }))
      showNotice('Service visit updated')
    } else if (section.key === 'contracts') {
      const scheduledServices = createServiceSchedule(values)
      setRecords((current) => ({
        ...current,
        contracts: [values, ...current.contracts],
        services: [...scheduledServices, ...current.services],
      }))
      showNotice(`${section.title} record added with ${scheduledServices.length} scheduled visits`)
    } else {
      setRecords((current) => ({
        ...current,
        [section.key]: [values, ...current[section.key]],
      }))
      showNotice(`${section.title} record added`)
    }
    setRecordModal(null)
  }

  function handleNavigate(view) {
    setSelectedContractId('')
    setSelectedRecord(null)
    setActiveView(view)
  }

  const selectedContract = records.contracts.find((contract) => contract.contra_id === selectedContractId)
  const selectedCustomer = selectedContract
    ? records.customers.find((customer) => customer.customer_id === selectedContract.cust_id)
    : null
  const selectedProducts = selectedContract
    ? records.products.filter((product) =>
      (selectedContract.units || []).some((unit) =>
        product.serial_no === unit.serial_number || product.model_no === unit.model_number,
      ) || product.serial_no === selectedContract.serial_number || product.model_no === selectedContract.model_number,
    )
    : []
  const selectedInstallations = selectedContract
    ? records.installations.filter((installation) => installation.customer_id === selectedContract.cust_id)
    : []
  const selectedServices = selectedContract
    ? records.services.filter((service) => service.contra_id === selectedContract.contra_id)
    : []

  return (
    <div className="app-shell">
      <TopNavigation
        activeView={activeView}
        onNavigate={handleNavigate}
        query={query}
        onQueryChange={setQuery}
        onCreate={() => {
          if (!activeSection) {
            setActiveView('Customer data')
            openRecordModal('customers')
          } else {
            openRecordModal(activeSection.key)
          }
        }}
      />
      <main className="page-content">
        {selectedContract ? (
          <ContractDetails
            contract={selectedContract}
            customer={selectedCustomer}
            products={selectedProducts}
            installations={selectedInstallations}
            services={selectedServices}
            onBack={() => setSelectedContractId('')}
            onEditService={(service) => openRecordModal('services', service)}
          />
        ) : activeView === 'Overview' ? (
          <Dashboard records={records} query={query} onNavigate={setActiveView} />
        ) : (
          <DataTable
            section={activeSection}
            rows={records[activeSection.key]}
            query={query}
            onCreate={() => openRecordModal(activeSection.key)}
            onSelectRecord={['customers', 'contracts', 'employees', 'installations'].includes(activeSection.key)
              ? (record) => setSelectedRecord({ section: activeSection, record })
              : undefined}
            onOpenContract={(contract) => setSelectedContractId(contract.contra_id)}
            onEditRecord={activeSection.key === 'services' ? (service) => openRecordModal('services', service) : undefined}
          />
        )}
      </main>
      {notice && <div className="toast" role="status">{notice}</div>}
      {recordModal && (
        <RecordModal
          section={workbookSections.find((section) => section.key === recordModal.sectionKey)}
          initialValues={recordModal.initialValues}
          onClose={() => setRecordModal(null)}
          onSubmit={handleSaveRecord}
        />
      )}
      {selectedRecord && (
        <RecordInfoModal
          section={selectedRecord.section}
          record={selectedRecord.record}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  )
}

export default App
