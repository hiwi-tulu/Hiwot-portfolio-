import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { FiEdit2, FiFileText, FiLogOut, FiPlus, FiTrash2 } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'
import {
  createCertificate,
  deleteCertificate,
  fetchCertificates,
  updateCertificate,
} from '../services/certificateService.js'
import './AdminPages.css'
import './AdminCertificatesPage.css'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function CertificateFilePreview({ file, previewUrl, existingCertificate }) {
  const fileUrl = previewUrl || existingCertificate?.file_url
  const fileType = file
    ? (file.type === 'application/pdf' || /\.pdf$/i.test(file.name) ? 'pdf' : 'image')
    : existingCertificate?.file_type

  if (!fileUrl) return null
  if (fileType === 'pdf') {
    return (
      <iframe
        className="admin-certificate-preview"
        sandbox="allow-scripts"
        src={fileUrl}
        title="Certificate PDF preview"
      />
    )
  }
  return <img className="admin-certificate-preview" src={fileUrl} alt="Certificate preview" />
}

function formatIssueDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}

function AdminCertificatesPage() {
  const { admin, authenticatedRequest, isAuthenticated, logout } = useAuth()
  const [certificates, setCertificates] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editingCertificate, setEditingCertificate] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedFilePreview, setSelectedFilePreview] = useState('')
  const selectedFilePreviewRef = useRef('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const selectFile = (file) => {
    if (selectedFilePreviewRef.current) {
      URL.revokeObjectURL(selectedFilePreviewRef.current)
    }
    const previewUrl = file ? URL.createObjectURL(file) : ''
    selectedFilePreviewRef.current = previewUrl
    setSelectedFilePreview(previewUrl)
    setSelectedFile(file)
  }

  useEffect(() => () => {
    if (selectedFilePreviewRef.current) {
      URL.revokeObjectURL(selectedFilePreviewRef.current)
    }
  }, [])

  const loadCertificates = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      setCertificates(await fetchCertificates(authenticatedRequest))
    } catch (loadError) {
      setError(loadError.message || 'Could not load certificates.')
    } finally {
      setIsLoading(false)
    }
  }, [authenticatedRequest])

  useEffect(() => {
    let active = true
    fetchCertificates(authenticatedRequest)
      .then((result) => {
        if (active) setCertificates(result)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load certificates.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [authenticatedRequest])

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  const handleSave = async (event) => {
    event.preventDefault()
    if (isSaving) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const file = formData.get('file')
    if (!editingCertificate && !(file instanceof File)) {
      setError('Choose a certificate file to upload.')
      return
    }
    if (file instanceof File && file.size > MAX_FILE_SIZE) {
      setError('Certificate files must be 5 MB or smaller.')
      return
    }
    if (!(file instanceof File) || file.size === 0) formData.delete('file')

    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      if (editingCertificate) {
        await updateCertificate(editingCertificate.id, formData, authenticatedRequest)
        setSuccess('Certificate updated.')
      } else {
        await createCertificate(formData, authenticatedRequest)
        setSuccess('Certificate added.')
      }
      setEditingCertificate(null)
      selectFile(null)
      form.reset()
      await loadCertificates()
    } catch (saveError) {
      setError(saveError.message || 'The certificate could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  const startEditing = (certificate) => {
    setEditingCertificate(certificate)
    selectFile(null)
    setError('')
    setSuccess('')
  }

  const cancelEditing = () => {
    setEditingCertificate(null)
    selectFile(null)
    setError('')
  }

  const handleDelete = async (certificate) => {
    if (!window.confirm(`Delete “${certificate.title}”? This cannot be undone.`)) return

    setError('')
    setSuccess('')
    try {
      await deleteCertificate(certificate.id, authenticatedRequest)
      setSuccess('Certificate deleted.')
      if (editingCertificate?.id === certificate.id) cancelEditing()
      await loadCertificates()
    } catch (deleteError) {
      setError(deleteError.message || 'The certificate could not be deleted.')
    }
  }

  return (
    <main className="admin-dashboard-page">
      <header className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">PORTFOLIO ADMINISTRATION</p>
          <h1>Certificate management</h1>
          <p className="admin-dashboard-identity">
            Signed in as <strong>{admin.username}</strong> · {admin.email}
          </p>
        </div>
        <div className="admin-header-actions">
          <Link className="admin-secondary-button" to="/admin/messages">Messages</Link>
          <Link className="admin-secondary-button" to="/admin/dashboard">Project management</Link>
          <Link className="admin-secondary-button" to="/">View portfolio</Link>
          <button className="admin-secondary-button" onClick={logout} type="button">
            <FiLogOut aria-hidden="true" />
            Sign out
          </button>
        </div>
      </header>

      <section className="admin-panel" aria-labelledby="certificate-editor-title">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">{editingCertificate ? 'EDIT CERTIFICATE' : 'NEW CERTIFICATE'}</p>
            <h2 id="certificate-editor-title">
              {editingCertificate ? 'Update certificate' : 'Add a certificate'}
            </h2>
          </div>
        </div>
        <form
          className="admin-certificate-form"
          key={editingCertificate?.id ?? 'new'}
          onSubmit={handleSave}
        >
          <label className="admin-field">
            <span>Title</span>
            <input
              defaultValue={editingCertificate?.title ?? ''}
              maxLength="255"
              name="title"
              required
            />
          </label>
          <label className="admin-field">
            <span>Issuer</span>
            <input
              defaultValue={editingCertificate?.issuer ?? ''}
              maxLength="255"
              name="issuer"
              required
            />
          </label>
          <label className="admin-field">
            <span>Issue date</span>
            <input
              defaultValue={editingCertificate?.issue_date ?? ''}
              name="issue_date"
              required
              type="date"
            />
          </label>
          <label className="admin-field">
            <span>Credential ID <small>(optional)</small></span>
            <input
              defaultValue={editingCertificate?.credential_id ?? ''}
              maxLength="255"
              name="credential_id"
            />
          </label>
          <label className="admin-field admin-certificate-url-field">
            <span>Verification URL <small>(optional)</small></span>
            <input
              defaultValue={editingCertificate?.credential_url ?? ''}
              maxLength="2048"
              name="credential_url"
              type="url"
            />
          </label>
          <label className="admin-field admin-certificate-file-field">
            <span>Certificate file {editingCertificate ? <small>(optional replacement)</small> : null}</span>
            <input
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              name="file"
              onChange={(event) => {
                selectFile(event.target.files?.[0] ?? null)
                setError('')
              }}
              required={!editingCertificate}
              type="file"
            />
            <small>PDF, JPG/JPEG, or PNG · maximum 5 MB</small>
          </label>
          {(selectedFile || editingCertificate) && (
            <div className="admin-certificate-preview-wrap">
              <CertificateFilePreview
                existingCertificate={editingCertificate}
                file={selectedFile}
                previewUrl={selectedFilePreview}
              />
            </div>
          )}
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          {success && <p className="admin-form-success" role="status">{success}</p>}
          <div className="admin-form-actions">
            <button className="admin-primary-button" disabled={isSaving} type="submit">
              <FiPlus aria-hidden="true" />
              {isSaving ? 'Saving…' : editingCertificate ? 'Save changes' : 'Add certificate'}
            </button>
            {editingCertificate && (
              <button className="admin-secondary-button" onClick={cancelEditing} type="button">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-panel" aria-labelledby="certificate-list-title">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">DATABASE CERTIFICATES</p>
            <h2 id="certificate-list-title">Current certificates</h2>
          </div>
          <button
            className="admin-secondary-button"
            disabled={isLoading}
            onClick={() => void loadCertificates()}
            type="button"
          >
            Refresh
          </button>
        </div>
        {isLoading ? (
          <p className="admin-list-state" role="status">Loading certificates…</p>
        ) : certificates.length === 0 ? (
          <p className="admin-list-state">No certificates have been added yet.</p>
        ) : (
          <div className="admin-certificate-list">
            {certificates.map((certificate) => (
              <article className="admin-certificate-row" key={certificate.id}>
                <div className="admin-certificate-row-preview">
                  {certificate.file_type === 'image' ? (
                    <img src={certificate.file_url} alt="" loading="lazy" />
                  ) : (
                    <FiFileText aria-hidden="true" />
                  )}
                </div>
                <div className="admin-certificate-row-content">
                  <h3>{certificate.title}</h3>
                  <p>{certificate.issuer} · {formatIssueDate(certificate.issue_date)}</p>
                </div>
                <div className="admin-project-actions">
                  <button
                    aria-label={`Edit ${certificate.title}`}
                    className="admin-icon-button"
                    onClick={() => startEditing(certificate)}
                    type="button"
                  >
                    <FiEdit2 aria-hidden="true" />
                  </button>
                  <button
                    aria-label={`Delete ${certificate.title}`}
                    className="admin-icon-button is-danger"
                    onClick={() => void handleDelete(certificate)}
                    type="button"
                  >
                    <FiTrash2 aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminCertificatesPage
