import { useCallback, useEffect, useState } from 'react'
import { FiArrowUpRight, FiBookOpen, FiCode, FiFolder, FiInfo } from 'react-icons/fi'
import { projects } from '../data/projectsData.js'
import { academicProjectSkills, education } from '../data/educationData.js'
import { experienceTypes, experiences } from '../data/experienceData.js'
import { coursework } from '../data/courseworkData.js'
import CertificateCard from './CertificateCard.jsx'
import EducationCard from './EducationCard.jsx'
import ExperienceTimeline from './ExperienceTimeline.jsx'
import { fetchCertificates } from '../services/certificateService.js'
import './EducationExperienceDashboard.css'

const academicProjectId = 'health-records-referral-system'

function EducationExperienceDashboard({ onOpenProject }) {
  const academicProject = projects.find((project) => project.id === academicProjectId)
  const courseworkGroups = [...new Set(coursework.map((subject) => subject.group))]
  const [certificates, setCertificates] = useState([])
  const [certificatesLoading, setCertificatesLoading] = useState(true)
  const [certificatesError, setCertificatesError] = useState('')

  const loadCertificates = useCallback(async () => {
    setCertificatesLoading(true)
    setCertificatesError('')
    try {
      setCertificates(await fetchCertificates())
    } catch (error) {
      setCertificatesError(error.message || 'Certificates could not be loaded.')
    } finally {
      setCertificatesLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchCertificates()
      .then((result) => {
        if (active) setCertificates(result)
      })
      .catch((error) => {
        if (active) setCertificatesError(error.message || 'Certificates could not be loaded.')
      })
      .finally(() => {
        if (active) setCertificatesLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="education-dashboard">
      <section className="education-introduction" aria-labelledby="education-page-heading">
        <div className="education-intro-icon" aria-hidden="true">
          <FiBookOpen />
        </div>
        <div>
          <p className="education-eyebrow">ACADEMIC &amp; PROFESSIONAL JOURNEY</p>
          <h2 id="education-page-heading">Education &amp; Experience</h2>
          <p>
           Explore my educational background, academic achievements, and practical project experience. 
           My journey reflects my dedication to learning, developing technical skills, 
           and preparing for a successful career in software development.
          </p>
        </div>
      </section>

      <section className="education-section" aria-labelledby="education-section-heading">
        <div className="education-section-heading">
          <div>
            <p className="education-eyebrow">EDUCATION</p>
            <h3 id="education-section-heading">Academic qualification</h3>
          </div>
          <span className="education-section-icon"><FiBookOpen aria-hidden="true" /></span>
        </div>
        <div className="education-card-list">
          {education.map((entry) => (
            <EducationCard education={entry} key={entry.id} />
          ))}
        </div>
      </section>

      <section className="education-section" aria-labelledby="experience-section-heading">
        <div className="education-section-heading">
          <div>
            <p className="education-eyebrow">PROFESSIONAL BACKGROUND</p>
            <h3 id="experience-section-heading">Experience timeline</h3>
          </div>
          <span className="education-section-icon"><FiFolder aria-hidden="true" /></span>
        </div>
        <ExperienceTimeline
          experiences={experiences}
          experienceTypes={experienceTypes}
        />
      </section>

      {academicProject && (
        <section className="education-section" aria-labelledby="academic-project-heading">
          <div className="education-section-heading">
            <div>
              <p className="education-eyebrow">ACADEMIC PROJECT EXPERIENCE</p>
              <h3 id="academic-project-heading">Applied software development</h3>
            </div>
            <span className="education-section-icon"><FiCode aria-hidden="true" /></span>
          </div>

          <article className="academic-experience-card">
            <div className="academic-experience-copy">
              <span className="academic-project-label">ACADEMIC SOFTWARE PROJECT</span>
              <h4>{academicProject.title}</h4>
              <p>{academicProject.description}</p>
              <div className="academic-project-skills" aria-label="Relevant project skills">
                {academicProjectSkills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
              <button
                className="academic-project-link"
                onClick={() => onOpenProject(academicProject)}
                type="button"
              >
                View project details
                <FiArrowUpRight aria-hidden="true" />
              </button>
            </div>
            <div className="academic-project-art" aria-hidden="true">
              <FiFolder />
            </div>
          </article>
        </section>
      )}

      <section className="education-section" aria-labelledby="coursework-heading">
        <div className="education-section-heading">
          <div>
            <p className="education-eyebrow">RELEVANT COURSEWORK</p>
            <h3 id="coursework-heading">Computer Science subjects</h3>
          </div>
          <p className="education-edit-hint">Editable in src/data/courseworkData.js</p>
        </div>
        <div className="coursework-group-list">
          {courseworkGroups.map((group) => (
            <div className="coursework-group" key={group}>
              <h4>{group}</h4>
              <div className="coursework-grid">
                {coursework.filter((subject) => subject.group === group).map((subject) => (
                  <article className="coursework-card" key={subject.id}>
                    <span><FiCode aria-hidden="true" /></span>
                    <h5>{subject.title}</h5>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="education-section" aria-labelledby="certifications-heading">
        <div className="education-section-heading">
          <div>
            <p className="education-eyebrow">CERTIFICATIONS &amp; TRAINING</p>
            <h3 id="certifications-heading">Certificates</h3>
          </div>
        </div>
        {certificatesLoading ? (
          <p className="certificate-api-state" role="status">Loading certificates…</p>
        ) : certificatesError ? (
          <div className="certificate-api-state is-error" role="alert">
            <span>{certificatesError}</span>
            <button onClick={() => void loadCertificates()} type="button">Try again</button>
          </div>
        ) : certificates.length > 0 ? (
          <div className="certificate-grid">
            {certificates.map((certificate) => (
              <CertificateCard certificate={certificate} key={certificate.id} />
            ))}
          </div>
        ) : (
          <div className="education-empty-state" role="note">
            <FiInfo aria-hidden="true" />
            <div>
              <h4>No certificates published yet</h4>
              <p>Certificates added by an administrator will appear here.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default EducationExperienceDashboard
