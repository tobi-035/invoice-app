import { useState, useEffect, useRef, useCallback } from 'react'
import { useInvoices } from '../context/InvoiceContext'
import { today, formatCurrency } from '../utils/helpers'

const defaultItem = { name: '', quantity: 1, price: 0, total: 0 }

const defaultForm = {
  senderStreet: '', senderCity: '', senderPostCode: '', senderCountry: '',
  clientName: '', clientEmail: '', clientStreet: '', clientCity: '',
  clientPostCode: '', clientCountry: '',
  createdAt: today(),
  paymentTerms: '30',
  description: '',
  items: [{ ...defaultItem }],
}

function TrashIcon() {
  return (
    <svg width="13" height="16" viewBox="0 0 13 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M8.47 0L9.28.812H13V2.44H0V.812h3.72L4.53 0H8.47zM1.624 15.188V4.064h9.752v11.124c0 .441-.183.864-.507 1.176-.324.312-.764.488-1.22.488H3.351c-.456 0-.896-.176-1.22-.488a1.636 1.636 0 0 1-.507-1.176z"/>
    </svg>
  )
}

function FormField({ label, error, children }) {
  return (
    <div className="form-field">
      <label>
        <span style={{ color: error ? 'var(--danger)' : undefined }}>{label}</span>
        {error && <span className="field-error">{error}</span>}
      </label>
      {children}
    </div>
  )
}

