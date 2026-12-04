// Owner: Claude
// The skills pop-up for phones. Same content as the desktop ticket pop-up (data/skills.js):
//   Technical (with the "Other Technical Skills" view), Tools & Design, and Soft Skills.
// Chips open a Google search in a new tab. Prev / next buttons at the bottom switch ticket.
// `highlight` = a skill the visitor tapped on the About page: its chip pulses and scrolls into view.

import { useEffect, useRef, useState } from 'react'
import MobileSheet from './MobileSheet'
import { SKILL_TICKETS, projectsUsing, sameSkill } from '../data/skills'
import { googleSearchUrl } from '../lib/googleSearch'

const pad = (n) => String(n).padStart(2, '0')

const LEVEL_NOTE = {
  Adept: 'Comfortable using it',
  Used: 'Built projects with it',
  Basic: 'Knows the basics',
  Learning: 'Still learning it',
}

function Chip({ item, flash }) {
  const usedIn = projectsUsing(item.name)
  return (
    <a
      className={`m-chip${item.icon ? '' : ' m-chip--text'}${flash ? ' m-chip--flash' : ''}`}
      href={googleSearchUrl(item.name)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${item.name}, ${item.level}. Opens a Google search in a new tab`}
    >
      {item.icon && <img className="m-chip__icon" src={item.icon} alt="" aria-hidden="true" draggable="false" />}
      <span className="m-chip__text">
        <span className="m-chip__row">
          <span className="m-chip__name">{item.name}</span>
          <span className={`m-level m-level--${item.level.toLowerCase()}`}>{item.level}</span>
        </span>
        {usedIn.length > 0 && <span className="m-chip__used">Used in: {usedIn.join(', ')}</span>}
      </span>
    </a>
  )
}

function Legend({ items }) {
  const levels = Object.keys(LEVEL_NOTE).filter((level) => items.some((item) => item.level === level))
  if (levels.length === 0) return null
  return (
    <ul className="m-legend">
      {levels.map((level) => (
        <li key={level}>
          <span className={`m-level m-level--${level.toLowerCase()}`}>{level}</span> {LEVEL_NOTE[level]}
        </li>
      ))}
    </ul>
  )
}

export default function MobileSkillSheet({ ticketIndex = 0, other = false, highlight = null, onClose }) {
  const [index, setIndex] = useState(ticketIndex)
  const [showOther, setShowOther] = useState(other)
  const bodyRef = useRef(null)
  const total = SKILL_TICKETS.length
  const ticket = SKILL_TICKETS[index]
  const prev = SKILL_TICKETS[(index - 1 + total) % total]
  const next = SKILL_TICKETS[(index + 1) % total]
  const hasOther = Boolean(ticket.other?.length)

  const go = (d) => {
    setIndex((i) => (i + d + total) % total)
    setShowOther(false)
    bodyRef.current?.scrollTo({ top: 0 })
  }

  // a skill jumped to from the About page: bring its chip into view
  useEffect(() => {
    if (!highlight) return undefined
    const timer = setTimeout(() => {
      bodyRef.current?.querySelector('.m-chip--flash')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 450)
    return () => clearTimeout(timer)
  }, [highlight])

  const shownItems = showOther ? ticket.other : (ticket.groups ?? []).flatMap((group) => group.items)
  const isFlash = (item) => Boolean(highlight) && sameSkill(item.name, highlight)

  return (
    <MobileSheet label={ticket.title.join(' ')} onClose={onClose} bodyRef={bodyRef}>
      <p className="m-eyebrow">
        Category {Number(ticket.number)} of {total}
      </p>
      <h2 className="m-sheet-title">{ticket.title.join(' ')}</h2>
      <div className="m-title-bar" aria-hidden="true" />

      {ticket.cards && (
        <div className="m-soft-list">
          {ticket.cards.map((card, i) => (
            <div className="m-soft" key={card.title}>
              <span className="m-soft__no">{pad(i + 1)}</span>
              <h3 className="m-soft__title">{card.title}</h3>
              <p className="m-soft__note">{card.note}</p>
            </div>
          ))}
        </div>
      )}

      {ticket.groups && !showOther &&
        ticket.groups.map((group) => (
          <div className="m-group" key={group.label}>
            <p className="m-label">{group.label}</p>
            <div className="m-chips">
              {group.items.map((item) => (
                <Chip key={item.name} item={item} flash={isFlash(item)} />
              ))}
            </div>
          </div>
        ))}

      {showOther && (
        <div className="m-group">
          <p className="m-label">OTHER TECHNICAL SKILLS</p>
          <div className="m-chips m-chips--text">
            {ticket.other.map((item) => (
              <Chip key={item.name} item={item} flash={isFlash(item)} />
            ))}
          </div>
        </div>
      )}

      {hasOther && (
        <button type="button" className="m-other-toggle" onClick={() => setShowOther((v) => !v)}>
          {showOther ? '<<< Go Back' : 'More technologies →'}
        </button>
      )}

      {!ticket.cards && <Legend items={shownItems} />}

      <nav className="m-sheet-nav" aria-label="Skill tickets">
        <button type="button" onClick={() => go(-1)} aria-label={`Previous ticket: ${prev.title.join(' ')}`}>
          ‹ {prev.title.join(' ')}
        </button>
        <button type="button" onClick={() => go(1)} aria-label={`Next ticket: ${next.title.join(' ')}`}>
          {next.title.join(' ')} ›
        </button>
      </nav>
    </MobileSheet>
  )
}
