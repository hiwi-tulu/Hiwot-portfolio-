import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiLock } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'
import './AdminPages.css'

function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) return <Navigate to="/admin/dashboard" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    setError('')
    setIsSubmitting(true)
    try {
      await login(username.trim(), password)
      const returnPath = location.state?.from?.pathname
      navigate(returnPath?.startsWith('/admin') ? returnPath : '/admin/dashboard', {
        replace: true,
      })
    } catch (loginError) {
      setError(loginError.message || 'Login failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="admin-login-title">
        <Link className="admin-back-link" to="/">
          <FiArrowLeft aria-hidden="true" />
          Back to portfolio
        </Link>
        <span className="admin-auth-icon"><FiLock aria-hidden="true" /></span>
        <p className="admin-eyebrow">PORTFOLIO ADMINISTRATION</p>
        <h1 id="admin-login-title">Administrator login</h1>
        <p className="admin-auth-description">
          Sign in with the administrator account configured for this portfolio.
        </p>

        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Username</span>
            <input
              autoComplete="username"
              onChange={(event) => setUsername(event.target.value)}
              required
              value={username}
            />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <button className="admin-primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="admin-session-note">
          Your sign-in token remains in memory and is cleared when this page is refreshed.
        </p>
      </section>
    </main>
  )
}

export default AdminLoginPage
