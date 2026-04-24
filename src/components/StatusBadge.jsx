export default function StatusBadge({ status }) {
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : '--'
  return (
    <span className={`status-badge ${status || ''}`} aria-label={`Status: ${label}`}>
      {label}
    </span>
  )
}
