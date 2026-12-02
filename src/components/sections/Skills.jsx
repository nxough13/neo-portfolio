// Skills redesign: the Skills section. The click sequence (Phases F + G) is driven from here.
//
// What happens when a small ticket is clicked (times in lib/timing.js, SKILLS_MODAL):
//   idle      nothing is open; hover and click work
//   exiting   the clicked ticket slides off the page; the blur overlay starts fading in
//   entering  a full-width film strip and the big ticket ride in from the right
//   open      the skills fade up on the big ticket; Esc, the close button or a click outside closes it
//   closing   the text fades, then the big ticket and strip slide out; the blur clears
//   returning the small ticket slides back into its slot, then we are idle again
// While it is open, the < > buttons (or the arrow keys) go to the next / previous ticket without closing:
// the text swaps, the old small ticket returns to its slot and the new one slides off, all behind the blur.
// Clicks and hovers are ignored unless we are idle (or open, for the close actions). Page scrolling is locked
// the whole time through the stage's modalOpen flag (the same one the Projects pop-up uses).

import { useCallback, useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion, motion } from 'motion/react'
import Section from '../ui/Section'
import ChalkText from '../ui/ChalkText'
import SkillsRail from '../skills/SkillsRail'
import SkillModal from '../skills/SkillModal'
import { SKILLS_INTRO_TOTAL } from '../skills/useSkillsIntro'
import { SKILL_TICKETS, findSkill } from '../../data/skills'
import { EXIT_DIR, SKILLS_MODAL as M } from '../../lib/timing'
import { u, fs } from '../../lib/units'
import { useStage } from '../../context/StageContext'

// Hint arrows (design px, 1920 x 1024), one per ticket in the same order as SKILL_TICKETS: Technical, Tools & Design, Soft Skills.
// Each is a curve from the "pick a skill" text to just outside that ticket, plus an arrowhead. Move the tip (the last point
// of the curve and the arrowhead) if a ticket is moved or resized in SkillsRail.jsx.
const HINT_ARROWS = [
  'M766 326 C 810 318, 855 343, 868 396 M852 384 L868 398 L873 378',
  'M806 288 C 850 280, 900 300, 924 344 M908 335 L924 344 L924 326',
  'M806 282 C 900 240, 1040 214, 1142 214 M1127 204 L1143 214 L1127 224',
]

