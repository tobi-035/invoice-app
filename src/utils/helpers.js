export function generateId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const letters = chars[Math.floor(Math.random() * 26)] + chars[Math.floor(Math.random() * 26)]
  const numbers = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return letters + numbers
}

export function formatDate(dateStr) {
  if (!dateStr) return '--'
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount || 0)
}

export function calculateDueDate(dateStr, paymentTerms) {
  if (!dateStr || !paymentTerms) return ''
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + parseInt(paymentTerms))
  return date.toISOString().split('T')[0]
}

export function today() {
  return new Date().toISOString().split('T')[0]
}
