export const workbookSections = [
  {
    title: 'Customer data',
    key: 'customers',
    description: 'Customer contacts and locations from the workbook.',
    columns: ['customer_id', 'name', 'address', 'mobile no.', 'email', 'area', 'city', 'customer_added_date'],
  },
  {
    title: 'Contract details',
    key: 'contracts',
    description: 'Equipment contracts, coverage dates, and payment status.',
    columns: ['contra_id', 'cust_id', 'model_number', 'serial_number', 'qty', 'Contra_type', 'contra_start_date', 'contra_end_date', 'notes', 'Amount', 'payment_status'],
  },
  {
    title: 'Product details',
    key: 'products',
    description: 'Product models and serial numbers.',
    columns: ['product_type', 'Brand', 'model_no', 'serial_no'],
  },
  {
    title: 'Employee data',
    key: 'employees',
    description: 'Employee contact details and team types.',
    columns: ['employee_id', 'name', 'address', 'mobile no.', 'email', 'area', 'city', 'employee_type'],
  },
  {
    title: 'Installation data',
    key: 'installations',
    description: 'Delivered equipment, installation dates, and bill details.',
    columns: ['customer_id', 'Customer_name', 'delivery_date', 'product_type', 'IDU_model_no.', 'IDU_Serial_no.', 'ODU_Serial_no.', 'ODU_model_no.', 'bill_no.', 'bill_date'],
  },
  {
    title: 'Service data',
    key: 'services',
    description: 'Scheduled contract visits, assignment, and completion details.',
    columns: ['service_id', 'contra_id', 'contra_type', 'service_priod', 'scheduled_date', 'technician', 'assigned_on', 'closed_on', 'status', 'notes'],
  },
]

function parseDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

function formatDate(date) {
  return date.toISOString().slice(0, 10)
}

function getServiceCount(contractType) {
  const normalizedType = contractType.trim().toLowerCase()
  if (normalizedType === 'warranty') return 3
  if (normalizedType === 'amc') return 4
  return 0
}

export function createServiceSchedule(contract) {
  const serviceCount = getServiceCount(contract.Contra_type || '')
  if (!serviceCount) return []

  const contractStart = parseDate(contract.contra_start_date)
  const contractEnd = parseDate(contract.contra_end_date)
  const visits = []
  let periodStart = contractStart
  let visitNumber = 1

  while (periodStart < contractEnd) {
    const anniversary = new Date(Date.UTC(
      periodStart.getUTCFullYear() + 1,
      periodStart.getUTCMonth(),
      periodStart.getUTCDate(),
    ))
    const periodEnd = anniversary < contractEnd ? anniversary : contractEnd
    const periodLength = periodEnd.getTime() - periodStart.getTime()
    const annualLength = anniversary.getTime() - periodStart.getTime()
    const visitsThisPeriod = Math.ceil(serviceCount * periodLength / annualLength)

    for (let visitInYear = 1; visitInYear <= visitsThisPeriod; visitInYear += 1) {
      const scheduledDate = new Date(
        periodStart.getTime() + Math.round(periodLength * visitInYear / visitsThisPeriod),
      )
      visits.push({
        service_id: `${contract.contra_id}-S${String(visitNumber).padStart(2, '0')}`,
        contra_id: contract.contra_id,
        contra_type: contract.Contra_type,
        service_priod: `Visit ${visitInYear} of ${visitsThisPeriod}`,
        scheduled_date: formatDate(scheduledDate),
        technician: '',
        assigned_on: '',
        closed_on: '',
        status: 'Scheduled',
        notes: '',
      })
      visitNumber += 1
    }

    periodStart = periodEnd
  }

  return visits
}

const initialContracts = [
  { contra_id: 'C-001', cust_id: 'CUS-001', model_number: 'MSY-GK18', serial_number: 'SN-10001', qty: '1', Contra_type: 'Warranty', contra_start_date: '2025-10-15', contra_end_date: '2026-10-14', notes: 'Annual product warranty', Amount: '24000', payment_status: 'Paid' },
  { contra_id: 'C-002', cust_id: 'CUS-002', model_number: 'MSY-GK12', serial_number: 'SN-10002', qty: '2', Contra_type: 'AMC', contra_start_date: '2025-11-05', contra_end_date: '2026-11-04', notes: 'Quarterly maintenance visits', Amount: '18000', payment_status: 'Pending' },
]

export const initialRecords = {
  customers: [
    { 'customer_id': 'CUS-001', name: 'Aarav Sharma', address: 'Central Market', 'mobile no.': '00000 00001', email: 'aarav@example.com', area: 'Sector 4', city: 'Jaipur', customer_added_date: '2025-10-12' },
    { 'customer_id': 'CUS-002', name: 'Meera Patel', address: 'Lake View Road', 'mobile no.': '00000 00002', email: 'meera@example.com', area: 'Green Park', city: 'Jaipur', customer_added_date: '2025-11-03' },
    { 'customer_id': 'CUS-003', name: 'Dev Malhotra', address: 'Industrial Estate', 'mobile no.': '00000 00003', email: 'dev@example.com', area: 'Phase 2', city: 'Ajmer', customer_added_date: '2025-11-21' },
  ],
  contracts: initialContracts,
  products: [
    { product_type: 'Split', Brand: 'MIT', model_no: 'MSY-GK18', serial_no: 'SN-10001' },
    { product_type: 'VRF', Brand: 'MIT', model_no: 'MSY-GK12', serial_no: 'SN-10002' },
    { product_type: 'Cassette', Brand: 'MIT', model_no: 'CAS-180', serial_no: 'SN-10003' },
  ],
  employees: [
    { employee_id: 'EMP-001', name: 'Kabir Singh', address: 'North Avenue', 'mobile no.': '00000 00011', email: 'kabir@example.com', area: 'Sector 2', city: 'Jaipur', employee_type: 'Technician' },
    { employee_id: 'EMP-002', name: 'Anaya Verma', address: 'Hill Street', 'mobile no.': '00000 00012', email: 'anaya@example.com', area: 'Old Town', city: 'Ajmer', employee_type: 'Support' },
  ],
  installations: [
    { customer_id: 'CUS-001', Customer_name: 'Aarav Sharma', delivery_date: '2025-10-15', product_type: 'Split', 'IDU_model_no.': 'MSY-GK18', 'IDU_Serial_no.': 'IDU-1001', 'ODU_Serial_no.': 'ODU-1001', 'ODU_model_no.': 'MUY-GK18', 'bill_no.': 'B-001', 'bill_date': '2025-10-12' },
    { customer_id: 'CUS-002', Customer_name: 'Meera Patel', delivery_date: '2025-11-05', product_type: 'VRF', 'IDU_model_no.': 'MSY-GK12', 'IDU_Serial_no.': 'IDU-1002', 'ODU_Serial_no.': 'ODU-1002', 'ODU_model_no.': 'VRF-220', 'bill_no.': 'B-002', 'bill_date': '2025-11-03' },
  ],
  services: initialContracts.flatMap((contract) => createServiceSchedule(contract)),
}