export default function Skills() {
  const { activeSection, setModalOpen, skillRequest, clearSkillRequest } = useStage()
  const reduceMotion = useReducedMotion()
  const stageRef = useRef(null)
  const isInView = useInView(stageRef, { amount: 0.6 })

  // The entrance animation (strips and tickets sliding in) plays ONCE, the first time this section is on screen, and
  // again only after the website is reloaded, like the Projects page. `entered` stays true after that.
  const [entered, setEntered] = useState(false)
  if (!entered && activeSection === 'skills' && isInView) setEntered(true)

  // The "pick a skill" hint appears once the tickets have landed. It hides while a ticket is open (or sliding) and comes back
  // as soon as everything is idle again, so it never disappears for good.
  const [hintReady, setHintReady] = useState(false)
  useEffect(() => {
    if (!entered) return undefined
    const timer = setTimeout(() => setHintReady(true), (reduceMotion ? 0.3 : SKILLS_INTRO_TOTAL) * 1000)
    return () => clearTimeout(timer)
  }, [entered, reduceMotion])
  const [hoveredTicket, setHoveredTicket] = useState(null) // which small ticket the cursor is on (from SkillsRail), for the hint arrow

  // Where we are in the click sequence. phaseRef is the same value for the timers, which must not read stale state.
  const [modal, setModal] = useState({ phase: 'idle', index: null, exitX: 0 })
  const phaseRef = useRef('idle')
  const indexRef = useRef(null) // same as modal.index, for the timers and the < > buttons
  const timers = useRef([])
  const openerRef = useRef(null) // the ticket button that was clicked, so focus can go back to it
  const [focusSkill, setFocusSkill] = useState(null) // a skill picked on the About page: its chip gets a short highlight in the pop-up

  const update = useCallback((patch) => {
    if (patch.phase) phaseRef.current = patch.phase
    if ('index' in patch) indexRef.current = patch.index
    setModal((current) => ({ ...current, ...patch }))
  }, [])

  const later = useCallback((fn, seconds) => {
    timers.current.push(setTimeout(fn, seconds * 1000))
  }, [])

  // If the section is ever unmounted mid-sequence, stop the timers and give scrolling back.
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      setModalOpen(false)
    },
    [setModalOpen],
  )

  const openTicket = useCallback(
    (index, rect, opener) => {
      if (phaseRef.current !== 'idle') return
      openerRef.current = opener
      // How far the clicked ticket must travel to be fully off the page (EXIT_DIR picks the side).
      const exitX = EXIT_DIR > 0 ? window.innerWidth - rect.left + M.exitPad : -(rect.right + M.exitPad)
      setModalOpen(true)
      update({ phase: 'exiting', index, exitX })

      const slideOff = reduceMotion ? M.reducedDuration : M.exit.duration
      const slideIn = reduceMotion ? M.reducedDuration : M.enter.duration
      later(() => update({ phase: 'entering' }), slideOff)
      later(() => update({ phase: 'open' }), slideOff + slideIn)
    },
    [later, reduceMotion, setModalOpen, update],
  )

  // A skill was clicked on the About page's hover lists: open that ticket's pop-up right away, with no waiting for the
  // tickets to slide in and no small ticket sliding off first (the pop-up just rides in over the blurred page).
  // The pop-up itself shows the right view and highlights the skill.
  const openTicketNow = useCallback(
    (index) => {
      if (phaseRef.current !== 'idle') return
      openerRef.current = document.querySelectorAll('.skills-small-ticket')[index] ?? null
      setModalOpen(true)
      update({ phase: 'entering', index, exitX: EXIT_DIR > 0 ? window.innerWidth : -window.innerWidth })
      later(() => update({ phase: 'open' }), reduceMotion ? M.reducedDuration : M.enter.duration)
    },
    [later, reduceMotion, setModalOpen, update],
  )

  useEffect(() => {
    if (!skillRequest) return
    const found = findSkill(skillRequest.name)
    if (found && activeSection !== 'skills') return // wait for the jump to land (it is instant)
    clearSkillRequest()
    if (!found) return
    setFocusSkill(skillRequest.name)
    openTicketNow(found.ticketIndex)
    later(() => setFocusSkill(null), 6) // the highlight lasts a few seconds after the pop-up has opened
  }, [skillRequest, activeSection, clearSkillRequest, openTicketNow, later])

  // Next (+1) / previous (-1) ticket while the pop-up is open. Wraps around: after the last comes the first.
  const goTicket = useCallback(
    (dir) => {
      if (phaseRef.current !== 'open' || indexRef.current === null) return
      const count = SKILL_TICKETS.length
      const next = (indexRef.current + dir + count) % count
      // The new ticket slides off the same way the clicked one did. Any distance that clears the page works, because
      // this happens behind the blur. Focus will go back to this ticket's button when the pop-up closes.
      const exitX = EXIT_DIR > 0 ? window.innerWidth : -window.innerWidth
      openerRef.current = document.querySelectorAll('.skills-small-ticket')[next] ?? openerRef.current
      update({ index: next, exitX })
    },
    [update],
  )

  const closeTicket = useCallback(() => {
    if (phaseRef.current !== 'open') return
    update({ phase: 'closing' })

    const leave = reduceMotion ? M.reducedDuration : M.leave.delay + M.leave.duration
    const back = reduceMotion ? M.reducedDuration : M.returnDuration
    later(() => {
      update({ phase: 'returning' })
      openerRef.current?.focus({ preventScroll: true })
    }, leave)
    later(() => {
      update({ phase: 'idle', index: null })
      setModalOpen(false)
    }, leave + back)
  }, [later, reduceMotion, setModalOpen, update])

  return (
    <Section id="skills" label="Skills">
      <div ref={stageRef} style={{ position: 'absolute', inset: 0 }}>
        {/* A soft white pool of light behind the tickets (stage lamp). Delete this block to remove it. */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: entered ? 1 : 0 }}
          transition={{ duration: reduceMotion ? 0.2 : 1.4, delay: reduceMotion ? 0 : 0.2 }}
          style={{
            position: 'absolute',
            left: u(450),
            top: u(60),
            width: u(1320),
            height: u(940),
            background:
              'radial-gradient(ellipse at 50% 52%, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.05) 40%, rgba(255, 255, 255, 0) 70%)',
            pointerEvents: 'none',
          }}
        />
        {/* Chalk hint in the empty space above the tickets: tells the visitor the tickets open. Delete this block to remove it. */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: hintReady && modal.phase === 'idle' ? 1 : 0 }}
          transition={{ duration: 0.5 }}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <ChalkText
            style={{
              position: 'absolute',
              left: u(560),
              top: u(262),
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: fs(46),
              lineHeight: 1,
              color: '#fff',
              whiteSpace: 'nowrap',
            }}
          >
            pick a skill
          </ChalkText>
          {/* One arrow per ticket, drawn in design px on a full-stage layer. The arrow of the hovered ticket shows (the first
              ticket's arrow shows while nothing is hovered); the others fade out. Tips sit just outside each ticket's
              standing-up, enlarged shape. */}
          <ChalkText
            as="svg"
            viewBox="0 0 1920 1024"
            fill="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
          >
            {HINT_ARROWS.map((d, index) => (
              <path
                key={index}
                d={d}
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: (hoveredTicket ?? 0) === index ? 1 : 0, transition: 'opacity 0.25s ease' }}
              />
            ))}
          </ChalkText>
        </motion.div>
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: u(1420),
            top: u(33),
            width: u(2),
            height: u(156),
            background: '#a30d16',
          }}
        />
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
          SKILLS
        </ChalkText>
        <SkillsRail
          active={entered}
          reduceMotion={reduceMotion}
          phase={modal.phase}
          openIndex={modal.index}
          exitX={modal.exitX}
          onOpen={openTicket}
          onHoverChange={setHoveredTicket}
        />
      </div>

      {modal.phase !== 'idle' && modal.index !== null && (
        <SkillModal
          ticket={SKILL_TICKETS[modal.index]}
          focusSkill={focusSkill}
          phase={modal.phase}
          reduceMotion={reduceMotion}
          onPrev={() => goTicket(-1)}
          onNext={() => goTicket(1)}
          onClose={closeTicket}
        />
      )}
    </Section>
  )
}
