function ContactCard({ href, icon: Icon, placeholder, title, value }) {
  return (
    <article className="contact-card">
      <span className="contact-card-icon">
        <Icon aria-hidden="true" />
      </span>
      <div className="contact-card-copy">
        <h3>{title}</h3>
        {value ? (
          href ? (
            <a href={href} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} target={href.startsWith('http') ? '_blank' : undefined}>
              {value}
            </a>
          ) : (
            <p>{value}</p>
          )
        ) : (
          <p className="contact-placeholder">{placeholder}</p>
        )}
      </div>
    </article>
  )
}

export default ContactCard
