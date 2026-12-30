import { useRef, useState } from 'react'
import { FiSend } from 'react-icons/fi'
import { sendContactMessage } from '../services/contactService.js'

const initialValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ContactForm() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLock = useRef(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((currentValues) => ({ ...currentValues, [name]: value }))
    setErrors((currentErrors) => ({ ...currentErrors, [name]: '' }))
    setFeedback(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitLock.current) return

    const nextErrors = {}
    if (!values.name.trim()) nextErrors.name = 'Enter your name.'
    if (!values.email.trim()) {
      nextErrors.email = 'Enter your email address.'
    } else if (!emailPattern.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!values.subject.trim()) nextErrors.subject = 'Enter a subject.'
    if (!values.message.trim()) nextErrors.message = 'Enter a message.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFeedback({ type: 'error', message: 'Please correct the highlighted fields.' })
      return
    }

    submitLock.current = true
    setIsSubmitting(true)
    setFeedback(null)
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      })
      setValues(initialValues)
      setErrors({})
      setFeedback({ type: 'success', message: 'Your message was saved. Thank you for getting in touch.' })
    } catch (submitError) {
      setFeedback({
        type: 'error',
        message: submitError.message || 'Your message could not be sent. Please try again.',
      })
    } finally {
      submitLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <section className="contact-form-panel" aria-labelledby="contact-form-heading">
      <div className="contact-section-heading">
        <div>
          <p className="contact-eyebrow">SEND A MESSAGE</p>
          <h2 id="contact-form-heading">Contact form</h2>
        </div>
      </div>
      <p className="contact-form-intro">
        Complete the fields below to send your message securely to the portfolio server.
      </p>

      <form className="contact-form" id="contact-form" noValidate onSubmit={handleSubmit}>
        <div className="contact-form-row">
          <label className="contact-field">
            <span>Full Name</span>
            <input
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              autoComplete="name"
              id="contact-name"
              name="name"
              disabled={isSubmitting}
              onChange={handleChange}
              placeholder="Your name"
              required
              value={values.name}
            />
            {errors.name && <span className="contact-field-error" id="contact-name-error">{errors.name}</span>}
          </label>
          <label className="contact-field">
            <span>Email Address</span>
            <input
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              autoComplete="email"
              id="contact-email"
              name="email"
              disabled={isSubmitting}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              type="email"
              value={values.email}
            />
            {errors.email && <span className="contact-field-error" id="contact-email-error">{errors.email}</span>}
          </label>
        </div>

        <label className="contact-field">
          <span>Subject</span>
          <input
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            id="contact-subject"
            name="subject"
            disabled={isSubmitting}
            onChange={handleChange}
            placeholder="What would you like to discuss?"
            required
            value={values.subject}
          />
          {errors.subject && <span className="contact-field-error" id="contact-subject-error">{errors.subject}</span>}
        </label>

        <label className="contact-field">
          <span>Message</span>
          <textarea
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            id="contact-message"
            name="message"
            disabled={isSubmitting}
            onChange={handleChange}
            placeholder="Write your message..."
            required
            rows="5"
            value={values.message}
          />
          {errors.message && <span className="contact-field-error" id="contact-message-error">{errors.message}</span>}
        </label>

        {feedback && (
          <p className={`contact-form-feedback feedback-${feedback.type}`} role="alert">
            {feedback.message}
          </p>
        )}

        <button className="contact-submit-button" disabled={isSubmitting} type="submit">
          <FiSend aria-hidden="true" />
          {isSubmitting ? 'Sending…' : 'Send Message'}
        </button>
      </form>
    </section>
  )
}

export default ContactForm
