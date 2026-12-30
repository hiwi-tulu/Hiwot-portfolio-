import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { FiMail, FiRefreshCw, FiX } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'
import {
  fetchContactMessages,
  updateContactMessageStatus,
} from '../services/contactMessageService.js'
import './AdminPages.css'
import './AdminContactMessagesPage.css'

const PAGE_SIZE = 50

function formatReceivedDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function AdminContactMessagesPage() {
  const { admin, authenticatedRequest, isAuthenticated, logout } = useAuth()
  const [messages, setMessages] = useState([])
  const [total, setTotal] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)
  const [offset, setOffset] = useState(0)
  const [selectedMessageId, setSelectedMessageId] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [updatingMessageId, setUpdatingMessageId] = useState(null)
  const [error, setError] = useState('')

  const loadMessages = useCallback(async (nextOffset = 0) => {
    setIsLoading(true)
    setError('')
    try {
      const result = await fetchContactMessages(authenticatedRequest, {
        limit: PAGE_SIZE,
        offset: nextOffset,
      })
      setMessages(result.items)
      setTotal(result.total)
      setUnreadCount(result.unread_count)
      setOffset(nextOffset)
    } catch (loadError) {
      setError(loadError.message || 'Could not load contact messages.')
    } finally {
      setIsLoading(false)
    }
  }, [authenticatedRequest])

  useEffect(() => {
    let active = true
    fetchContactMessages(authenticatedRequest, { limit: PAGE_SIZE, offset: 0 })
      .then((result) => {
        if (!active) return
        setMessages(result.items)
        setTotal(result.total)
        setUnreadCount(result.unread_count)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load contact messages.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [authenticatedRequest])

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  const selectedMessage = messages.find((message) => message.id === selectedMessageId)

  const handleMarkRead = async (message) => {
    setUpdatingMessageId(message.id)
    setError('')
    try {
      const updatedMessage = await updateContactMessageStatus(
        message.id,
        'read',
        authenticatedRequest,
      )
      setMessages((currentMessages) => currentMessages.map((currentMessage) => (
        currentMessage.id === updatedMessage.id ? updatedMessage : currentMessage
      )))
      await loadMessages(offset)
    } catch (updateError) {
      setError(updateError.message || 'The message status could not be updated.')
    } finally {
      setUpdatingMessageId(null)
    }
  }

  return (
    <main className="admin-dashboard-page">
      <header className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">PORTFOLIO ADMINISTRATION</p>
          <h1>Contact messages</h1>
          <p className="admin-dashboard-identity">
            Signed in as <strong>{admin.username}</strong> · {admin.email}
          </p>
        </div>
        <div className="admin-header-actions">
          <Link className="admin-secondary-button" to="/admin/dashboard">Projects</Link>
          <Link className="admin-secondary-button" to="/admin/certificates">Certificates</Link>
          <Link className="admin-secondary-button" to="/">View portfolio</Link>
          <button className="admin-secondary-button" onClick={logout} type="button">
            Sign out
          </button>
        </div>
      </header>

      <section className="admin-message-stats" aria-label="Message counts">
        <article className="admin-panel admin-message-stat">
          <span>Total messages</span>
          <strong>{total}</strong>
        </article>
        <article className="admin-panel admin-message-stat">
          <span>Unread messages</span>
          <strong>{unreadCount}</strong>
        </article>
      </section>

      <section className="admin-panel" aria-labelledby="admin-messages-title">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">INBOX</p>
            <h2 id="admin-messages-title">Messages from your contact form</h2>
          </div>
          <button
            className="admin-secondary-button"
            disabled={isLoading}
            onClick={() => void loadMessages(offset)}
            type="button"
          >
            <FiRefreshCw aria-hidden="true" />
            Refresh
          </button>
        </div>

        {error && <p className="admin-form-error admin-message-error" role="alert">{error}</p>}
        {isLoading ? (
          <p className="admin-list-state" role="status">Loading messages…</p>
        ) : error && messages.length === 0 ? null : messages.length === 0 ? (
          <p className="admin-list-state">No contact messages have been received yet.</p>
        ) : (
          <>
            <div className="admin-message-table-wrap">
              <table className="admin-message-table">
                <thead>
                  <tr>
                    <th scope="col">Sender</th>
                    <th scope="col">Subject</th>
                    <th scope="col">Message preview</th>
                    <th scope="col">Received</th>
                    <th scope="col">Status</th>
                    <th scope="col"><span className="visually-hidden">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((message) => (
                    <tr key={message.id}>
                      <td>
                        <strong>{message.name}</strong>
                        <a className="admin-message-email" href={`mailto:${message.email}`}>
                          {message.email}
                        </a>
                      </td>
                      <td>{message.subject || '—'}</td>
                      <td className="admin-message-preview">{message.message}</td>
                      <td>{formatReceivedDate(message.created_at)}</td>
                      <td>
                        <span className={`admin-message-status${message.status === 'unread' ? ' is-unread' : ''}`}>
                          {message.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="admin-secondary-button admin-message-view"
                          onClick={() => setSelectedMessageId(message.id)}
                          type="button"
                        >
                          View message
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {total > PAGE_SIZE && (
              <nav className="admin-message-pagination" aria-label="Message pages">
                <button
                  className="admin-secondary-button"
                  disabled={isLoading || offset === 0}
                  onClick={() => void loadMessages(Math.max(0, offset - PAGE_SIZE))}
                  type="button"
                >
                  Previous
                </button>
                <span>
                  {offset + 1}–{Math.min(offset + messages.length, total)} of {total}
                </span>
                <button
                  className="admin-secondary-button"
                  disabled={isLoading || offset + PAGE_SIZE >= total}
                  onClick={() => void loadMessages(offset + PAGE_SIZE)}
                  type="button"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>

      {selectedMessage && (
        <div
          className="admin-message-dialog-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedMessageId(null)
          }}
        >
          <section
            aria-labelledby="admin-message-detail-title"
            aria-modal="true"
            className="admin-message-dialog admin-panel"
            role="dialog"
          >
            <header className="admin-message-dialog-header">
              <div>
                <p className="admin-eyebrow">MESSAGE DETAILS</p>
                <h2 id="admin-message-detail-title">{selectedMessage.subject || 'No subject'}</h2>
              </div>
              <button
                aria-label="Close message details"
                className="admin-icon-button"
                onClick={() => setSelectedMessageId(null)}
                type="button"
              >
                <FiX aria-hidden="true" />
              </button>
            </header>
            <dl className="admin-message-meta">
              <div><dt>From</dt><dd>{selectedMessage.name}</dd></div>
              <div>
                <dt>Email</dt>
                <dd><a href={`mailto:${selectedMessage.email}`}>{selectedMessage.email}</a></dd>
              </div>
              <div><dt>Received</dt><dd>{formatReceivedDate(selectedMessage.created_at)}</dd></div>
              <div><dt>Status</dt><dd>{selectedMessage.status}</dd></div>
            </dl>
            <div className="admin-message-full">
              <h3>Message</h3>
              <p>{selectedMessage.message}</p>
            </div>
            <div className="admin-form-actions">
              <a
                className="admin-primary-button"
                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject || 'Your message'}`)}`}
              >
                <FiMail aria-hidden="true" />
                Reply in email app
              </a>
              {selectedMessage.status !== 'read' && (
                <button
                  className="admin-secondary-button"
                  disabled={updatingMessageId === selectedMessage.id}
                  onClick={() => void handleMarkRead(selectedMessage)}
                  type="button"
                >
                  {updatingMessageId === selectedMessage.id ? 'Updating…' : 'Mark as read'}
                </button>
              )}
              <button
                className="admin-secondary-button"
                onClick={() => setSelectedMessageId(null)}
                type="button"
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}

export default AdminContactMessagesPage
