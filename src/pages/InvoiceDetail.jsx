import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useInvoices } from '../context/InvoiceContext'
import StatusBadge from '../components/StatusBadge'
import DeleteModal from '../components/DeleteModal'
import { formatDate, formatCurrency } from '../utils/helpers'

function BackArrow() {
  return (
    <svg width="7" height="10" viewBox="0 0 7 10" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 1L1.772 5.228 6 9.456" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default function InvoiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getInvoice, deleteInvoice, markAsPaid, openEditForm } = useInvoices()
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const invoice = getInvoice(id)

  if (!invoice) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
        <p style={{ color: 'var(--text-3)', marginBottom: 24, fontSize: 14 }}>Invoice not found.</p>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>Go Back</button>
      </div>
    )
  }

  const handleDelete = () => {
    deleteInvoice(id)
    navigate('/')
  }

  const {
    status, createdAt, paymentDue, description,
    clientName, clientEmail, clientAddress, senderAddress, items, total,
    paymentTerms
  } = invoice

  return (
    <div className="page page-enter">
      <button className="back-btn" onClick={() => navigate('/')} aria-label="Go back to invoice list">
        <BackArrow />
        Go back
      </button>

      {/* Status bar */}
      <div className="detail-status-bar" role="region" aria-label="Invoice status and actions">
        <span className="detail-status-label">Status</span>
        <StatusBadge status={status} />
        <div className="detail-status-actions" style={{ marginLeft: 'auto' }}>
          {status !== 'paid' && (
            <button
              className="btn btn-secondary"
              onClick={() => openEditForm(id)}
              aria-label={`Edit invoice ${id}`}
            >
              Edit
            </button>
          )}
          <button
            className="btn btn-danger"
            onClick={() => setShowDeleteModal(true)}
            aria-label={`Delete invoice ${id}`}
          >
            Delete
          </button>
          {status === 'pending' && (
            <button
              className="btn btn-success"
              onClick={() => markAsPaid(id)}
              aria-label={`Mark invoice ${id} as paid`}
            >
              Mark as Paid
            </button>
          )}
          {status === 'draft' && (
            <button
              className="btn btn-primary"
              onClick={() => markAsPaid(id)}
              aria-label={`Mark invoice ${id} as paid`}
            >
              Mark as Paid
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <article className="detail-body" aria-label={`Invoice ${id} details`}>
        <div className="detail-top">
          <div>
            <p className="detail-invoice-id"><span>#</span>{id}</p>
            <p className="detail-description">{description || '—'}</p>
          </div>
          <address className="sender-address address-lines" style={{ fontStyle: 'normal' }}>
            {senderAddress?.street}<br />
            {senderAddress?.city}<br />
            {senderAddress?.postCode}<br />
            {senderAddress?.country}
          </address>
        </div>

        <div className="detail-meta">
          <div className="meta-group">
            <p className="meta-label">Invoice Date</p>
            <p className="meta-value">{formatDate(createdAt)}</p>
          </div>
          <div className="meta-group">
            <p className="meta-label">Bill To</p>
            <p className="meta-value">{clientName}</p>
            <address className="address-lines" style={{ fontStyle: 'normal', marginTop: 6 }}>
              {clientAddress?.street}<br />
              {clientAddress?.city}<br />
              {clientAddress?.postCode}<br />
              {clientAddress?.country}
            </address>
          </div>
          <div className="meta-group">
            <p className="meta-label">Payment Due</p>
            <p className="meta-value">{formatDate(paymentDue)}</p>
            <div style={{ marginTop: 24 }}>
              <p className="meta-label">Sent To</p>
              <p className="meta-email">{clientEmail}</p>
            </div>
          </div>
        </div>

        {/* Items table */}
        <div className="items-table-wrap" role="region" aria-label="Invoice items">
          <div className="items-table-head" aria-hidden="true">
            <span>Item Name</span>
            <span style={{ textAlign: 'right' }}>QTY.</span>
            <span style={{ textAlign: 'right' }}>Price</span>
            <span style={{ textAlign: 'right' }}>Total</span>
          </div>

          <div className="items-table-body">
            {items?.map((item, i) => (
              <div key={i} className="item-row" role="row">
                <span className="item-name">{item.name}</span>
                <span className="item-qty">{item.quantity}</span>
                <span className="item-price">{formatCurrency(item.price)}</span>
                <span className="item-total">{formatCurrency(item.total)}</span>
              </div>
            ))}
          </div>

          <div className="items-table-footer" aria-label={`Invoice total: ${formatCurrency(total)}`}>
            <span className="footer-label">Amount Due</span>
            <span className="footer-total">{formatCurrency(total)}</span>
          </div>
        </div>
      </article>

      {/* Mobile action bar */}
      <div
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 0, left: 0, right: 0,
          background: 'var(--bg-card)',
          padding: '16px 24px',
          gap: 8,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
        }}
        className="mobile-actions"
        role="toolbar"
        aria-label="Invoice actions"
      >
        {status !== 'paid' && (
          <button className="btn btn-secondary" onClick={() => openEditForm(id)}>Edit</button>
        )}
        <button className="btn btn-danger" onClick={() => setShowDeleteModal(true)}>Delete</button>
        {(status === 'pending' || status === 'draft') && (
          <button className="btn btn-success" style={{ flex: 1 }} onClick={() => markAsPaid(id)}>
            Mark as Paid
          </button>
        )}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <DeleteModal
          invoiceId={id}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  )
}
