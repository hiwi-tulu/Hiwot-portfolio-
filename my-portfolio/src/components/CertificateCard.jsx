import { FiExternalLink, FiFileText } from 'react-icons/fi'

function CertificateCard({ certificate }) {
  const issueDate = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${certificate.issue_date}T00:00:00`))

  return (
    <article className="certificate-card">
      {certificate.file_type === 'image' ? (
        <img
          alt={`${certificate.title} certificate`}
          className="certificate-image"
          loading="lazy"
          src={certificate.file_url}
        />
      ) : (
        <iframe
          className="certificate-pdf-preview"
          loading="lazy"
          sandbox="allow-scripts"
          src={certificate.file_url}
          title={`${certificate.title} PDF preview`}
        />
      )}
      <div className="certificate-card-content">
        <h4>{certificate.title}</h4>
        <p className="certificate-issuer">{certificate.issuer}</p>
        <p className="certificate-date">{issueDate}</p>
        <div className="certificate-links">
          <a href={certificate.file_url} rel="noopener noreferrer" target="_blank">
            <FiFileText aria-hidden="true" />
            View certificate
            <FiExternalLink aria-hidden="true" />
          </a>
          {certificate.credential_url && (
            <a href={certificate.credential_url} rel="noopener noreferrer" target="_blank">
              <FiExternalLink aria-hidden="true" />
              Verify
              <FiExternalLink aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default CertificateCard
