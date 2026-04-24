export default function EmptyState() {
  return (
    <div className="empty-state" role="status" aria-label="No invoices found">
      <svg width="192" height="200" viewBox="0 0 192 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="96" cy="192" rx="48" ry="8" fill="var(--border)" opacity="0.5"/>
        <rect x="32" y="24" width="128" height="148" rx="16" fill="var(--bg-card)"/>
        <rect x="48" y="48" width="80" height="8" rx="4" fill="var(--accent)" opacity="0.3"/>
        <rect x="48" y="64" width="56" height="6" rx="3" fill="var(--border)"/>
        <rect x="48" y="80" width="96" height="1" rx="0.5" fill="var(--border)"/>
        <rect x="48" y="96" width="64" height="6" rx="3" fill="var(--border)"/>
        <rect x="48" y="108" width="40" height="6" rx="3" fill="var(--border)"/>
        <rect x="48" y="128" width="80" height="1" rx="0.5" fill="var(--border)"/>
        <rect x="48" y="140" width="48" height="8" rx="4" fill="var(--accent)" opacity="0.2"/>
        <circle cx="148" cy="52" r="20" fill="#EC5757" opacity="0.15"/>
        <path d="M141 52h14M148 45v14" stroke="#EC5757" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
      <h2>No invoices here</h2>
      <p>Create an invoice by clicking the New Invoice button and get started.</p>
    </div>
  )
}
