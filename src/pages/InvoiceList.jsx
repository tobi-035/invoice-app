import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useInvoices } from '../context/InvoiceContext'
import StatusBadge from '../components/StatusBadge'
import FilterDropdown from '../components/FilterDropdown'
import EmptyState from '../components/EmptyState'
import { formatDate, formatCurrency } from '../utils/helpers'

function ArrowRight() {
  return (
    <svg className="card-arrow" width="7" height="10" viewBox="0 0 7 10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1 1l4.228 4.228L1 9.456" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6.313 1.318v4.069h4.069v1.238H6.313v4.069H5.075V6.625H1.006V5.387h4.069V1.318h1.238z" fill="currentColor"/>
    </svg>
  )
}

export default function InvoiceList() {
  const { invoices, openCreateForm } = useInvoices()
  const [filters, setFilters] = useState([])

  const filtered = filters.length === 0
    ? invoices
    : invoices.filter(inv => filters.includes(inv.status))

  const countLabel = filtered.length === 0
    ? 'No invoices'
    : `${filtered.length} invoice${filtered.length !== 1 ? 's' : ''}`

  return (
    <div className="page page-enter">
      <div className="list-header">
        <div className="list-header-left">
          <h1>Invoices</h1>
          <p>{countLabel}</p>
        </div>
        <div className="list-controls">
          <FilterDropdown selected={filters} onChange={setFilters} />
          <button
            className="btn btn-primary btn-icon"
            onClick={openCreateForm}
            aria-label="Create new invoice"
          >
            <span className="btn-plus" aria-hidden="true"><PlusIcon /></span>
            <span>New{window.innerWidth > 480 ? ' Invoice' : ''}</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="invoice-list" role="list">
          {filtered.map(inv => (
            <li key={inv.id}>
              <Link
                to={`/invoice/${inv.id}`}
                className="invoice-card"
                aria-label={`Invoice ${inv.id}, ${inv.clientName}, ${formatCurrency(inv.total)}, ${inv.status}`}
              >
                <span className="invoice-id">
                  <span>#</span>{inv.id}
                </span>
                <span className="invoice-due">
                  Due {formatDate(inv.paymentDue)}
                </span>
                <span className="invoice-client">{inv.clientName}</span>
                <span className="invoice-amount">{formatCurrency(inv.total)}</span>
                <StatusBadge status={inv.status} />
                <ArrowRight />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
