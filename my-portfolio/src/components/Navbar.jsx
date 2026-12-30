import { FiMenu } from 'react-icons/fi'
import './Navbar.css'

function Navbar({ onMenuClick, pageTitle }) {
  const formattedDate = new Intl.DateTimeFormat('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date())

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button
          aria-label="Open navigation menu"
          className="menu-toggle"
          onClick={onMenuClick}
          type="button"
        >
          <FiMenu aria-hidden="true" />
        </button>
        <div>
          <p className="topbar-overline">WELCOME BACK</p>
          <h1 className="topbar-title">{pageTitle}</h1>
        </div>
      </div>
      <div className="topbar-meta">
        <span className="date-label">{formattedDate}</span>
        <span className="topbar-divider" />
        <span className="topbar-avatar" aria-hidden="true">HT</span>
      </div>
    </header>
  )
}

export default Navbar
