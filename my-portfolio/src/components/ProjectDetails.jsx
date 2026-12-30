import { useEffect, useRef } from 'react'
import {
  FiCheckCircle,
  FiExternalLink,
  FiGithub,
  FiImage,
  FiTarget,
  FiX,
} from 'react-icons/fi'
import {
  getExternalUrl,
  getProjectDemoUrl,
  getProjectGitHubUrl,
  getProjectImageUrl,
  getProjectTechnologies,
} from '../utils/projectData.js'
import './ProjectDetails.css'

const featureStatusLabels = {
  implemented: 'Implemented',
  'in-progress': 'In progress',
  planned: 'Planned',
  unconfirmed: 'Implementation not confirmed',
}

function ProjectDetails({ onClose, project }) {
  const closeButtonRef = useRef(null)
  const imageUrl = getProjectImageUrl(project)
  const githubUrl = getExternalUrl(getProjectGitHubUrl(project))
  const demoUrl = getExternalUrl(getProjectDemoUrl(project))
  const categories = project.categoryLabels ?? []
  const technologies = getProjectTechnologies(project.technologies)
  const features = project.features ?? []
  const objectives = project.objectives ?? []
  const contributions = project.contributions ?? []
  const screenshots = project.screenshots ?? []
  const statusClass = project.status?.toLowerCase().replace(/\s+/g, '-')

  useEffect(() => {
    const previouslyFocused = document.activeElement
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus()
    }, 0)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key === 'Tab') {
        const focusableElements = document.querySelector('.project-details-modal')?.querySelectorAll(
          'button, a[href], [tabindex]:not([tabindex="-1"])',
        ) ?? []
        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault()
          lastElement?.focus()
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [onClose])

  return (
    <div
      className="project-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby="project-details-title"
        aria-modal="true"
        className="project-details-modal"
        role="dialog"
      >
        <header className="project-modal-header">
          <div>
            <p className="project-modal-eyebrow">PROJECT DETAILS</p>
            <h2 id="project-details-title">{project.title}</h2>
          </div>
          <button
            aria-label="Close project details"
            className="project-modal-close"
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            <FiX aria-hidden="true" />
          </button>
        </header>

        <div className="project-modal-body">
          <div className="project-modal-summary">
            {imageUrl ? (
              <img alt={`${project.title} screenshot`} src={imageUrl} />
            ) : (
              <div className="project-modal-image-placeholder">
                <FiImage aria-hidden="true" />
                <span>No project image provided.</span>
              </div>
            )}
            <div className="project-modal-meta">
              <div className="project-category-list" aria-label="Project categories">
                {categories.map((category) => (
                  <span className="project-category" key={category}>{category}</span>
                ))}
              </div>
              {project.status && (
                <span className={`project-status status-${statusClass}`}>
                  <span />
                  {project.status}
                </span>
              )}
            </div>
          </div>

          <div className="project-detail-block">
            <h3>Project overview</h3>
            <p>{project.description}</p>
          </div>

          {(project.problem || objectives.length > 0) && <div className="project-detail-block">
            <h3><FiTarget aria-hidden="true" /> Problem &amp; objectives</h3>
            {project.problem && <p>{project.problem}</p>}
            {objectives.length > 0 && (
              <ul className="project-objective-list">
                {objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            )}
          </div>}

          {features.length > 0 && <div className="project-detail-block">
            <h3><FiCheckCircle aria-hidden="true" /> Key features</h3>
            <p className="project-feature-note">
              The supplied CV does not confirm the implementation state of
              these details. Update each status in projectsData.js when verified.
            </p>
            <ul className="project-feature-list">
              {features.map((feature) => (
                <li key={feature.name}>
                  <span>{feature.name}</span>
                  <span className={`feature-state feature-state-${feature.status}`}>
                    {featureStatusLabels[feature.status] ?? featureStatusLabels.unconfirmed}
                  </span>
                </li>
              ))}
            </ul>
          </div>}

          {technologies.length > 0 && <div className="project-detail-block">
            <h3>Technologies</h3>
            <div className="project-technologies">
              {technologies.map((technology) => (
                <span key={technology}>{technology}</span>
              ))}
            </div>
          </div>}

          {contributions.length > 0 && <div className="project-detail-block">
            <h3>My contribution</h3>
            <ul className="project-objective-list">
              {contributions.map((contribution) => (
                <li key={contribution}>{contribution}</li>
              ))}
            </ul>
          </div>}

          {screenshots.length > 0 && <div className="project-detail-block">
            <h3>Screenshots</h3>
            <div className="project-screenshot-grid">
              {screenshots.map((screenshot) => (
                <figure key={screenshot.src}>
                  <img alt={screenshot.alt} src={screenshot.src} />
                  {screenshot.caption && <figcaption>{screenshot.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>}

          {(githubUrl || demoUrl) && (
            <div className="project-modal-links">
              {githubUrl && (
                <a href={githubUrl} rel="noopener noreferrer" target="_blank">
                  <FiGithub aria-hidden="true" />
                  GitHub Repository
                  <FiExternalLink aria-hidden="true" />
                </a>
              )}
              {demoUrl && (
                <a href={demoUrl} rel="noopener noreferrer" target="_blank">
                  <FiExternalLink aria-hidden="true" />
                  Live Demo
                  <FiExternalLink aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default ProjectDetails
