// One soft skill in the pop-up ticket: a number, the skill name and a short note. Not clickable.
// The notes are drafts (see data/skills.js). Styles: "Skills redesign" section in index.css.
export default function SoftSkillCard({ card, number }) {
  return (
    <div className="skills-soft-card">
      <div className="skills-soft-card__top">
        <span className="skills-soft-card__no">{number}</span>
        <span className="skills-soft-card__title">{card.title}</span>
      </div>
      <p className="skills-soft-card__note">{card.note}</p>
    </div>
  )
}
