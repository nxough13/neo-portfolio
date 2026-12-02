// Owner: Claude, see PLAN.md section 11.2
// The About section. Layout matches Figma frame "Desktop - 2" (node 16:102), positions in design pixels.
// All text lives in data/about.js. The socials row, nav, scroll badge and curtain come from the stage layer.
//
// Fade order, plays once when the section first comes into view (PLAN.md 12.3). It starts after the stage has
// finished its own movements (ARRIVE.contentStart in lib/timing.js), then one piece at a time:
//   1) title  ->  2) age + names with their labels  ->  3) bio  ->  4) red line  ->  5) hover labels  ->  6) tickets

import { Fragment, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Section from '../ui/Section'
import ChalkText from '../ui/ChalkText'
import TicketButton from '../ui/TicketButton'
import HoverListItem from '../ui/HoverListItem'
import { useStage } from '../../context/StageContext'
import { ABOUT, ABOUT_LISTS, RESUME_TOP, RESUME_URL } from '../../data/about'
import { findSkill } from '../../data/skills'
import { u, fs } from '../../lib/units'
import { ARRIVE, EASE, HOVER, SECTION } from '../../lib/timing'

// ---- text styles -------------------------------------------------------------------------------

const nameStyle = {
  margin: 0,
  fontFamily: 'var(--font-plex)',
  fontWeight: 700,
  fontSize: fs(64),
  lineHeight: 1.4,
  color: '#fff',
  whiteSpace: 'nowrap',
}

const captionStyle = {
  position: 'absolute',
  left: '50%',
  top: u(84),
  margin: 0,
  transform: 'translateX(-50%)',
  fontFamily: 'var(--font-label)',
  fontSize: fs(24),
  letterSpacing: u(3.84),
  lineHeight: 1.4,
  color: 'var(--color-label-red)',
  whiteSpace: 'nowrap',
}

// Bio letter spacing (design px). The Figma draft used 3.84 (same as the hover labels); tighter reads easier.
// Try values between 1.5 and 3.84 and see what you like.
const BIO_TRACKING = 2.2

// Turns "plain **highlighted** plain" into text where the **...** parts are wrapped in <strong className="about-key">.
// (Days One has no bold weight, so the highlight is a colour, see .about-key in index.css.)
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

// School + location tickets (design px). The gap between them holds the connector line.
const TICKET_LEFT = 1339
const TICKET_W = 400
const TICKET_H = 62
const STUB_W = 28 // same stub width as TicketButton, so the connector sits in the middle of the text area
const SCHOOL_TOP = 733
const LOCATION_TOP = 827

// Header columns: age, first, middle, last. `cx` = centre x in Figma pixels, `tracking` = letter spacing from Figma.
const HEADER = [
  { value: ABOUT.age, caption: 'Age', cx: 647, tracking: -1.28 },
  { value: ABOUT.firstName, caption: 'First Name', cx: 946, tracking: -1.28 },
  { value: ABOUT.middleName, caption: 'Middle Name', cx: 1335, tracking: 0.64 },
  { value: ABOUT.lastName, caption: 'Last Name', cx: 1673, tracking: 1.28 },
]

// ---- component -----------------------------------------------------------------------------------

export default function About() {
  const reduceMotion = useReducedMotion()
  const { requestSkill } = useStage()
  const [openId, setOpenId] = useState(null) // which hover list is open (only one at a time)
  const [pinnedId, setPinnedId] = useState(null) // the list a mouse click pinned open (stays open until clicked again)
  const [schoolNote, setSchoolNote] = useState(false) // the full school name beside the school ticket

  // Close the open list on Escape, or when tapping/clicking anywhere that is not a hover label
  useEffect(() => {
    if (!openId) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenId(null)
        setPinnedId(null)
      }
    }
    const onDown = (e) => {
      if (!e.target.closest('[data-about-item]')) {
        setOpenId(null)
        setPinnedId(null)
      }
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [openId])

  // The school note closes on Escape, or on a tap/click anywhere except the school ticket itself
  useEffect(() => {
    if (!schoolNote) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setSchoolNote(false)
    }
    const onDown = (e) => {
      if (!e.target.closest('[data-school-ticket]')) setSchoolNote(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [schoolNote])

  // Clicking a skill in TOOLS or LANGUAGES goes to the Skills page and opens the ticket that skill is on
  const openSkill = (name) => {
    setOpenId(null)
    setPinnedId(null)
    requestSkill(name)
  }

    // NOTE for Claude: original fade entrance. The new slide-from-down animation is directly below.
    // One entrance step. `order` = its place in the sequence (0 = first). Each step fades in (the last one also
    // slides up) one SECTION.aboutStep after the one before it, after the stage's own movements are done.
    /*
    const step = (order, rise = 0) => ({
      hidden: { opacity: 0, y: reduceMotion ? 0 : rise },
      show: {
        opacity: 1,
        y: 0,
        transition: reduceMotion
          ? { duration: 0.2 }
          : { delay: ARRIVE.contentStart + order * SECTION.aboutStep, duration: SECTION.aboutStep, ease: EASE },
      },
    })
    */

    // Same timing as the original fade, but every About element slides up from below.
    // It keeps the existing stagger and section arrival delay, while changing only the entrance motion.
    const step = (order) => ({
      hidden: {
        opacity: 0,
        y: reduceMotion ? 0 : SECTION.slideUpDistance,
      },
      show: {
        opacity: 1,
        y: 0,
        transition: reduceMotion
          ? { duration: 0.2 }
          : { delay: ARRIVE.contentStart + order * SECTION.aboutStep, duration: SECTION.aboutStep, ease: EASE },
      },
    })

  // Every group fills the design canvas but lets clicks pass through, except the real controls inside it.
  // willChange gets each group onto its own layer before it animates, which helps the first run stay smooth.
  const group = { position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'opacity, transform' }
  const itemOf = (id) => ({
    isOpen: openId === id,
    isPinned: pinnedId === id,
    // hovering a list opens it (and drops the pin of any other list)
    onOpen: () => {
      setOpenId(id)
      setPinnedId((current) => (current === id ? current : null))
    },
    onClose: () => {
      setOpenId((current) => (current === id ? null : current))
      setPinnedId((current) => (current === id ? null : current))
    },
    // touch / keyboard: open or close
    onToggle: () => {
      setPinnedId(null)
      setOpenId((current) => (current === id ? null : id))
    },
    // mouse click: pin the list open, or close it if it was already pinned
    onPin: () => {
      if (pinnedId === id) {
        setPinnedId(null)
        setOpenId((current) => (current === id ? null : current))
      } else {
        setOpenId(id)
        setPinnedId(id)
      }
    },
  })

  return (
    <Section id="about" label="About">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* 1) title */}
        <motion.div variants={step(0)} style={group}>
          <ChalkText
            as="h2"
            style={{
              position: 'absolute',
              left: u(1614.5),
              top: u(30),
              transform: 'translateX(-50%)',
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: fs(128),
              lineHeight: 'normal',
              color: '#fff',
              whiteSpace: 'nowrap',
            }}
          >
            ABOUT
          </ChalkText>
        </motion.div>

        {/* 2) age + names, each with its label below */}
        <motion.div variants={step(1)} style={group}>
          {HEADER.map((col) => (
            <div
              key={col.caption}
              style={{
                position: 'absolute',
                left: u(col.cx),
                top: u(228),
                transform: 'translateX(-50%)',
              }}
            >
              <p style={{ ...nameStyle, letterSpacing: u(col.tracking) }}>{col.value}</p>
              <p style={captionStyle}>{col.caption}</p>
            </div>
          ))}
        </motion.div>

        {/* 3) bio */}
        <motion.div variants={step(2)} style={group}>
          <p
            style={{
              position: 'absolute',
              left: u(601),
              top: u(389),
              width: u(618),
              margin: 0,
              fontFamily: 'var(--font-label)',
              fontSize: fs(24),
              letterSpacing: u(BIO_TRACKING),
              lineHeight: 1.4,
              color: '#fff',
            }}
          >
            {renderBio(ABOUT.bio)}
          </p>
        </motion.div>

        {/* 4) red vertical line */}
        <motion.div variants={step(3)} style={group}>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: u(1343),
              top: u(395.5),
              width: u(4.5),
              height: u(281.5), // ends level with the bottom of the last hover label (RESUME_TOP + 34 - top)
              background: '#a30d16', // PLACEHOLDER: same red as the nav line, check it in Figma Dev Mode
            }}
          />
        </motion.div>

        {/* 5) hover labels */}
        <motion.div variants={step(4)} style={group}>
          {ABOUT_LISTS.map((list) => {
            // One skill: a button that jumps to the Skills page (plain text for things not listed there, like hobbies)
            const renderItem = (item) => (
              <li key={item}>
                {findSkill(item) ? (
                  <button type="button" onClick={() => openSkill(item)} className="about-link">
                    {item}
                  </button>
                ) : (
                  item
                )}
              </li>
            )
            const rowStyle = { display: 'flex', flexWrap: 'wrap', gap: `${u(8)} ${u(26)}`, margin: 0, padding: 0, listStyle: 'none' }

            return (
              <HoverListItem
                key={list.id}
                id={list.id}
                label={list.label}
                top={list.top}
                maxWidth={list.groups ? 640 : undefined}
                {...itemOf(list.id)}
              >
                {list.outline ? (
                  // Hobbies, laid out as typed in data/about.js: a heading with a bulleted list under it, then single lines
                  <div style={{ display: 'flex', flexDirection: 'column', gap: u(6) }}>
                    {list.outline.map((entry) =>
                      typeof entry === 'string' ? (
                        <p key={entry} style={{ margin: 0 }}>
                          {entry}
                        </p>
                      ) : (
                        <div key={entry.label} style={{ marginBottom: u(10) }}>
                          <p style={{ margin: 0 }}>{entry.label}</p>
                          <ul style={{ margin: `${u(6)} 0 0`, padding: `0 0 0 ${u(28)}`, listStyle: 'disc', display: 'flex', flexDirection: 'column', gap: u(4) }}>
                            {entry.items.map(renderItem)}
                          </ul>
                        </div>
                      ),
                    )}
                  </div>
                ) : list.groups ? (
                  // Labelled rows: a small red label on the left, the skills of that row next to it, a thin line between rows
                  <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr' }}>
                    {list.groups.map((row, i) => {
                      const edge = i > 0 ? '1px solid rgba(255, 255, 255, 0.22)' : 'none'
                      const padTop = u(i > 0 ? 11 : 0)
                      const padBottom = u(i < list.groups.length - 1 ? 11 : 0)
                      return (
                        <Fragment key={row.label}>
                          <p
                            style={{
                              margin: 0,
                              paddingTop: padTop,
                              paddingBottom: padBottom,
                              paddingRight: u(30),
                              borderTop: edge,
                              alignSelf: 'start',
                              fontSize: fs(15),
                              letterSpacing: u(2.6),
                              lineHeight: 1.9,
                              color: 'var(--color-accent-red)',
                            }}
                          >
                            {row.label}
                          </p>
                          <ul style={{ ...rowStyle, paddingTop: padTop, paddingBottom: padBottom, borderTop: edge }}>
                            {row.items.map(renderItem)}
                          </ul>
                        </Fragment>
                      )
                    })}
                  </div>
                ) : (
                  <ul style={rowStyle}>{list.items.map(renderItem)}</ul>
                )}
              </HoverListItem>
            )
          })}

          {/* No list: a plain link that opens the resume in a new tab */}
          <HoverListItem id="resume" label="VIEW RESUME" top={RESUME_TOP} href={RESUME_URL} />
        </motion.div>

        {/* 6) school + location tickets, joined by a dashed connector */}
        <motion.div variants={step(5, SECTION.slideUpDistance)} style={group}>
          <TicketButton
            as="a"
            href={ABOUT.schoolUrl}
            target="_blank"
            rel="noopener noreferrer"
            width={TICKET_W}
            height={TICKET_H}
            fontSize={34}
            style={{ left: u(TICKET_LEFT), top: u(SCHOOL_TOP), '--ticket-tilt': '0deg' }}
            data-school-ticket=""
            aria-describedby={schoolNote ? 'school-note' : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setSchoolNote(true)
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') setSchoolNote(false)
            }}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) setSchoolNote(true) // keyboard only, a touch tap does not count
            }}
            onBlur={() => setSchoolNote(false)}
            onClick={(e) => {
              // Touch / pen: the first tap shows the full name, the second tap opens the Google search
              if (!schoolNote && e.nativeEvent.pointerType !== 'mouse') {
                e.preventDefault()
                setSchoolNote(true)
              }
            }}
          >
            {ABOUT.school}
          </TicketButton>

          {/* full school name: same look and slide-out as the hover lists, to the left of the ticket */}
          <AnimatePresence>
            {schoolNote && (
              <div
                style={{
                  position: 'absolute',
                  right: u(1920 - TICKET_LEFT + 30),
                  top: u(SCHOOL_TOP),
                  height: u(TICKET_H),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  pointerEvents: 'none',
                }}
              >
                <motion.div
                  id="school-note"
                  role="tooltip"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                  transition={{ duration: HOVER.fast + 0.05, ease: EASE }}
                  style={{
                    flex: 'none',
                    boxSizing: 'border-box',
                    width: 'max-content',
                    maxWidth: u(520),
                    padding: `${u(18)} ${u(26)}`,
                    background: '#000',
                    border: '1px solid #fff',
                    borderRadius: u(20),
                    color: '#fff',
                    fontFamily: 'var(--font-label)',
                    fontSize: fs(20),
                    letterSpacing: u(3.2),
                    lineHeight: 1.4,
                  }}
                >
                  {ABOUT.schoolFull}
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* connector: dashed line with a dot at each end, running from one ticket to the other */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 10 ${LOCATION_TOP - SCHOOL_TOP - TICKET_H}`}
            style={{
              position: 'absolute',
              left: u(TICKET_LEFT + (TICKET_W - STUB_W) / 2 - 5),
              top: u(SCHOOL_TOP + TICKET_H),
              width: u(10),
              height: u(LOCATION_TOP - SCHOOL_TOP - TICKET_H),
              overflow: 'visible',
            }}
          >
            <line
              x1="5"
              y1="0"
              x2="5"
              y2={LOCATION_TOP - SCHOOL_TOP - TICKET_H}
              stroke="#fff"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="5" cy="0" r="4" fill="#fff" />
            <circle cx="5" cy={LOCATION_TOP - SCHOOL_TOP - TICKET_H} r="4" fill="#fff" />
          </svg>

          <TicketButton
            as="a"
            href={ABOUT.locationUrl}
            target="_blank"
            rel="noopener noreferrer"
            width={TICKET_W}
            height={TICKET_H}
            fontSize={34}
            style={{ left: u(TICKET_LEFT), top: u(LOCATION_TOP), '--ticket-tilt': '0deg' }}
          >
            {ABOUT.location}
          </TicketButton>
        </motion.div>
      </motion.div>
    </Section>
  )
}
