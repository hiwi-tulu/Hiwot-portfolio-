import { useEffect, useState } from 'react'
import Navbar from './Navbar.jsx'
import Sidebar from './Sidebar.jsx'
import './MainLayout.css'

function MainLayout({ activePage, children, onNavigate, pageTitle }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsSidebarOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNavigate={onNavigate}
      />
      <div className="main-column">
        <Navbar
          onMenuClick={() => setIsSidebarOpen((open) => !open)}
          pageTitle={pageTitle}
        />
        <main className="main-content" id="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default MainLayout
