import { FiArrowUpRight, FiMessageCircle } from 'react-icons/fi'

function AvailabilitySection({ status }) {
  return (
    <section className="availability-section" aria-labelledby="availability-heading">
      <span className="availability-icon"><FiMessageCircle aria-hidden="true" /></span>
      <p className="contact-eyebrow">OPEN CONVERSATION</p>
      <h2 id="availability-heading">Let&apos;s Work Together</h2>
      <p className="availability-description">
        Recruiters, employers, and collaborators are welcome to get in touch
        to discuss professional opportunities and software projects.
      </p>
      <div className="availability-status">
        <span className={`availability-indicator${status ? ' is-set' : ''}`} />
        <span>Availability:</span>
        <strong>{status || 'Not specified'}</strong>
      </div>
      <p className="availability-edit-note">
        Edit this status in src/data/contactData.js when you are ready.
      </p>
      <a className="availability-form-link" href="#contact-form">
        Send a message
        <FiArrowUpRight aria-hidden="true" />
      </a>
    </section>
  )
}

export default AvailabilitySection
