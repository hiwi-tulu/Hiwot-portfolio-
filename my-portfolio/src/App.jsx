import { useCallback, useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import {
  FiBookOpen,
  FiCode,
  FiFolder,
  FiMail,
  FiUser,
} from 'react-icons/fi'
import DashboardCard from './components/DashboardCard.jsx'
import ProjectCard from './components/ProjectCard.jsx'
import AboutMe from './components/AboutMe.jsx'
import ProfileImage from './components/ProfileImage.jsx'
import MainLayout from './components/MainLayout.jsx'
import ProjectsDashboard from './components/ProjectsDashboard.jsx'
import EducationExperienceDashboard from './components/EducationExperienceDashboard.jsx'
import ContactDashboard from './components/ContactDashboard.jsx'
import SkillsDashboard from './components/SkillsDashboard.jsx'
import SectionTitle from './components/SectionTitle.jsx'
import { fetchProjects } from './services/projectService.js'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminCertificatesPage from './pages/AdminCertificatesPage.jsx'
import AdminContactMessagesPage from './pages/AdminContactMessagesPage.jsx'
import AdminLoginPage from './pages/AdminLoginPage.jsx'
import ProtectedRoute from './pages/ProtectedRoute.jsx'
import './App.css'

const pages = [
  {
    id: 'home',
    title: 'Home',
    subtitle: 'Explore the portfolio and its main sections.',
  },
  {
    id: 'about',
    title: 'About Me',
    subtitle: 'Learn about Hiwot Tulu’s Computer Science background.',
  },
  {
    id: 'skills',
    title: 'Skills',
    subtitle: 'Explore documented programming and technical skills.',
  },
  {
    id: 'projects',
    title: 'Projects',
    subtitle: 'Explore projects loaded from the portfolio database.',
  },
  {
    id: 'education',
    title: 'Education & Experience',
    subtitle: 'View academic background and project experience.',
  },
  {
    id: 'contact',
    title: 'Contact',
    subtitle: 'Contact information and a message form connected to the backend.',
  },
]

const overviewCards = [
  {
    title: 'About Me',
    description: 'Learn about my background in Computer Science.',
    icon: FiUser,
    tone: 'violet',
  },
  {
    title: 'Skills & Projects',
    description: 'Explore technical skills and portfolio projects from the database.',
    icon: FiCode,
    tone: 'blue',
  },
  {
    title: 'Education & Experience',
    description: 'Review my education and academic project experience.',
    icon: FiBookOpen,
    tone: 'teal',
  },
]

function PortfolioApp() {
  const [activePage, setActivePage] = useState('home')
  const [projectToOpen, setProjectToOpen] = useState(null)
  const [projects, setProjects] = useState([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState('')
  const currentPage = pages.find((page) => page.id === activePage) ?? pages[0]

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true)
    setProjectsError('')
    try {
      setProjects(await fetchProjects())
    } catch (error) {
      setProjectsError(error.message || 'Projects could not be loaded.')
    } finally {
      setProjectsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchProjects()
      .then((result) => {
        if (active) setProjects(result)
      })
      .catch((error) => {
        if (active) setProjectsError(error.message || 'Projects could not be loaded.')
      })
      .finally(() => {
        if (active) setProjectsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleOpenProject = useCallback((project) => {
    setProjectToOpen(project)
    setActivePage('projects')
  }, [])
  const handleProjectRequestCleared = useCallback(() => {
    setProjectToOpen(null)
  }, [])

  return (
    <MainLayout
      activePage={activePage}
      onNavigate={setActivePage}
      pageTitle={currentPage.title}
    >
      {activePage === 'home' ? (
        <div className="dashboard-content">
          <section className="welcome-panel" aria-labelledby="welcome-title">
            <div className="welcome-copy">
              <span className="eyebrow">PORTFOLIO OVERVIEW</span>
              <h2 id="welcome-title">Hello, I’m Hiwot Tulu.</h2>
              <p>
                Explore my Computer Science background, technical skills,
                projects, and education.
              </p>
              <button
                className="welcome-action"
                onClick={() => setActivePage('about')}
                type="button"
              >
                <FiUser aria-hidden="true" />
                Explore my profile
              </button>
            </div>
            <div className="welcome-art">
              <div className="art-orbit orbit-one" aria-hidden="true" />
              <div className="art-orbit orbit-two" aria-hidden="true" />
              <div className="art-center">
                <ProfileImage />
              </div>
              <span className="art-dot dot-one" aria-hidden="true" />
              <span className="art-dot dot-two" aria-hidden="true" />
            </div>
          </section>

          <SectionTitle
            eyebrow="PORTFOLIO SECTIONS"
            title="Explore my portfolio"
            description="Browse my education, technical skills, and portfolio projects."
          />

          <div className="overview-grid">
            {overviewCards.map((card) => (
              <DashboardCard
                key={card.title}
                {...card}
                onClick={() => {
                  const target = card.title === 'About Me'
                    ? 'about'
                    : card.title === 'Skills & Projects'
                      ? 'projects'
                      : 'education'
                  setActivePage(target)
                }}
              />
            ))}
          </div>

          <section className="home-projects-section" aria-labelledby="home-projects-title">
            <div className="home-projects-heading">
              <div>
                <p className="section-eyebrow">FROM THE DATABASE</p>
                <h2 id="home-projects-title">Latest projects</h2>
              </div>
              <button
                className="home-projects-link"
                onClick={() => setActivePage('projects')}
                type="button"
              >
                View all projects
              </button>
            </div>
            {projectsLoading ? (
              <p className="portfolio-api-state" role="status">Loading projects…</p>
            ) : projectsError ? (
              <div className="portfolio-api-state is-error" role="alert">
                <span>{projectsError}</span>
                <button onClick={() => void loadProjects()} type="button">Try again</button>
              </div>
            ) : projects.length === 0 ? (
              <p className="portfolio-api-state">
                No portfolio projects have been published yet.
              </p>
            ) : (
              <div className="home-project-grid">
                {projects.slice(0, 3).map((project) => (
                  <ProjectCard
                    key={project.id}
                    onViewDetails={() => handleOpenProject(project)}
                    project={project}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="dashboard-footnote">
            <span className="footnote-indicator" />
            <p>
              This portfolio presents the education, skills, and project
              information provided so far.
            </p>
          </div>
        </div>
      ) : activePage === 'about' ? (
        <AboutMe />
      ) : activePage === 'skills' ? (
        <SkillsDashboard />
      ) : activePage === 'projects' ? (
        <ProjectsDashboard
          onRetryProjects={loadProjects}
          onProjectRequestCleared={handleProjectRequestCleared}
          projects={projects}
          projectsError={projectsError}
          projectsLoading={projectsLoading}
          projectToOpen={projectToOpen}
        />
      ) : activePage === 'education' ? (
        <EducationExperienceDashboard onOpenProject={handleOpenProject} />
      ) : activePage === 'contact' ? (
        <ContactDashboard />
      ) : (
        <section className="empty-section" aria-labelledby="empty-title">
          <div className="empty-section-icon">
            {activePage === 'contact' ? <FiMail /> : <FiFolder />}
          </div>
          <SectionTitle
            eyebrow="COMING NEXT"
            title={currentPage.title}
            description={currentPage.subtitle}
          />
          <p className="empty-section-note">
            This section is part of the dashboard and will be built in a later
            stage using your information.
          </p>
        </section>
      )}
    </MainLayout>
  )
}

function App() {
  return (
    <Routes>
      <Route element={<AdminLoginPage />} path="/admin/login" />
      <Route
        element={(
          <ProtectedRoute>
            <AdminDashboardPage />
          </ProtectedRoute>
        )}
        path="/admin/dashboard"
      />
      <Route
        element={(
          <ProtectedRoute>
            <AdminCertificatesPage />
          </ProtectedRoute>
        )}
        path="/admin/certificates"
      />
      <Route
        element={(
          <ProtectedRoute>
            <AdminContactMessagesPage />
          </ProtectedRoute>
        )}
        path="/admin/messages"
      />
      <Route element={<PortfolioApp />} path="*" />
    </Routes>
  )
}

export default App
