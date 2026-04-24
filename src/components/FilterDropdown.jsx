import { useState, useRef, useEffect } from 'react'

const STATUSES = ['draft', 'pending', 'paid']

export default function FilterDropdown({ selected, onChange }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const handleClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [])

  const toggle = (status) => {
    const next = selected.includes(status)
      ? selected.filter(s => s !== status)
      : [...selected, status]
    onChange(next)
  }

  return (
    <div className="filter-wrap" ref={wrapRef}>
      <button
        className={`filter-btn${open ? ' open' : ''}`}
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span>Filter{selected.length > 0 ? ` (${selected.length})` : ''}</span>
        <svg width="11" height="7" viewBox="0 0 11 7" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1 1l4.228 4.228L9.456 1" stroke="#7C5DFA" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>

      {open && (
        <div className="filter-dropdown" role="listbox" aria-label="Filter by status">
          {STATUSES.map(status => (
            <label key={status} className="filter-option" role="option" aria-selected={selected.includes(status)}>
              <input
                type="checkbox"
                checked={selected.includes(status)}
                onChange={() => toggle(status)}
                aria-label={`Filter by ${status}`}
              />
              <span style={{ textTransform: 'capitalize' }}>{status}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
