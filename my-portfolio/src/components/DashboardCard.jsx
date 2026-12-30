import { FiArrowUpRight } from 'react-icons/fi'
import './DashboardCard.css'

function DashboardCard({ description, icon: Icon, onClick, title, tone }) {
  return (
    <button className="dashboard-card" onClick={onClick} type="button">
      <span className={`card-icon card-icon-${tone}`}>
        <Icon aria-hidden="true" />
      </span>
      <span className="card-title-row">
        <span className="card-title">{title}</span>
        <FiArrowUpRight aria-hidden="true" className="card-arrow" />
      </span>
      <span className="card-description">{description}</span>
      <span className="card-link-label">Explore section</span>
    </button>
  )
}

export default DashboardCard
