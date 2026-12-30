import { FaGithub, FaLinkedinIn } from 'react-icons/fa'
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi'
import AvailabilitySection from './AvailabilitySection.jsx'
import ContactCard from './ContactCard.jsx'
import ContactForm from './ContactForm.jsx'
import { contactInformation } from '../data/contactData.js'
import './ContactDashboard.css'

function ContactDashboard() {
  const contactCards = [
    {
      title: 'Email Address',
      value: contactInformation.email,
      href: contactInformation.email ? `mailto:${contactInformation.email}` : '',
      placeholder: 'Add an email address',
      icon: FiMail,
    },
    {
      title: 'Phone Number',
      value: contactInformation.phone,
      href: contactInformation.phone ? `tel:${contactInformation.phone}` : '',
      placeholder: 'Add a phone number',
      icon: FiPhone,
    },
    {
      title: 'Location',
      value: contactInformation.location,
      placeholder: 'Add a city and country',
      icon: FiMapPin,
    },
    {
      title: 'GitHub',
      value: contactInformation.githubUrl,
      href: contactInformation.githubUrl,
      placeholder: 'Add a GitHub profile URL',
      icon: FaGithub,
    },
    {
      title: 'LinkedIn',
      value: contactInformation.linkedinUrl,
      href: contactInformation.linkedinUrl,
      placeholder: 'Add a LinkedIn profile URL',
      icon: FaLinkedinIn,
    },
  ]

  return (
    <div className="contact-dashboard">
      <section className="contact-introduction" aria-labelledby="contact-page-heading">
        <p className="contact-eyebrow">GET IN TOUCH</p>
        <h2 id="contact-page-heading">Let&apos;s connect</h2>
        <p>
          Reach out about professional opportunities, collaboration, or a
          software project you would like to discuss.
        </p>
      </section>

      <section className="contact-information-section" aria-labelledby="contact-information-heading">
        <div className="contact-section-heading">
          <div>
            <p className="contact-eyebrow">CONTACT INFORMATION</p>
            <h2 id="contact-information-heading">Ways to reach me</h2>
          </div>
        </div>
        <div className="contact-card-grid">
          {contactCards.map((card) => (
            <ContactCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      <div className="contact-main-grid">
        <AvailabilitySection status={contactInformation.availabilityStatus} />
        <ContactForm />
      </div>
    </div>
  )
}

export default ContactDashboard
