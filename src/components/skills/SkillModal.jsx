// Skills redesign, Phases F + G: the pop-up ticket.
// Shown (in a portal, above the whole stage) after a small ticket was clicked. Parts, back to front:
//   1. the blur overlay (only its opacity animates)
//   2. a full-width film strip that rides in from the right
//   3. the big ticket that rides in on it, with the category's skills printed on the red panel
// What `phase` means (the order itself lives in components/sections/Skills.jsx):
//   exiting   the small ticket is sliding off; the overlay fades in; nothing else is visible yet
//   entering  strip + big ticket slide in            open      text fades up, the pop-up can be used
//   closing   text fades, then strip + ticket leave  returning the small ticket slides back (this is still mounted)
// Timings: SKILLS_MODAL in lib/timing.js. Styles: "Skills redesign" section in index.css (sizes there are in cqw,
// a percentage of the big ticket's width, so the whole layout scales with the ticket).
// The < > buttons (and the Left / Right arrow keys) swap to the previous / next ticket without closing: the printed text
// fades out and the next ticket's text fades up. Skills.jsx does the swap (onPrev / onNext) and moves the small tickets.

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { EXIT_DIR, SKILLS_MODAL as M } from '../../lib/timing'
import { SKILL_TICKETS, getSkillTicketCount, projectsUsing, sameSkill } from '../../data/skills'
import { u } from '../../lib/units'
import SkillChip from './SkillChip'
import SoftSkillCard from './SoftSkillCard'

const TICKET_W = 1600 // design px wide; the height follows the image (1881 x 836). Everything on it scales with this

// Strip image measurements: the same as in SkillsRail.jsx (the film only fills part of strip.webp).
const STRIP_IMG = { width: 2172, height: 724, filmX: 24, filmY: 179, filmWidth: 2125, filmHeight: 347 }
const STRIP_H = 190 // design px thick
const FILM_SCALE = STRIP_H / STRIP_IMG.filmHeight
const TILE_W = STRIP_IMG.filmWidth * FILM_SCALE
const TILE_OVERLAP = 1
const TILE_COUNT = 7 // enough to cover very wide screens
const TRACK_W = TILE_COUNT * (TILE_W - TILE_OVERLAP) + TILE_OVERLAP
const RUN_PERCENT = (M.film.run / TRACK_W) * 100 // translate % is relative to the track itself

const ENTER_X = '110vw' // things always arrive from the right
const LEAVE_X = `${EXIT_DIR * 110}vw` // and leave towards EXIT_DIR (lib/timing.js)
const FOCUSABLE = 'a[href], button:not([disabled])'

