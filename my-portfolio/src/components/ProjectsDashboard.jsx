import { useState } from 'react'
import { FiDatabase, FiExternalLink, FiFolder, FiGithub, FiInfo } from 'react-icons/fi'
import ProjectCard from './ProjectCard.jsx'
import ProjectDetails from './ProjectDetails.jsx'
import { getExternalUrl, getProjectDemoUrl, getProjectGitHubUrl, getProjectTechnologies } from '../utils/projectData.js'
import './ProjectsDashboard.css'

function ProjectsDashboard({
  onProjectRequestCleared,
  onRetryProjects,
  projectToOpen,
  projects,
  projectsError,
  projectsLoading,
}) {
  const [selectedProject, setSelectedProject] = useState(null)
  const projectToShow = projectToOpen ?? selectedProject

  const totalTechnologies = new Set(
    projects.flatMap((project) => getProjectTechnologies(project.technologies)),
  ).size
  const repositoryCount = projects.filter(
    (project) => getExternalUrl(getProjectGitHubUrl(project)),
  ).length
  const demoCount = projects.filter(
    (project) => getExternalUrl(getProjectDemoUrl(project)),
  ).length

  const overview = [
    { label: 'Total Projects', value: projects.length, icon: FiFolder, tone: 'blue' },
    { label: 'Repositories', value: repositoryCount, icon: FiGithub, tone: 'violet' },
    { label: 'Live Demos', value: demoCount, icon: FiExternalLink, tone: 'teal' },
    { label: 'Technologies Used', value: totalTechnologies, icon: FiDatabase, tone: 'amber' },
  ]

  return (
    <div className="projects-dashboard">
      <section className="projects-introduction" aria-labelledby="projects-heading">
        <div>
          <p className="projects-eyebrow">SELECTED WORK</p>
          <h2 id="projects-heading">My Projects</h2>
          <p>
            Explore a collection of my academic and personal projects that demonstrate 
            my technical skills, creativity, and problem-solving abilities. Each project reflects 
            my experience in software development, web technologies, and building practical solutions to 
            real-world challenges.
          </p>
        </div>
        <div className="projects-intro-art" aria-hidden="true">
          <span className="project-art-ring project-art-ring-one" />
          <span className="project-art-ring project-art-ring-two" />
          <FiFolder />
        </div>
      </section>

      <div className="projects-sample-note" role="note">
        <FiInfo aria-hidden="true" />
        <p>Project cards below are loaded directly from the portfolio database.</p>
      </div>

      <section className="projects-overview-grid" aria-label="Project overview">
        {overview.map(({ icon: Icon, label, tone, value }) => (
          <article className="project-overview-card" key={label}>
            <span className={`project-overview-icon overview-${tone}`}>
              <Icon aria-hidden="true" />
            </span>
            <div>
              <p>{label}</p>
              <strong>{value}</strong>
            </div>
          </article>
        ))}
      </section>

      <section className="project-list-section" aria-labelledby="project-list-heading">
        <div className="project-list-header">
          <div>
            <p className="projects-eyebrow">PORTFOLIO WORK</p>
            <h3 id="project-list-heading">Project collection</h3>
          </div>
          <span className="project-count" aria-live="polite">
            {projects.length} {projects.length === 1 ? 'project' : 'projects'}
          </span>
        </div>

        {projectsLoading ? (
          <p className="project-api-state" role="status">Loading projects…</p>
        ) : projectsError ? (
          <div className="project-api-state is-error" role="alert">
            <p>{projectsError}</p>
            <button onClick={() => void onRetryProjects()} type="button">Try again</button>
          </div>
        ) : projects.length > 0 ? (
          <div className="project-card-grid">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                onViewDetails={setSelectedProject}
                project={project}
              />
            ))}
          </div>
        ) : (
          <div className="project-empty-state">
            <FiFolder aria-hidden="true" />
            <h4>No projects have been published yet</h4>
            <p>Projects added by the administrator will appear here.</p>
          </div>
        )}
      </section>

      {projectToShow && (
        <ProjectDetails
          onClose={() => {
            setSelectedProject(null)
            onProjectRequestCleared()
          }}
          project={projectToShow}
        />
      )}
    </div>
  )
}

export default ProjectsDashboard
