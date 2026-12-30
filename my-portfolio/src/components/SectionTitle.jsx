import './SectionTitle.css'

function SectionTitle({ description, eyebrow, id, title }) {
  return (
    <div className="section-title-block">
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      <h2 className="section-heading" id={id}>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}

export default SectionTitle