export default function SkillModal({ ticket, focusSkill, phase, reduceMotion, onPrev, onNext, onClose }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const navRef = useRef({}) // always the latest onPrev / onNext, so the key handler below does not have to be re-attached
  // Technical ticket only: show "Other Technical Skills" instead of the main groups.
  // Opened from the About page with a skill that lives in "Other Technical Skills"? Then start on that view.
  const [showOther, setShowOther] = useState(() => Boolean(focusSkill && ticket.other?.some((s) => sameSkill(s.name, focusSkill))))
  const lastTicketId = useRef(ticket.id)
  useEffect(() => {
    if (lastTicketId.current === ticket.id) return
    lastTicketId.current = ticket.id
    setShowOther(false) // moving to a different ticket always opens its main view
  }, [ticket.id])
  useEffect(() => {
    navRef.current = { onPrev, onNext }
  })

  const railIn = phase === 'entering' || phase === 'open'
  const leaving = phase === 'closing' || phase === 'returning'
  const overlayOn = phase === 'exiting' || railIn
  const contentOn = phase === 'open'
  const filmRuns = !reduceMotion && phase !== 'exiting'

  // Esc closes, Tab stays inside the pop-up, and focus starts on the close button.
  useEffect(() => {
    if (phase !== 'open') return undefined
    closeRef.current?.focus({ preventScroll: true })

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
        return
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        if (event.key === 'ArrowRight') navRef.current.onNext?.()
        else navRef.current.onPrev?.()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...(dialogRef.current?.querySelectorAll(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null) // skip the hidden view
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [phase, onClose])

  // ---- animation values ---------------------------------------------------------------------------------------
  const enterTransition = { duration: M.enter.duration, ease: M.enter.ease }
  const leaveTransition = { delay: M.leave.delay, duration: M.leave.duration, ease: M.leave.ease }
  const fade = { duration: M.reducedDuration }

  const overlayTransition = overlayOn
    ? { duration: M.overlayIn.duration, delay: reduceMotion ? 0 : M.overlayIn.delay }
    : { duration: M.overlayOut.duration, delay: reduceMotion ? 0 : M.overlayOut.delay }

  const stripTarget = railIn ? 0 : leaving ? LEAVE_X : ENTER_X
  const ticketTarget = railIn
    ? { x: 0 }
    : leaving
      ? { x: LEAVE_X }
      : { x: ENTER_X }

  const item = {
    hide: { opacity: 0, y: reduceMotion ? 0 : M.content.rise, transition: { duration: M.content.outDuration } },
    show: { opacity: 1, y: 0, transition: { duration: M.content.duration, ease: M.enter.ease } },
  }
  const group = {
    hide: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : M.content.stagger, delayChildren: 0.05 } },
  }

  const total = String(SKILL_TICKETS.length).padStart(2, '0')
  const hasOther = Boolean(ticket.other?.length)
  const otherOn = hasOther && showOther
  const count = String(otherOn ? ticket.other.length : getSkillTicketCount(ticket)).padStart(2, '0')
  const focusable = contentOn
  // the tickets before and after this one (wrapping around), named on the < > buttons for screen readers
  const position = SKILL_TICKETS.indexOf(ticket)
  const prevTicket = SKILL_TICKETS[(position - 1 + SKILL_TICKETS.length) % SKILL_TICKETS.length]
  const nextTicket = SKILL_TICKETS[(position + 1) % SKILL_TICKETS.length]

  return createPortal(
    <>
      {/* 1. blur overlay: only the opacity animates (cheaper than animating the blur itself) */}
      <motion.div
        className="skills-overlay"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: overlayOn ? 1 : 0 }}
        transition={overlayTransition}
        onClick={() => {
          if (phase === 'open') onClose()
        }}
      />

      {/* 2. the film strip the big ticket rides on */}
      <motion.div
        aria-hidden="true"
        className="skills-modal-strip"
        style={{ height: u(STRIP_H) }}
        initial={reduceMotion ? { opacity: 0 } : { x: ENTER_X }}
        animate={reduceMotion ? { opacity: railIn ? 1 : 0 } : { x: stripTarget }}
        transition={reduceMotion ? fade : railIn ? enterTransition : leaveTransition}
      >
        {/* the film keeps running along the strip while it slides in, then glides to a stop */}
        <motion.div
          style={{ display: 'flex', width: 'max-content', height: '100%', marginLeft: u(-TILE_W), opacity: 0.95 }}
          initial={{ x: '0%' }}
          animate={{ x: filmRuns ? `-${RUN_PERCENT}%` : '0%' }}
          transition={filmRuns ? { duration: M.film.duration, ease: M.film.ease } : { duration: 0 }}
        >
          {Array.from({ length: TILE_COUNT }, (_, tile) => (
            <div
              key={tile}
              style={{
                position: 'relative',
                flex: 'none',
                width: u(TILE_W),
                height: u(STRIP_H),
                marginRight: tile === TILE_COUNT - 1 ? 0 : u(-TILE_OVERLAP),
                overflow: 'hidden',
              }}
            >
              <img
                src="/skills/strip.webp"
                alt=""
                aria-hidden="true"
                draggable="false"
                style={{
                  position: 'absolute',
                  left: u(-STRIP_IMG.filmX * FILM_SCALE),
                  top: u(-STRIP_IMG.filmY * FILM_SCALE),
                  width: u(STRIP_IMG.width * FILM_SCALE),
                  height: u(STRIP_IMG.height * FILM_SCALE),
                  maxWidth: 'none',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* 3. the big ticket */}
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="skills-modal-ticket"
        style={{ width: u(TICKET_W) }}
        initial={reduceMotion ? { opacity: 0 } : { x: ENTER_X }}
        animate={reduceMotion ? { opacity: railIn ? 1 : 0 } : ticketTarget}
        transition={
          reduceMotion
            ? fade
            : railIn
              ? enterTransition
              : leaveTransition
        }
      >
        <img className="skills-modal-ticket__art" src="/skills/ticket.webp" alt="" aria-hidden="true" draggable="false" />

        {/* everything printed on the ticket fades up one piece at a time once the ticket has arrived.
            It is keyed by the ticket, so moving to another ticket fades this one out and the next one in. */}
        <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={ticket.id}
          className="skills-modal-layer"
          variants={group}
          initial="hide"
          animate={contentOn ? 'show' : 'hide'}
          exit="hide"
          aria-hidden={contentOn ? undefined : true}
          style={{ pointerEvents: contentOn ? 'auto' : 'none' }}
        >
          <div className="skills-modal-content">
            <motion.div className="skills-modal-head" variants={item}>
              <h2 id={titleId} className="skills-modal-title">
                {ticket.title.join(' ')}
              </h2>
              <div className="skills-modal-head__right">
                {hasOther && (
                  <button
                    type="button"
                    className={`skills-other-toggle${otherOn ? ' skills-other-toggle--back' : ''}`}
                    tabIndex={focusable ? 0 : -1}
                    aria-pressed={otherOn}
                    onClick={() => setShowOther((on) => !on)}
                  >
                    {otherOn && (
                      <span className="skills-other-toggle__arrow skills-other-toggle__arrow--back" aria-hidden="true">
                        {'<<<'}
                      </span>
                    )}
                    {otherOn ? 'Go Back' : 'Other Technical Skills'}
                    {!otherOn && (
                      <span className="skills-other-toggle__arrow" aria-hidden="true">
                        {'>>>'}
                      </span>
                    )}
                  </button>
                )}
                <p className="skills-modal-meta">
                  <span>
                    {ticket.number} / {total}
                  </span>
                  <span>{count} SKILLS</span>
                </p>
              </div>
            </motion.div>

            {ticket.groups && (
              <div className="skills-modal-groups" style={otherOn ? { display: 'none' } : undefined}>
                {ticket.groups.map((skillGroup, groupIndex) => (
                  <div className={`skills-group${skillGroup.items.length > 4 ? ' skills-group--stacked' : ''}`} key={skillGroup.label}>
                    <motion.span className="skills-group__label" variants={item}>
                      {skillGroup.label}
                    </motion.span>
                    <div className={`skills-group__chips${skillGroup.items.length > 4 ? ' skills-group__chips--grid' : ''}`}>
                      {skillGroup.items.map((skill, skillIndex) => (
                        <motion.div key={skill.name} variants={item} style={{ flex: 'none' }}>
                          <SkillChip
                            item={skill}
                            focusable={focusable}
                            usedIn={projectsUsing(skill.name)}
                            highlight={phase === 'open' && sameSkill(skill.name, focusSkill)} // pulse only once the text is visible
                            // The bottom row opens its list upwards so it stays on the ticket: the last group, or the second row of a wrapped group.
                            placement={(skillGroup.items.length > 4 ? skillIndex >= 4 : groupIndex === ticket.groups.length - 1) ? 'above' : 'below'}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {ticket.legend && !otherOn && (
              <motion.p className="skills-legend" variants={item}>
                {ticket.legend}
              </motion.p>
            )}

            {otherOn && (
              <div className="skills-other">
                {ticket.other.map((skill, index) => (
                  <SkillChip
                    key={skill.name}
                    item={skill}
                    focusable={focusable}
                    usedIn={projectsUsing(skill.name)}
                    highlight={phase === 'open' && sameSkill(skill.name, focusSkill)}
                    placement={index >= ticket.other.length - 4 ? 'above' : 'below'} // the bottom row opens upwards so the list stays on the ticket
                  />
                ))}
              </div>
            )}

            {ticket.cards && (
              <div className="skills-soft">
                {ticket.cards.map((card, index) => (
                  <motion.div key={card.title} variants={item}>
                    <SoftSkillCard card={card} number={String(index + 1).padStart(2, '0')} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* close button on the stub, under the barcode */}
          <motion.button
            ref={closeRef}
            type="button"
            className="skills-modal-close"
            variants={item}
            aria-label={`Close ${ticket.title.join(' ')}`}
            tabIndex={focusable ? 0 : -1}
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </svg>
          </motion.button>
        </motion.div>
        </AnimatePresence>

        {/* previous / next ticket, just outside the big ticket (they ride in with it) */}
        {[
          ['prev', 'Previous', prevTicket, 'M15 5L8 12L15 19', onPrev],
          ['next', 'Next', nextTicket, 'M9 5L16 12L9 19', onNext],
        ].map(([key, word, other, path, go]) => (
          <motion.button
            key={key}
            type="button"
            className={`skills-modal-nav skills-modal-nav--${key}`}
            aria-label={`${word} ticket: ${other.title.join(' ')}`}
            tabIndex={focusable ? 0 : -1}
            initial={false}
            animate={{ opacity: contentOn ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            style={{ pointerEvents: contentOn ? 'auto' : 'none' }}
            onClick={go}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={path} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </motion.button>
        ))}
      </motion.div>
    </>,
    document.body,
  )
}
