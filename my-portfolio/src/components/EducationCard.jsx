import { FiAward, FiBookOpen, FiCalendar, FiMapPin } from 'react-icons/fi'

function EducationCard({ education: entry }) {
  return (
    <article className="education-card">
      <div className="education-card-icon" aria-hidden="true">
        <FiBookOpen />
      </div>
      <div className="education-card-content">
        <div className="education-card-heading">
          <div>
            <p className="education-eyebrow">ACADEMIC QUALIFICATION</p>
            <h4>{entry.degree}</h4>
          </div>
          <div className="education-cgpa" aria-label={`CGPA ${entry.cgpa}`}>
            <FiAward aria-hidden="true" />
            <span>CGPA</span>
            <strong>{entry.cgpa}</strong>
          </div>
        </div>
        <div className="education-card-meta">
          <span><FiMapPin aria-hidden="true" />{entry.institution}</span>
          <span><FiCalendar aria-hidden="true" />{entry.studyPeriod}</span>
        </div>
        <p className="education-card-description">{entry.description}</p>
      </div>
    </article>
  )
}

export default EducationCard
