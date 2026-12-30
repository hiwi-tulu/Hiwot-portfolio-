import { useState } from 'react'
import { FiInfo } from 'react-icons/fi'
import { skillCategories, skills } from '../data/skillData.js'
import SkillCard from './SkillCard.jsx'
import SkillCategoryCard from './SkillCategoryCard.jsx'
import './SkillsDashboard.css'

function SkillsDashboard() {
  const [activeCategory, setActiveCategory] = useState('all')
  const hasSampleSkills = skills.some((skill) => skill.isPlaceholder)
  const visibleSkills = activeCategory === 'all'
    ? skills
    : skills.filter((skill) => skill.categoryId === activeCategory)
  const activeCategoryLabel = skillCategories.find(
    (category) => category.id === activeCategory,
  )?.label

  return (
    <div className="skills-dashboard">
      <section className="skills-introduction" aria-labelledby="skills-heading">
        <p className="skills-eyebrow">TECHNICAL PROFILE</p>
        <h2 id="skills-heading">My Technical Skills</h2>
        <p>
          {hasSampleSkills
            ? 'Browse sample languages, frameworks, and tools by category. Replace the examples with technologies that reflect your actual experience.'
            : 'Discover my technical knowledge in programming languages, web development, databases, networking, and software development. I continuously work to improve these skills through learning and practical projects.'}
        </p>
      </section>

      {hasSampleSkills && (
        <div className="skills-sample-notice" role="note">
          <FiInfo aria-hidden="true" />
          <p>
            Entries marked Sample are placeholders. Replace them with skills
            that reflect your experience. No proficiency levels are assumed.
          </p>
        </div>
      )}

      <section className="skills-categories" aria-labelledby="category-heading">
        <div className="skills-section-heading">
          <div>
            <p className="skills-eyebrow">BROWSE SKILLS</p>
            <h3 id="category-heading">Choose a category</h3>
          </div>
          <button
            aria-pressed={activeCategory === 'all'}
            className={`all-categories-button${activeCategory === 'all' ? ' is-active' : ''}`}
            onClick={() => setActiveCategory('all')}
            type="button"
          >
            All categories
          </button>
        </div>

        <div className="skill-category-grid">
          {skillCategories.map((category) => (
            <SkillCategoryCard
              key={category.id}
              category={category}
              count={skills.filter((skill) => skill.categoryId === category.id).length}
              isActive={activeCategory === category.id}
              onSelect={() => setActiveCategory(category.id)}
            />
          ))}
        </div>
      </section>

      <section className="skills-results" aria-labelledby="skills-results-heading">
        <div className="skills-section-heading results-heading">
          <div>
            <p className="skills-eyebrow">SKILL DIRECTORY</p>
            <h3 id="skills-results-heading">
              {activeCategoryLabel ?? 'All skills'}
            </h3>
          </div>
          <span className="skills-result-count" aria-live="polite">
            {visibleSkills.length} {visibleSkills.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {visibleSkills.length > 0 ? (
          <div className="skill-card-grid" aria-live="polite">
            {visibleSkills.map((skill) => {
              const categoryLabel = skillCategories.find(
                (category) => category.id === skill.categoryId,
              )?.label ?? 'Other'

              return (
                <SkillCard
                  key={skill.id}
                  categoryLabel={categoryLabel}
                  skill={skill}
                />
              )
            })}
          </div>
        ) : (
          <p className="skills-empty-state">
            There are no skills in this category yet. Add one in
            {' '}src/data/skillData.js.
          </p>
        )}
      </section>
    </div>
  )
}

export default SkillsDashboard
