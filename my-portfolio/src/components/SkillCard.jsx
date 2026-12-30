import {
  SiCss,
  SiCplusplus,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiPostgresql,
  SiPython,
  SiReact,
} from 'react-icons/si'
import { FiCode, FiCpu, FiDatabase, FiMonitor, FiShare2 } from 'react-icons/fi'
import './SkillCard.css'

const skillIcons = {
  css: SiCss,
  cplusplus: SiCplusplus,
  html5: SiHtml5,
  java: FiCode,
  javascript: SiJavascript,
  mongodb: SiMongodb,
  mysql: SiMysql,
  postgresql: SiPostgresql,
  python: SiPython,
  react: SiReact,
  algorithms: FiCpu,
  database: FiDatabase,
  network: FiShare2,
  office: FiMonitor,
}

function SkillCard({ categoryLabel, skill }) {
  const Icon = skillIcons[skill.icon] ?? FiCode

  return (
    <article className="skill-card">
      <div className="skill-card-top">
        <span className={`skill-brand-icon skill-brand-${skill.icon}`}>
          <Icon aria-hidden="true" />
        </span>
        {skill.isPlaceholder && (
          <span className="skill-sample-label">Sample</span>
        )}
      </div>
      <h4 className="skill-name">{skill.name}</h4>
      <p className="skill-description">{skill.description}</p>
      <div className="skill-card-footer">
        <span className="skill-category-label">{categoryLabel}</span>
        {skill.level && (
          <span className="skill-level">Level: {skill.level}</span>
        )}
      </div>
    </article>
  )
}

export default SkillCard
