import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { FiEdit2, FiLogOut, FiPlus, FiTrash2 } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from '../services/projectService.js'
import './AdminPages.css'

function AdminDashboardPage() {
  const { admin, authenticatedRequest, isAuthenticated, logout } = useAuth()
  const [projects, setProjects] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadProjects = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const result = await fetchProjects(authenticatedRequest)
      setProjects(result)
    } catch (loadError) {
      setError(loadError.message || 'Could not load projects.')
    } finally {
      setIsLoading(false)
    }
  }, [authenticatedRequest])

  useEffect(() => {
    let active = true
    fetchProjects(authenticatedRequest)
      .then((result) => {
        if (active) setProjects(result)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load projects.')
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

    const formData = new FormData(event.currentTarget)
    const project = {
      title: String(formData.get('title') || '').trim(),
      description: String(formData.get('description') || '').trim() || null,
      technologies: String(formData.get('technologies') || '').trim() || null,
      image: String(formData.get('image') || '').trim() || null,
      github_url: String(formData.get('github_url') || '').trim() || null,
      demo_url: String(formData.get('demo_url') || '').trim() || null,
    }

    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      if (editingProject) {
        await updateProject(editingProject.id, project, authenticatedRequest)
        setSuccess('Project updated.')
      } else {
        await createProject(project, authenticatedRequest)
        setSuccess('Project created.')
      }
      setEditingProject(null)
      await loadProjects()
    } catch (saveError) {
      setError(saveError.message || 'The project could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return

    setError('')
    setSuccess('')
    try {
      await deleteProject(project.id, authenticatedRequest)
      setSuccess('Project deleted.')
      await loadProjects()
    } catch (deleteError) {
      setError(deleteError.message || 'The project could not be deleted.')
    }
  }

  const startEditing = (project) => {
    setEditingProject(project)
    setSuccess('')
    setError('')
  }

  const cancelEditing = () => setEditingProject(null)

  return (
    <main className="admin-dashboard-page">
      <header className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">PORTFOLIO ADMINISTRATION</p>
          <h1>Project management</h1>
          <p className="admin-dashboard-identity">
            Signed in as <strong>{admin.username}</strong> · {admin.email}
          </p>
        </div>
        <div className="admin-header-actions">
          <Link className="admin-secondary-button" to="/admin/messages">Messages</Link>
          <Link className="admin-secondary-button" to="/admin/certificates">Certificates</Link>
          <Link className="admin-secondary-button" to="/">View portfolio</Link>
          <button className="admin-secondary-button" onClick={logout} type="button">
            <FiLogOut aria-hidden="true" />
            Sign out
          </button>
        </div>
      </header>

      <section className="admin-panel" aria-labelledby="project-editor-title">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">{editingProject ? 'EDIT PROJECT' : 'NEW PROJECT'}</p>
            <h2 id="project-editor-title">{editingProject ? 'Update project' : 'Add a project'}</h2>
          </div>
        </div>
        <form className="admin-project-form" key={editingProject?.id ?? 'new'} onSubmit={handleSave}>
          <label className="admin-field">
            <span>Title</span>
            <input defaultValue={editingProject?.title ?? ''} maxLength="255" name="title" required />
          </label>
          <label className="admin-field">
            <span>Description</span>
            <textarea defaultValue={editingProject?.description ?? ''} name="description" rows="4" />
          </label>
          <label className="admin-field">
            <span>Technologies <small>(comma-separated)</small></span>
            <input defaultValue={editingProject?.technologies ?? ''} name="technologies" />
          </label>
          <label className="admin-field">
            <span>Image URL</span>
            <input defaultValue={editingProject?.image ?? ''} name="image" type="url" />
          </label>
          <div className="admin-project-form-row">
            <label className="admin-field">
              <span>GitHub URL</span>
              <input defaultValue={editingProject?.github_url ?? ''} name="github_url" type="url" />
            </label>
            <label className="admin-field">
              <span>Demo URL</span>
              <input defaultValue={editingProject?.demo_url ?? ''} name="demo_url" type="url" />
            </label>
          </div>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          {success && <p className="admin-form-success" role="status">{success}</p>}
          <div className="admin-form-actions">
            <button className="admin-primary-button" disabled={isSaving} type="submit">
              <FiPlus aria-hidden="true" />
              {isSaving ? 'Saving…' : editingProject ? 'Save changes' : 'Create project'}
            </button>
            {editingProject && (
              <button className="admin-secondary-button" onClick={cancelEditing} type="button">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-panel" aria-labelledby="admin-project-list-title">
        <div className="admin-panel-heading">
          <div>
            <p className="admin-eyebrow">DATABASE PROJECTS</p>
            <h2 id="admin-project-list-title">Current projects</h2>
          </div>
          <button className="admin-secondary-button" disabled={isLoading} onClick={() => void loadProjects()} type="button">
            Refresh
          </button>
        </div>
        {isLoading ? (
          <p className="admin-list-state" role="status">Loading projects…</p>
        ) : projects.length === 0 ? (
          <p className="admin-list-state">No projects have been added yet.</p>
        ) : (
          <div className="admin-project-list">
            {projects.map((project) => (
              <article className="admin-project-row" key={project.id}>
                <div>
                  <h3>{project.title}</h3>
                  <p>{project.description || 'No description provided.'}</p>
                </div>
                <div className="admin-project-actions">
                  <button
                    aria-label={`Edit ${project.title}`}
                    className="admin-icon-button"
                    onClick={() => startEditing(project)}
                    type="button"
                  >
                    <FiEdit2 aria-hidden="true" />
                  </button>
                  <button
                    aria-label={`Delete ${project.title}`}
                    className="admin-icon-button is-danger"
                    onClick={() => void handleDelete(project)}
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

export default AdminDashboardPage
