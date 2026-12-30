import {
  FiBookOpen,
  FiBriefcase,
  FiFolder,
  FiHome,
  FiMail,
  FiUser,
  FiX,
} from 'react-icons/fi'
import { FaGithub, FaLinkedinIn } from 'react-icons/fa'
import ProfileImage from './ProfileImage.jsx'
import './Sidebar.css'

const navigation = [
  { id: 'home', label: 'Home', icon: FiHome },
  { id: 'about', label: 'About Me', icon: FiUser },
  { id: 'skills', label: 'Skills', icon: FiBriefcase },
  { id: 'projects', label: 'Projects', icon: FiFolder },
  { id: 'education', label: 'Education & Experience', icon: FiBookOpen },
  { id: 'contact', label: 'Contact', icon: FiMail },
]

function Sidebar({ activePage, isOpen, onClose, onNavigate }) {
  const handleNavigate = (pageId) => {
    onNavigate(pageId)
    onClose()
  }

  return (
    <>
      <button
        aria-label="Close navigation menu"
        className={`sidebar-backdrop${isOpen ? ' is-visible' : ''}`}
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        type="button"
      />
      <aside
        aria-label="Main sidebar"
        className={`sidebar${isOpen ? ' sidebar-open' : ''}`}
      >
        <div className="sidebar-brand">
          <span className="brand-mark" aria-hidden="true">HT</span>
          <span className="brand-name">PORTFOLIO<span>.</span></span>
          <button
            aria-label="Close navigation menu"
            className="sidebar-close"
            onClick={onClose}
            type="button"
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        <div className="profile-block">
          <div className="profile-avatar">
            <ProfileImage />
            <span className="profile-status" />
          </div>
          <h2 className="profile-name">Hiwot Tulu</h2>
          <p className="profile-title">Computer Science Graduated | Software Developer | Web Developer | Problem Solver</p>
        </div>

        <nav className="sidebar-navigation" aria-label="Portfolio sections">
          <p className="navigation-label">WORKSPACE</p>
          <ul>
            {navigation.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  aria-current={activePage === id ? 'page' : undefined}
                  className={`navigation-link${activePage === id ? ' active' : ''}`}
                  onClick={() => handleNavigate(id)}
                  type="button"
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                  {activePage === id && <span className="active-indicator" />}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <p className="navigation-label">LET&apos;S CONNECT</p>
          <div className="social-links">
            <span className="social-link" aria-hidden="true">
              <FaGithub aria-hidden="true" />
            </span>
            <span className="social-link" aria-hidden="true">
              <FaLinkedinIn aria-hidden="true" />
            </span>
            <span className="social-hint">Add your profile links</span>
          </div>
          <div className="sidebar-credit">
            <span className="credit-dot" />
            <span>Personal portfolio dashboard</span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
