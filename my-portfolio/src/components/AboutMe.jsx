import {
  FiBookOpen,
  FiCode,
  FiCompass,
  FiGlobe,
  FiLayers,
  FiMapPin,
  FiMessageCircle,
  FiMonitor,
  FiTarget,
  FiTrendingUp,
} from 'react-icons/fi'
import {
  background,
  careerObjective,
  personalInformation,
  technicalAreas,
  technicalKnowledge,
} from '../data/aboutData.js'
import SectionTitle from './SectionTitle.jsx'
import './AboutMe.css'

const backgroundIcons = {
  academic: FiBookOpen,
  learning: FiCode,
  practical: FiMonitor,
  growth: FiTrendingUp,
}

const technicalKnowledgeIcons = {
  programming: FiCode,
  frontend: FiMonitor,
  'database-management': FiLayers,
  networking: FiGlobe,
}

const technicalAreaIcons = {
  frontend: FiMonitor,
  'database-management': FiLayers,
  networking: FiGlobe,
  healthcare: FiBookOpen,
}

const informationIcons = {
  degree: FiBookOpen,
  university: FiLayers,
  'study-period': FiBookOpen,
  cgpa: FiTarget,
  location: FiMapPin,
  languages: FiMessageCircle,
}

function AboutMe() {
  return (
    <div className="about-page">
      <section className="about-introduction" aria-labelledby="about-heading">
        <div className="about-intro-copy">
          <p className="about-eyebrow">GET TO KNOW ME</p>
          <h2 id="about-heading">About Me</h2>
          <p className="about-intro-lead">
            I&apos;m Hiwot Tulu, with a Bachelor of Science in Computer Science
            from the University of Gondar.
          </p>
          <p className="about-intro-detail">
            I am a Computer Science graduate with a passion for software development
             and problem-solving. Throughout my academic journey, I gained experience 
             in web development, database design, software engineering, and system analysis. I enjoy building practical applications that address real-world challenges and continuously expanding my skills by exploring new technologies and development practices.
          </p>
        </div>
        <div className="about-profile-card" aria-label="Profile summary">
          <div className="about-profile-mark" aria-hidden="true">HT</div>
          <div className="about-profile-text">
            <span className="profile-label">COMPUTER SCIENCE</span>
            <strong>Graduate</strong>
            <span className="profile-interest">
              <FiCode aria-hidden="true" />
              Academic project work
            </span>
          </div>
          <div className="profile-decoration" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </section>

      <section className="about-section" aria-labelledby="background-heading">
        <SectionTitle
          eyebrow="MY BACKGROUND"
          id="background-heading"
          title="Learning, building, and growing"
          description="My education, documented technical skills, coursework, and academic project."
        />
        <div className="background-grid">
          {background.map((item) => {
            const Icon = backgroundIcons[item.id]

            return (
              <article className="background-card" key={item.id}>
                <span className="about-card-icon background-icon">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about-section" aria-labelledby="strengths-heading">
        <SectionTitle
          eyebrow="DOCUMENTED SKILLS"
          id="strengths-heading"
          title="Technical knowledge"
          description="Technical areas listed in my background and skills."
        />
        <div className="strengths-grid">
          {technicalKnowledge.map((item) => {
            const Icon = technicalKnowledgeIcons[item.id]

            return (
              <article className="strength-card" key={item.id}>
                <span className="about-card-icon strength-icon">
                  <Icon aria-hidden="true" />
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about-section" aria-labelledby="interests-heading">
        <SectionTitle
          eyebrow="TECHNICAL AREAS"
          id="interests-heading"
          title="Areas represented in my work"
          description="Areas reflected in my documented skills and academic project."
        />
        <div className="interest-list">
          {technicalAreas.map((area) => {
            const Icon = technicalAreaIcons[area.id]

            return (
              <span className="interest-chip" key={area.id}>
                <Icon aria-hidden="true" />
                {area.label}
              </span>
            )
          })}
        </div>
      </section>

      <section className="objective-panel" aria-labelledby="objective-heading">
        <div className="objective-icon" aria-hidden="true">
          <FiCompass />
        </div>
        <div>
          <p className="about-eyebrow">WHAT I’M WORKING TOWARD</p>
          <h2 id="objective-heading">My Career objective</h2>
          <p>
            {careerObjective ||
              'My goal is to grow as a software developer, strengthen my technical expertise, and build innovative digital solutions. I am passionate about learning new technologies, solving real-world challenges, and creating applications that make a positive impact.'}
          </p>
        </div>
      </section>

      <section className="about-section personal-section" aria-labelledby="personal-heading">
        <SectionTitle
          eyebrow="AT A GLANCE"
          id="personal-heading"
          title="Personal information"
          description="Confirmed academic details and editable placeholders for information not provided."
        />
        <div className="personal-grid">
          {personalInformation.map((item) => {
            const Icon = informationIcons[item.id]

            return (
              <article className="personal-card" key={item.id}>
                <span className="personal-icon">
                  <Icon aria-hidden="true" />
                </span>
                <div className="personal-card-copy">
                  <h3>{item.label}</h3>
                  <p className={item.isPlaceholder ? 'is-placeholder' : ''}>
                    {item.value}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default AboutMe
