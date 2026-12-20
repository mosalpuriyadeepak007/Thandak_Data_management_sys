# Thandak CRM

A responsive CRM frontend for electronics and equipment teams. Its horizontal glass-style navigation follows the sheets and columns in `CRM data management sys.xlsx`: customer data, contracts, products, employees, installations, and service data.

## Run locally

```sh
npm install
npm run dev
```

## Available workflows

- Browse KPI summaries, contract-value and customer-growth charts, service status, and customer data from the overview.
- Open each workbook-aligned data area from the horizontal navigation.
- Search the visible records and add rows using the selected sheet's fields.
- Add multiple AC units to one contract or installation bill; each unit tracks its model and serial numbers (including separate indoor and outdoor details for installations).
- Open a contract from its ID to view customer, contract, service, product, installation, and note details.
- Warranty contracts schedule three evenly spaced services per contract year; AMC contracts schedule four. Each visit can be updated with its technician, assigned date, closure date, status, and notes.
- Use the responsive, horizontally scrollable navigation on smaller screens.

The app is organized into reusable components under `src/components/` and workbook-aligned schemas and sample records in `src/data/crmData.js`. Records currently use in-memory React state and do not persist between reloads; the sample records are illustrative and are not imported from the Excel file. A backend is needed for durable storage and production use.

## Checks

```sh
npm run lint
npm run build
```
