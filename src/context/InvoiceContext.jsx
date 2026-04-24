import { createContext, useContext, useState, useEffect } from 'react'
import { generateId, calculateDueDate } from '../utils/helpers'

const InvoiceContext = createContext()
const STORAGE_KEY = 'invoicify-data'

const SAMPLE_INVOICES = [
  {
    id: 'RT3080',
    status: 'pending',
    createdAt: '2021-08-18',
    paymentDue: '2021-09-19',
    paymentTerms: 30,
    description: 'Re: Brand identity design',
    clientName: 'Jensen Interfaces',
    clientEmail: 'jensenintefaces@email.co.uk',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '106 Kendell Street', city: 'Sharrington', postCode: 'NR24 5WQ', country: 'United Kingdom' },
    items: [
      { name: 'Brand Guidelines', quantity: 1, price: 1800.90, total: 1800.90 },
    ],
    total: 1800.90,
  },
  {
    id: 'XM9141',
    status: 'pending',
    createdAt: '2021-08-21',
    paymentDue: '2021-09-20',
    paymentTerms: 30,
    description: 'Graphic Design',
    clientName: 'Sharp Studios',
    clientEmail: 'sharpstudios@email.co.uk',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '63 Warwick Road', city: 'Carlisle', postCode: 'CA20 2TN', country: 'United Kingdom' },
    items: [
      { name: 'Banner Design', quantity: 1, price: 156.00, total: 156.00 },
      { name: 'Email Design', quantity: 2, price: 200.00, total: 400.00 },
    ],
    total: 556.00,
  },
  {
    id: 'RG0314',
    status: 'paid',
    createdAt: '2021-09-24',
    paymentDue: '2021-10-01',
    paymentTerms: 7,
    description: 'Website Redesign',
    clientName: 'Paul Speirs-Morrow',
    clientEmail: 'paul.seirsmorrow@abshireart.com',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '3 Moulton Gardens', city: 'Workington', postCode: 'CA14 4SY', country: 'United Kingdom' },
    items: [
      { name: 'Front End Development', quantity: 6, price: 1695.00, total: 10170.00 },
      { name: 'UX Research', quantity: 4, price: 475.50, total: 1902.00 },
      { name: 'Content Writing', quantity: 10, price: 192.33, total: 1923.30 },
    ],
    total: 13995.30,
  },
  {
    id: 'FV2353',
    status: 'paid',
    createdAt: '2021-08-20',
    paymentDue: '2021-08-20',
    paymentTerms: 1,
    description: 'Logo Refresh',
    clientName: 'Lumb Media',
    clientEmail: 'lumb.media@email.co.uk',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '280 Kyle Street', city: 'Leeds', postCode: 'LS1 1BA', country: 'United Kingdom' },
    items: [
      { name: 'Logo Design', quantity: 3, price: 634.01, total: 1902.04 },
      { name: 'Brand Sheet', quantity: 2, price: 600.00, total: 1200.00 },
    ],
    total: 3102.04,
  },
  {
    id: 'BT2701',
    status: 'draft',
    createdAt: '2021-08-24',
    paymentDue: '2021-08-31',
    paymentTerms: 7,
    description: 'Motion Graphics Package',
    clientName: 'Heather Marks',
    clientEmail: 'heather.marks@gmail.com',
    senderAddress: { street: '19 Union Terrace', city: 'London', postCode: 'E1 3EZ', country: 'United Kingdom' },
    clientAddress: { street: '9 Pendle Place', city: 'Leeds', postCode: 'LS6 2RA', country: 'United Kingdom' },
    items: [
      { name: 'Motion Graphics', quantity: 1, price: 3102.00, total: 3102.00 },
    ],
    total: 3102.00,
  },
]

export function InvoiceProvider({ children }) {
  const [invoices, setInvoices] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : SAMPLE_INVOICES
    } catch {
      return SAMPLE_INVOICES
    }
  })

  const [formState, setFormState] = useState({
    isOpen: false,
    mode: 'create', // 'create' | 'edit'
    editingId: null,
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices))
  }, [invoices])

  const openCreateForm = () => setFormState({ isOpen: true, mode: 'create', editingId: null })
  const openEditForm = (id) => setFormState({ isOpen: true, mode: 'edit', editingId: id })
  const closeForm = () => setFormState(prev => ({ ...prev, isOpen: false }))

  const createInvoice = (data, isDraft = false) => {
    const id = generateId()
    const newInvoice = {
      ...data,
      id,
      status: isDraft ? 'draft' : 'pending',
      paymentDue: calculateDueDate(data.createdAt, data.paymentTerms),
      total: data.items.reduce((s, item) => s + (item.total || 0), 0),
    }
    setInvoices(prev => [newInvoice, ...prev])
    return id
  }

  const updateInvoice = (id, data, isDraft = false) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id !== id) return inv
      const newStatus = isDraft ? 'draft' : (inv.status === 'draft' ? 'pending' : inv.status)
      return {
        ...inv,
        ...data,
        status: newStatus,
        paymentDue: calculateDueDate(data.createdAt, data.paymentTerms),
        total: data.items.reduce((s, item) => s + (item.total || 0), 0),
      }
    }))
  }

  const deleteInvoice = (id) => setInvoices(prev => prev.filter(inv => inv.id !== id))

  const markAsPaid = (id) => setInvoices(prev =>
    prev.map(inv => inv.id === id ? { ...inv, status: 'paid' } : inv)
  )

  const getInvoice = (id) => invoices.find(inv => inv.id === id)

  return (
    <InvoiceContext.Provider value={{
      invoices,
      formState,
      openCreateForm,
      openEditForm,
      closeForm,
      createInvoice,
      updateInvoice,
      deleteInvoice,
      markAsPaid,
      getInvoice,
    }}>
      {children}
    </InvoiceContext.Provider>
  )
}

export const useInvoices = () => useContext(InvoiceContext)