export default function InvoiceForm() {
  const { formState, closeForm, createInvoice, updateInvoice, getInvoice } = useInvoices()
  const { isOpen, mode, editingId } = formState

  const [form, setForm] = useState(defaultForm)
  const [errors, setErrors] = useState({})
  const firstInputRef = useRef(null)
  const panelRef = useRef(null)

  // Populate form when editing
  useEffect(() => {
    if (!isOpen) return
    if (mode === 'edit' && editingId) {
      const inv = getInvoice(editingId)
      if (inv) {
        setForm({
          senderStreet: inv.senderAddress?.street || '',
          senderCity: inv.senderAddress?.city || '',
          senderPostCode: inv.senderAddress?.postCode || '',
          senderCountry: inv.senderAddress?.country || '',
          clientName: inv.clientName || '',
          clientEmail: inv.clientEmail || '',
          clientStreet: inv.clientAddress?.street || '',
          clientCity: inv.clientAddress?.city || '',
          clientPostCode: inv.clientAddress?.postCode || '',
          clientCountry: inv.clientAddress?.country || '',
          createdAt: inv.createdAt || today(),
          paymentTerms: String(inv.paymentTerms || '30'),
          description: inv.description || '',
          items: inv.items?.length ? inv.items.map(i => ({ ...i })) : [{ ...defaultItem }],
        })
      }
    } else {
      setForm({ ...defaultForm, createdAt: today(), items: [{ ...defaultItem }] })
    }
    setErrors({})
  }, [isOpen, mode, editingId])

  // Focus first input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => firstInputRef.current?.focus(), 350)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // ESC key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && isOpen) closeForm() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, closeForm])

  const set = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const setItem = (idx, field, rawValue) => {
    setForm(prev => {
      const items = prev.items.map((item, i) => {
        if (i !== idx) return item
        const updated = { ...item, [field]: rawValue }
        const qty = field === 'quantity' ? parseFloat(rawValue) || 0 : parseFloat(item.quantity) || 0
        const price = field === 'price' ? parseFloat(rawValue) || 0 : parseFloat(item.price) || 0
        updated.total = qty * price
        return updated
      })
      return { ...prev, items }
    })
    const key = `item_${idx}_${field}`
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }))
  }

  const addItem = () => {
    setForm(prev => ({ ...prev, items: [...prev.items, { ...defaultItem }] }))
    if (errors.items) setErrors(prev => ({ ...prev, items: '' }))
  }

  const removeItem = (idx) => {
    setForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))
  }

  const validate = (isDraft) => {
    if (isDraft) return true
    const e = {}
    const req = (f, label) => { if (!form[f]?.trim()) e[f] = "can't be empty" }
    req('senderStreet'); req('senderCity'); req('senderPostCode'); req('senderCountry')
    req('clientName'); req('clientStreet'); req('clientCity'); req('clientPostCode'); req('clientCountry')
    req('description')
    if (!form.clientEmail?.trim()) {
      e.clientEmail = "can't be empty"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientEmail)) {
      e.clientEmail = 'invalid email'
    }
    if (form.items.length === 0) {
      e.items = 'An item must be added'
    } else {
      form.items.forEach((item, i) => {
        if (!item.name?.trim()) e[`item_${i}_name`] = "can't be empty"
        if (!item.quantity || parseFloat(item.quantity) <= 0) e[`item_${i}_quantity`] = 'must be > 0'
        if (parseFloat(item.price) < 0) e[`item_${i}_price`] = 'must be ≥ 0'
      })
    }
    setErrors(e)
    if (Object.keys(e).length > 0) {
      // Scroll to first error
      setTimeout(() => {
        const el = panelRef.current?.querySelector('.error, [aria-invalid="true"]')
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 50)
    }
    return Object.keys(e).length === 0
  }

  const buildData = () => ({
    senderAddress: {
      street: form.senderStreet, city: form.senderCity,
      postCode: form.senderPostCode, country: form.senderCountry,
    },
    clientName: form.clientName,
    clientEmail: form.clientEmail,
    clientAddress: {
      street: form.clientStreet, city: form.clientCity,
      postCode: form.clientPostCode, country: form.clientCountry,
    },
    createdAt: form.createdAt,
    paymentTerms: parseInt(form.paymentTerms),
    description: form.description,
    items: form.items.map(item => ({
      name: item.name,
      quantity: parseFloat(item.quantity) || 0,
      price: parseFloat(item.price) || 0,
      total: (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0),
    })),
  })

  const handleDraft = () => {
    if (mode === 'create') createInvoice(buildData(), true)
    else updateInvoice(editingId, buildData(), true)
    closeForm()
  }

  const handleSend = () => {
    if (!validate(false)) return
    if (mode === 'create') createInvoice(buildData(), false)
    else updateInvoice(editingId, buildData(), false)
    closeForm()
  }

  const handleDiscard = () => {
    closeForm()
  }

  const editingInvoice = editingId ? getInvoice(editingId) : null
  const isDraftEdit = editingInvoice?.status === 'draft'
  const showDraftBtn = mode === 'create' || isDraftEdit
  const errorCount = Object.keys(errors).length

  return (
    <div className={`form-overlay${isOpen ? ' open' : ''}`} aria-hidden={!isOpen}>
      <div
        className="form-backdrop"
        onClick={closeForm}
        aria-hidden="true"
      />
      <div
        className="form-panel"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'create' ? 'New Invoice' : `Edit Invoice #${editingId}`}
        ref={panelRef}
      >
        <div className="form-scroll">
          <h1 className="form-title">
            {mode === 'create'
              ? 'New Invoice'
              : <><span>#</span>{editingId}</>
            }
          </h1>

          {/* Bill From */}
          <p className="form-section-label">Bill From</p>
          <div className="form-grid" style={{ marginBottom: 20 }}>
            <FormField label="Street Address" error={errors.senderStreet}>
              <input
                ref={firstInputRef}
                type="text"
                value={form.senderStreet}
                onChange={e => set('senderStreet', e.target.value)}
                className={errors.senderStreet ? 'error' : ''}
                aria-invalid={!!errors.senderStreet}
                aria-describedby={errors.senderStreet ? 'err-senderStreet' : undefined}
              />
            </FormField>
          </div>
          <div className="form-grid form-grid-3" style={{ marginBottom: 32 }}>
            <FormField label="City" error={errors.senderCity}>
              <input
                type="text"
                value={form.senderCity}
                onChange={e => set('senderCity', e.target.value)}
                className={errors.senderCity ? 'error' : ''}
                aria-invalid={!!errors.senderCity}
              />
            </FormField>
            <FormField label="Post Code" error={errors.senderPostCode}>
              <input
                type="text"
                value={form.senderPostCode}
                onChange={e => set('senderPostCode', e.target.value)}
                className={errors.senderPostCode ? 'error' : ''}
                aria-invalid={!!errors.senderPostCode}
              />
            </FormField>
            <FormField label="Country" error={errors.senderCountry}>
              <input
                type="text"
                value={form.senderCountry}
                onChange={e => set('senderCountry', e.target.value)}
                className={errors.senderCountry ? 'error' : ''}
                aria-invalid={!!errors.senderCountry}
              />
            </FormField>
          </div>

          {/* Bill To */}
          <p className="form-section-label">Bill To</p>
          <div className="form-grid" style={{ marginBottom: 20 }}>
            <FormField label="Client's Name" error={errors.clientName}>
              <input
                type="text"
                value={form.clientName}
                onChange={e => set('clientName', e.target.value)}
                className={errors.clientName ? 'error' : ''}
                aria-invalid={!!errors.clientName}
              />
            </FormField>
            <FormField label="Client's Email" error={errors.clientEmail}>
              <input
                type="email"
                value={form.clientEmail}
                onChange={e => set('clientEmail', e.target.value)}
                placeholder="e.g. email@example.com"
                className={errors.clientEmail ? 'error' : ''}
                aria-invalid={!!errors.clientEmail}
              />
            </FormField>
            <FormField label="Street Address" error={errors.clientStreet}>
              <input
                type="text"
                value={form.clientStreet}
                onChange={e => set('clientStreet', e.target.value)}
                className={errors.clientStreet ? 'error' : ''}
                aria-invalid={!!errors.clientStreet}
              />
            </FormField>
          </div>
          <div className="form-grid form-grid-3" style={{ marginBottom: 32 }}>
            <FormField label="City" error={errors.clientCity}>
              <input
                type="text"
                value={form.clientCity}
                onChange={e => set('clientCity', e.target.value)}
                className={errors.clientCity ? 'error' : ''}
                aria-invalid={!!errors.clientCity}
              />
            </FormField>
            <FormField label="Post Code" error={errors.clientPostCode}>
              <input
                type="text"
                value={form.clientPostCode}
                onChange={e => set('clientPostCode', e.target.value)}
                className={errors.clientPostCode ? 'error' : ''}
                aria-invalid={!!errors.clientPostCode}
              />
            </FormField>
            <FormField label="Country" error={errors.clientCountry}>
              <input
                type="text"
                value={form.clientCountry}
                onChange={e => set('clientCountry', e.target.value)}
                className={errors.clientCountry ? 'error' : ''}
                aria-invalid={!!errors.clientCountry}
              />
            </FormField>
          </div>

          {/* Dates & Terms */}
          <div className="form-grid form-grid-2" style={{ marginBottom: 20 }}>
            <FormField label="Invoice Date">
              <input
                type="date"
                value={form.createdAt}
                onChange={e => set('createdAt', e.target.value)}
              />
            </FormField>
            <FormField label="Payment Terms">
              <div className="select-wrap">
                <select
                  value={form.paymentTerms}
                  onChange={e => set('paymentTerms', e.target.value)}
                  style={{ paddingRight: 36 }}
                >
                  <option value="1">Net 1 Day</option>
                  <option value="7">Net 7 Days</option>
                  <option value="14">Net 14 Days</option>
                  <option value="30">Net 30 Days</option>
                </select>
              </div>
            </FormField>
          </div>
          <div className="form-grid" style={{ marginBottom: 40 }}>
            <FormField label="Project Description" error={errors.description}>
              <input
                type="text"
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="e.g. Graphic Design Service"
                className={errors.description ? 'error' : ''}
                aria-invalid={!!errors.description}
              />
            </FormField>
          </div>

          {/* Item List */}
          <p style={{ fontSize: 16, fontWeight: 800, color: '#777F98', marginBottom: 16 }}>Item List</p>

          <div className="form-items-header" aria-hidden="true">
            <span>Item Name</span>
            <span>Qty.</span>
            <span>Price</span>
            <span>Total</span>
            <span />
          </div>

          {form.items.map((item, idx) => (
            <div className="form-item-row" key={idx} role="group" aria-label={`Item ${idx + 1}`}>
              {/* Name */}
              <div className="form-field item-field-name" style={{ gap: 4 }}>
                {errors[`item_${idx}_name`] && (
                  <span className="field-error" style={{ fontSize: 9, marginBottom: 2 }}>{errors[`item_${idx}_name`]}</span>
                )}
                <input
                  type="text"
                  value={item.name}
                  onChange={e => setItem(idx, 'name', e.target.value)}
                  placeholder="Item name"
                  className={errors[`item_${idx}_name`] ? 'error' : ''}
                  aria-label={`Item ${idx + 1} name`}
                  aria-invalid={!!errors[`item_${idx}_name`]}
                />
              </div>
              {/* Qty */}
              <div className="form-field item-field-qty" style={{ gap: 4 }}>
                {errors[`item_${idx}_quantity`] && (
                  <span className="field-error" style={{ fontSize: 9, marginBottom: 2 }}>{errors[`item_${idx}_quantity`]}</span>
                )}
                <input
                  type="number"
                  value={item.quantity}
                  onChange={e => setItem(idx, 'quantity', e.target.value)}
                  min="1"
                  style={{ textAlign: 'center' }}
                  className={errors[`item_${idx}_quantity`] ? 'error' : ''}
                  aria-label={`Item ${idx + 1} quantity`}
                />
              </div>
              {/* Price */}
              <div className="form-field item-field-price" style={{ gap: 4 }}>
                {errors[`item_${idx}_price`] && (
                  <span className="field-error" style={{ fontSize: 9, marginBottom: 2 }}>{errors[`item_${idx}_price`]}</span>
                )}
                <input
                  type="number"
                  value={item.price}
                  onChange={e => setItem(idx, 'price', e.target.value)}
                  min="0"
                  step="0.01"
                  className={errors[`item_${idx}_price`] ? 'error' : ''}
                  aria-label={`Item ${idx + 1} price`}
                />
              </div>
              {/* Total */}
              <div className="item-total-display item-field-total" aria-label={`Item ${idx + 1} total`}>
                {formatCurrency(item.total)}
              </div>
              {/* Delete */}
              <button
                type="button"
                className="item-delete-btn item-field-del"
                onClick={() => removeItem(idx)}
                aria-label={`Remove item ${idx + 1}`}
              >
                <TrashIcon />
              </button>
            </div>
          ))}

          <button type="button" className="btn-add-item" onClick={addItem}>
            + Add New Item
          </button>

          {/* Error summary */}
          {errorCount > 0 && (
            <div className="form-error-banner" role="alert" aria-live="polite">
              {errors.items && <span>— {errors.items}</span>}
              {Object.values(errors).some(e => e && e !== errors.items) && (
                <span>— All fields must be filled in</span>
              )}
            </div>
          )}
        </div>

        {/* Footer buttons */}
        <div className="form-footer">
          {mode === 'create' ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={handleDiscard}>
                Discard
              </button>
              <span className="spacer" />
              {showDraftBtn && (
                <button type="button" className="btn btn-dark" onClick={handleDraft}>
                  Save as Draft
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={handleSend}>
                Save &amp; Send
              </button>
            </>
          ) : (
            <>
              <span className="spacer" />
              <button type="button" className="btn btn-secondary" onClick={handleDiscard}>
                Cancel
              </button>
              {isDraftEdit && (
                <button type="button" className="btn btn-dark" onClick={handleDraft}>
                  Save as Draft
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={handleSend}>
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
