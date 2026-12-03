// Owner: Claude
// Mobile About: the four name boxes, the bio, tap-to-open lists (instead of desktop hover lists), VIEW RESUME,
// and the school + location tickets. All text comes from data/about.js, same as desktop.

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import MobileSection from './MobileSection'
import MobileTicket from './MobileTicket'
import { useMobile } from './mobileContext'
import { ABOUT, ABOUT_LISTS, RESUME_URL } from '../data/about'
import { findSkill } from '../data/skills'
import { EASE } from '../lib/timing'

const HEADER = [
  { value: ABOUT.age, caption: 'Age' },
  { value: ABOUT.firstName, caption: 'First Name' },
  { value: ABOUT.middleName, caption: 'Middle Name' },
  { value: ABOUT.lastName, caption: 'Last Name' },
]

// "plain **highlighted** plain" -> the ** parts are drawn red (.about-key in index.css)
function renderBio(text) {
  return text.split('**').map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="about-key">
        {part}
      </strong>
    ) : (
      part
    ),
  )
}

function Accordion({ id, label, open, onToggle, children }) {
  const reduce = useReducedMotion()
  return (
    <div className="m-acc" data-open={open}>
      <button type="button" className="m-acc__head" aria-expanded={open} aria-controls={`m-acc-${id}`} onClick={onToggle}>
        <span className="m-acc__label">{label}</span>
        <svg className="m-acc__arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            id={`m-acc-${id}`}
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            style={{ overflow: 'hidden' }}
          >
            <div className="m-acc__box">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function MobileAbout() {
  const { openSkill } = useMobile()
  const [openId, setOpenId] = useState(null)

  // a name that is on the Skills page becomes a button that opens its ticket
  const renderItem = (item) => (
    <li key={item}>
      {findSkill(item) ? (
        <button type="button" className="m-link" onClick={() => openSkill(item)}>
          {item}
        </button>
      ) : (
        item
      )}
    </li>
  )

  const renderList = (list) => {
    if (list.outline) {
      return (
        <div className="m-outline">
          {list.outline.map((entry) =>
            typeof entry === 'string' ? (
              <p key={entry}>{entry}</p>
            ) : (
              <div key={entry.label}>
                <p>{entry.label}</p>
                <ul className="m-outline__list">{entry.items.map(renderItem)}</ul>
              </div>
            ),
          )}
        </div>
      )
    }
    if (list.groups) {
      return (
        <div className="m-rows">
          {list.groups.map((row) => (
            <div className="m-row" key={row.label}>
              <p className="m-row__label">{row.label}</p>
              <ul className="m-row__items">{row.items.map(renderItem)}</ul>
            </div>
          ))}
        </div>
      )
    }
    return <ul className="m-row__items">{list.items.map(renderItem)}</ul>
  }

  return (
    <MobileSection id="about" title="ABOUT">
      <div className="m-names">
        {HEADER.map((col) => (
          <div className="m-names__cell" key={col.caption}>
            <p className="m-names__value">{col.value}</p>
            <p className="m-names__cap">{col.caption}</p>
          </div>
        ))}
      </div>

      <p className="m-bio">{renderBio(ABOUT.bio)}</p>

      <div className="m-lists">
        {ABOUT_LISTS.map((list) => (
          <Accordion
            key={list.id}
            id={list.id}
            label={list.label}
            open={openId === list.id}
            onToggle={() => setOpenId((current) => (current === list.id ? null : list.id))}
          >
            {renderList(list)}
          </Accordion>
        ))}
        <a className="m-acc__head m-acc__head--link" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
          <span className="m-acc__label">VIEW RESUME</span>
          <span className="m-acc__go" aria-hidden="true">
            &gt;&gt;&gt;
          </span>
        </a>
      </div>

      <div className="m-tickets">
        <MobileTicket as="a" href={ABOUT.schoolUrl} target="_blank" rel="noopener noreferrer" width={280} height={54} fontSize={22} tilt={0}>
          {ABOUT.school}
        </MobileTicket>
        <p className="m-caption">{ABOUT.schoolFull}</p>
        <span className="m-connector" aria-hidden="true" />
        <MobileTicket as="a" href={ABOUT.locationUrl} target="_blank" rel="noopener noreferrer" width={280} height={54} fontSize={22} tilt={0}>
          {ABOUT.location}
        </MobileTicket>
      </div>
    </MobileSection>
  )
}
