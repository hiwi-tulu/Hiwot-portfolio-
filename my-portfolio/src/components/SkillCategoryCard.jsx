import {
  FiCode,
  FiDatabase,
  FiMonitor,
  FiPenTool,
  FiShare2,
  FiServer,
  FiTool,
} from 'react-icons/fi'
import './SkillCategoryCard.css'

const categoryIcons = {
  code: FiCode,
  database: FiDatabase,
  design: FiPenTool,
  monitor: FiMonitor,
  network: FiShare2,
  server: FiServer,
  tool: FiTool,
}

function SkillCategoryCard({ category, count, isActive, onSelect }) {
  const Icon = categoryIcons[category.icon] ?? FiCode

  return (
    <button
      aria-pressed={isActive}
      className={`skill-category-card${isActive ? ' is-active' : ''}`}
      onClick={onSelect}
      type="button"
    >
      <span className="category-card-icon">
        <Icon aria-hidden="true" />
      </span>
      <span className="category-card-copy">
        <span className="category-card-title">{category.label}</span>
        <span className="category-card-description">{category.description}</span>
        <span className="category-card-count">
          {count} {count === 1 ? 'skill' : 'skills'}
        </span>
      </span>
    </button>
  )
}

export default SkillCategoryCard
