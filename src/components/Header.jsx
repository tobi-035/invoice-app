import { useTheme } from '../context/ThemeContext'

function SunIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M10 1.5V3M10 17v1.5M1.5 10H3M17 10h1.5M3.757 3.757l1.06 1.06M15.183 15.183l1.06 1.06M3.757 16.243l1.06-1.06M15.183 4.817l1.06-1.06" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.5 10.926A7.5 7.5 0 1 1 9.074 2.5a5.833 5.833 0 0 0 8.426 8.426Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default function Header() {
  const { theme, toggleTheme } = useTheme()

  return (
    <nav className="nav" role="navigation" aria-label="Main navigation">
      <div className="nav-logo" aria-label="Invoicify">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 13.5L13.5 17L18 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      <div className="nav-bottom">
        <div className="nav-divider" role="separator" />
        <button
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
        <div className="nav-avatar" aria-label="User avatar">AA</div>
      </div>
    </nav>
  )
}
