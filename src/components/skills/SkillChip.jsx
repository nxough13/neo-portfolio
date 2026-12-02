import { useId } from 'react'
import { googleSearchUrl } from '../../lib/googleSearch'

// What each level means. Shown in the hover box (the level pill itself only has the one word).
const LEVEL_NOTE = {
  adept: 'Comfortable using it',
  used: 'Built projects with it',
  basic: 'Knows the basics',
  learning: 'Still learning it',
}

// One skill in the pop-up ticket: icon (optional), name and a level pill. Clicking it opens a Google search in a new tab.
// Hovering or focusing the chip shows a small box (same look as the About page hover lists): what the level means, and
// when `usedIn` (optional, titles of the projects that use this skill) has any, a "Used in:" list under it.
// It never gets in the way of the click.
// `placement` = which side of the chip the list opens on: "below" (default) or "above" (for the bottom row).
// `highlight` (optional) = give the chip a short pulse, used when the visitor jumped here from the About page.
// Styles: "Skills redesign" section in index.css.
export default function SkillChip({ item, focusable, usedIn = [], placement = 'below', highlight = false }) {
  const listId = useId()
  const hasList = usedIn.length > 0
  const levelNote = LEVEL_NOTE[item.level.toLowerCase()]
  const hasTip = Boolean(levelNote) || hasList

  const chip = (
    <a
      className={`skills-chip${item.icon ? '' : ' skills-chip--text'}${highlight ? ' skills-chip--flash' : ''}`}
      href={googleSearchUrl(item.name)}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={focusable ? 0 : -1}
      aria-describedby={hasTip ? listId : undefined}
      aria-label={`${item.name}, ${item.level}. Opens a Google search in a new tab`}
    >
      {item.icon && <img className={`skills-chip__icon${item.invertIcon ? ' skills-chip__icon--invert' : ''}`} src={item.icon} alt="" aria-hidden="true" draggable="false" />}
      <span className="skills-chip__text">
        <span className="skills-chip__name">{item.name}</span>
        <span className={`skills-chip__level skills-chip__level--${item.level.toLowerCase()}`}>{item.level}</span>
      </span>
    </a>
  )

  if (!hasTip) return chip

  return (
    <div className="skills-chip-wrap">
      {chip}
      <div id={listId} role="tooltip" className={`skills-usedin skills-usedin--${placement}`}>
        {levelNote && <p className="skills-usedin__level">{levelNote}</p>}
        {hasList && (
          <>
            <p className="skills-usedin__title">Used in:</p>
            <ul className="skills-usedin__list">
              {usedIn.map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
