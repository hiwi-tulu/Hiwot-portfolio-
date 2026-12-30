import { FiBriefcase, FiCalendar, FiCode, FiMapPin } from 'react-icons/fi'

function ExperienceTimeline({ experiences, experienceTypes }) {
  const typeLabels = Object.fromEntries(
    experienceTypes.map(({ id, label }) => [id, label]),
  )

  if (experiences.length === 0) {
    return (
      <div className="experience-empty-state" role="note">
        <span className="experience-empty-icon"><FiBriefcase aria-hidden="true" /></span>
        <div>
          <h4>No employment or internship details provided yet</h4>
          <p>
            Add verified experience entries to src/data/experienceData.js.
            No organizations, roles, or dates have been assumed.
          </p>
          <div className="experience-type-list" aria-label="Supported experience types">
            {experienceTypes.map((type) => (
              <span key={type.id}>{type.label}</span>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <ol className="experience-timeline">
      {experiences.map((experience) => (
        <li className="experience-timeline-item" key={experience.id}>
          <span className="experience-timeline-marker" aria-hidden="true">
            <FiBriefcase />
          </span>
          <article className="experience-card">
            <div className="experience-card-heading">
              <div>
                <span className="experience-type-label">
                  {typeLabels[experience.type] ?? experience.type}
                </span>
                <h4>{experience.position}</h4>
              </div>
              <span className="experience-date">
                <FiCalendar aria-hidden="true" />
                {experience.startDate} – {experience.endDate}
              </span>
            </div>
            <p className="experience-organization">
              <FiMapPin aria-hidden="true" />
              {experience.organization}
            </p>
            <p className="experience-description">{experience.description}</p>
            {experience.responsibilities.length > 0 && (
              <ul className="experience-responsibilities">
                {experience.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            )}
            {experience.technologies.length > 0 && (
              <div className="experience-technologies" aria-label="Technologies used">
                <FiCode aria-hidden="true" />
                {experience.technologies.map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>
            )}
          </article>
        </li>
      ))}
    </ol>
  )
}

export default ExperienceTimeline
