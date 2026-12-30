import { FiArrowUpRight, FiExternalLink, FiFolder, FiGithub } from 'react-icons/fi'
import {
  getExternalUrl,
  getProjectDemoUrl,
  getProjectGitHubUrl,
  getProjectImageUrl,
  getProjectTechnologies,
} from '../utils/projectData.js'
import './ProjectCard.css'

function ProjectCard({ onViewDetails, project }) {
  const imageUrl = getProjectImageUrl(project)
  const githubUrl = getExternalUrl(getProjectGitHubUrl(project))
  const demoUrl = getExternalUrl(getProjectDemoUrl(project))
  const categories = project.categoryLabels ?? []
  const technologies = getProjectTechnologies(project.technologies)
  const statusClass = project.status?.toLowerCase().replace(/\s+/g, '-')

  return (
    <article className={`project-card${project.featured ? ' is-featured' : ''}`}>
      <div className="project-cover">
        {imageUrl ? (
          <img alt={`${project.title} project preview`} src={imageUrl} />
        ) : (
          <div className="project-cover-placeholder" aria-label="Project screenshot placeholder">
            <div className="cover-window">
              <span className="cover-window-dots"><i /><i /><i /></span>
              <FiFolder aria-hidden="true" />
              <span className="cover-placeholder-label">Add project screenshot</span>
            </div>
          </div>
        )}
        {project.featured && <span className="project-featured-label">Featured</span>}
      </div>

      <div className="project-card-content">
        <div className="project-card-heading">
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
        <h3>{project.title}</h3>
        {project.description && <p className="project-card-description">{project.description}</p>}

        <div className="project-technologies" aria-label="Technologies used">
          {technologies.map((technology) => (
            <span key={technology}>{technology}</span>
          ))}
        </div>

        <div className="project-card-actions">
          <button
            className="project-details-button"
            onClick={() => onViewDetails(project)}
            type="button"
          >
            View Details
            <FiArrowUpRight aria-hidden="true" />
          </button>
          {githubUrl && (
            <a
              aria-label={`View ${project.title} GitHub repository`}
              className="project-icon-link"
              href={githubUrl}
              rel="noopener noreferrer"
              target="_blank"
              title="GitHub repository"
            >
              <FiGithub aria-hidden="true" />
            </a>
          )}
          {demoUrl && (
            <a
              aria-label={`Open ${project.title} live demo`}
              className="project-icon-link"
              href={demoUrl}
              rel="noopener noreferrer"
              target="_blank"
              title="Live demo"
            >
              <FiExternalLink aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProjectCard
