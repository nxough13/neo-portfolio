import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { SKILL_TICKETS, getSkillTicketCount } from '../../data/skills'
import { u } from '../../lib/units'
import { SKILLS_INTRO } from '../../lib/timing'
import SkillTicket from './SkillTicket'
import useSkillsIntro, { UPRIGHT_ROTATION, SKILLS_INTRO_TOTAL } from './useSkillsIntro'
import useSkillsHover from './useSkillsHover'
import useSkillsSlideOff from './useSkillsSlideOff'

// ---- Strips -----------------------------------------------------------------------------------
// public/skills/strip.webp is 2172x724 but the film itself only fills x 24..2148 and y 179..525
// (the rest is transparent padding). Each tile below crops the image to the film, so a strip is
// the height we ask for and repeated tiles join with no gap.
const STRIP_IMG = { width: 2172, height: 724, filmX: 24, filmY: 179, filmWidth: 2125, filmHeight: 347 }
// Strip thickness ratio, top to bottom: Soft Skills : Tools & Design : Technical Skills = 7 : 8 : 10.
// STRIP_UNIT is one "part" in design px, so Technical is 10 x 13 = 130 thick. Change it to scale all three.
const STRIP_UNIT = 13
const STRIP_HEIGHTS = [7 * STRIP_UNIT, 8 * STRIP_UNIT, 10 * STRIP_UNIT]
const STRIP_GAP = 16 // empty space between two strips (design px) <- change this for more or less spacing
// Strips, tickets and labels are all moved up together by OFFSET_Y so the lowest strip clears the
// "Send a message" button. Make it more negative to go higher, closer to 0 to go lower.
const OFFSET_Y = -64
const BOTTOM_STRIP_CENTER = 871 + OFFSET_Y // Figma center of the lowest strip, then moved up
const TILE_OVERLAP = 1 // design px, hides hairline seams between tiles

// Vertical centers, stacked upward from the bottom strip with STRIP_GAP between them.
const STRIP_CENTER_BOTTOM = BOTTOM_STRIP_CENTER
const STRIP_CENTER_MIDDLE = STRIP_CENTER_BOTTOM - STRIP_HEIGHTS[2] / 2 - STRIP_GAP - STRIP_HEIGHTS[1] / 2
const STRIP_CENTER_TOP = STRIP_CENTER_MIDDLE - STRIP_HEIGHTS[1] / 2 - STRIP_GAP - STRIP_HEIGHTS[0] / 2

// Top strip first (Soft Skills), then Tools & Design, then Technical at the bottom.
// The left ends fade in (see Strip) and hide under the tickets, so no hard cut shows.
const STRIPS = [
  { left: 1300, width: 740, center: STRIP_CENTER_TOP, height: STRIP_HEIGHTS[0] },
  { left: 1172, width: 880, center: STRIP_CENTER_MIDDLE, height: STRIP_HEIGHTS[1] },
  { left: 940, width: 1100, center: STRIP_CENTER_BOTTOM, height: STRIP_HEIGHTS[2] },
]

// ---- Tickets (positions measured from Figma "Desktop - 7"; rotation is CSS clockwise) -----------
// stretch makes the ticket art taller ("fatter") before it is rotated. The ticket image is a long
// 2.5:1 shape while Figma's tickets are chunkier, so we stretch it. Going much above ~1.4 starts to
// distort the stars and notches; for a chunkier ticket without distortion, regenerate the image.
const TICKET_STRETCH = 1.4
// All three tickets are drawn this much bigger than Figma (1 = Figma size). Their spacing grows with them (around the
// middle ticket), so they overlap exactly as much as before.
const TICKET_SCALE = 1.1
// Rotations (CSS clockwise; 90 = standing straight up). Closer to 90 means less tilt, so the text reads flatter.
// Before: 55 / 62.3 / 74.5. Raise all three to tilt less, lower them to tilt more.
const TICKET_CENTERS_BASE = [
  { x: 909, y: 735 + OFFSET_Y, rotation: 65 },
  { x: 1112, y: 616 + OFFSET_Y, rotation: 71 },
  { x: 1313, y: 536 + OFFSET_Y, rotation: 78 },
]
const TICKET_PIVOT = TICKET_CENTERS_BASE[1]
const TICKET_CENTERS = TICKET_CENTERS_BASE.map((c) => ({
  x: TICKET_PIVOT.x + (c.x - TICKET_PIVOT.x) * TICKET_SCALE,
  y: TICKET_PIVOT.y + (c.y - TICKET_PIVOT.y) * TICKET_SCALE,
  width: 470 * TICKET_SCALE,
  rotation: c.rotation,
  stretch: TICKET_STRETCH,
}))
const TICKET_IMG_ASPECT = 836 / 1881 // ticket.webp height / width

// ---- Ticket labels -----------------------------------------------------------------------------
// Labels sit on their own layer ABOVE all tickets, centered on each ticket's red panel and rotated
// to follow the ticket. The ticket's long edge runs top-left to bottom-right (the stub is at the
// bottom). LABEL_ANGLE_OFFSET = -90 makes the text run along the ticket's short edge so it reads
// upward to the right; use 0 to run it along the long edge instead (reads steeply downward).
const LABEL_ANGLE_OFFSET = -90
const LABEL_TITLE_SIZE = 44 // Instrument Serif, design px
const LABEL_INTRO_SIZE = 24 // the small "Ticket to my" line
const LABEL_SMALL_SIZE = 14 // IBM Plex Mono, design px
const LABEL_VIEW_SIZE = 15 // the "> view <" line (the cue that the ticket opens)
// Center of the red panel inside ticket.webp as a fraction of the image box, measured from the file
// (red panel spans x 155..1501 and y 114..704 of 1881x836).
const PANEL_CENTER = { x: 828 / 1881 - 0.5, y: 409 / 836 - 0.5 }

// Where the red panel's center is, measured from the ticket's own center and in the ticket's own
// (rotated) directions: `along` runs down its long edge toward the stub, `across` runs across it.
function getPanelOffset(center) {
  const height = center.width * TICKET_IMG_ASPECT
  return {
    along: PANEL_CENTER.x * center.width,
    across: PANEL_CENTER.y * height * (center.stretch ?? 1), // after the stretch
  }
}

// phase / openIndex / exitX / onOpen come from Skills.jsx: which step of the click sequence we are in, which ticket
// was clicked, how far it slides off, and the function that starts the sequence.
export default function SkillsRail({ active, reduceMotion, phase = 'idle', openIndex = null, exitX = 0, onOpen, onHoverChange }) {
  // Which ticket the cursor is on (index), or null. Shared by the tickets and their labels so they
  // always move together, and so the other tickets know when to fade.
  const [hoveredIndex, setHoveredIndex] = useState(null)
  // Tell the Skills section which ticket is hovered (it points the chalk hint arrow at it).
  useEffect(() => {
    onHoverChange?.(hoveredIndex)
  }, [hoveredIndex, onHoverChange])
  // Hovering only works after the intro has finished moving everything.
  const [ready, setReady] = useState(false)
  const leaveTimer = useRef(null)
  // Hovering is frozen while a pop-up is open or moving. When it starts closing, un-hover so the clicked ticket
  // tilts back (out of sight, off the page) before it slides back in.
  const lockedRef = useRef(false)
  useEffect(() => {
    lockedRef.current = phase !== 'idle'
  }, [phase])

  if ((!active || phase === 'closing') && hoveredIndex !== null) setHoveredIndex(null)
  if (!active && ready) setReady(false)

  useEffect(() => {
    if (!active) return
    const seconds = reduceMotion ? SKILLS_INTRO.reducedDuration + 0.3 : SKILLS_INTRO_TOTAL
    const timer = setTimeout(() => setReady(true), seconds * 1000)
    return () => clearTimeout(timer)
  }, [active, reduceMotion])

  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  const handleHoverStart = (index) => {
    clearTimeout(leaveTimer.current)
    if (lockedRef.current) return
    setHoveredIndex(index)
  }
  // A short delay before un-hovering, so moving between the ticket and its hover area (or onto a
  // neighbour) doesn't make it flicker.
  const handleHoverEnd = (index) => {
    clearTimeout(leaveTimer.current)
    if (lockedRef.current) return
    leaveTimer.current = setTimeout(() => {
      setHoveredIndex((current) => (current === index ? null : current))
    }, 60)
  }

  return (
    <div
      role="group"
      aria-label="Skill categories"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {STRIPS.map((strip, index) => (
        <Strip
          key={`strip-${index}`}
          phase={phase}
          openIndex={openIndex}
          exitX={exitX}
          strip={strip}
          index={STRIPS.length - index - 1}
          active={active}
          reduceMotion={reduceMotion}
        />
      ))}
      {SKILL_TICKETS.map((ticket, index) => (
        <SkillTicket
          key={ticket.id}
          ticket={ticket}
          center={TICKET_CENTERS[index]}
          // Technical on top, then Tools & Design, with Soft Skills at the very back.
          zIndex={SKILL_TICKETS.length - index + 1}
          index={index}
          active={active}
          reduceMotion={reduceMotion}
          hoveredIndex={hoveredIndex}
          ready={ready}
          onHoverStart={handleHoverStart}
          onHoverEnd={handleHoverEnd}
          phase={phase}
          openIndex={openIndex}
          exitX={exitX}
          onOpen={onOpen}
        />
      ))}
      {SKILL_TICKETS.map((ticket, index) => (
        <SkillTicketLabel
          key={`label-${ticket.id}`}
          phase={phase}
          openIndex={openIndex}
          exitX={exitX}
          ticket={ticket}
          center={TICKET_CENTERS[index]}
          index={index}
          active={active}
          reduceMotion={reduceMotion}
          hoveredIndex={hoveredIndex}
        />
      ))}
    </div>
  )
}

function Strip({ strip, index, active, reduceMotion, phase, openIndex, exitX }) {
  const baseIntro = useSkillsIntro(index, active, reduceMotion)
  // `index` is also the index of this strip's ticket. When that ticket is clicked, the strip slides off and back with
  // it (same distance, same timing), so it looks like the strip pulled the ticket out.
  const isOpen = openIndex === index && phase !== 'idle'
  const away = isOpen && phase !== 'returning'
  const intro = { ...baseIntro, ...useSkillsSlideOff(baseIntro, { isOpen, away, exitX }, reduceMotion) }
  const filmScale = strip.height / STRIP_IMG.filmHeight // each strip scales the film to its own thickness
  const tileWidth = STRIP_IMG.filmWidth * filmScale
  const step = tileWidth - TILE_OVERLAP
  // Extra tiles so the film can run along its rail (SKILLS_INTRO.rail.distance) without ever showing a gap.
  const tileCount = Math.ceil((strip.width + SKILLS_INTRO.rail.distance) / step) + 1
  const trackWidth = tileCount * step + TILE_OVERLAP
  const railPercent = (SKILLS_INTRO.rail.distance / trackWidth) * 100 // translate % is relative to the track itself
  const railing = active && !reduceMotion
  const fadeIn = 'linear-gradient(to right, transparent 0, #000 120px)'

  return (
    <motion.div
      aria-hidden="true"
      initial={intro.initial}
      animate={intro.animate}
      transition={intro.transition}
      style={{
        position: 'absolute',
        left: u(strip.left),
        top: u(strip.center - strip.height / 2),
        width: u(strip.width),
        height: u(strip.height),
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          opacity: 0.95,
          WebkitMaskImage: fadeIn,
          maskImage: fadeIn,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {/* The film track. It runs right to left inside the strip (the "rail" movement) while the
            strip itself stays in place, then glides to a stop. */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: railing ? `-${railPercent}%` : '0%' }}
          transition={railing
            ? { duration: intro.rail.duration, delay: intro.rail.delay, ease: SKILLS_INTRO.rail.ease }
            : { duration: 0 }}
          style={{ display: 'flex', width: 'max-content', height: '100%' }}
        >
        {Array.from({ length: tileCount }, (_, tile) => (
          <div
            key={tile}
            style={{
              position: 'relative',
              flex: 'none',
              width: u(tileWidth),
              height: u(strip.height),
              marginRight: tile === tileCount - 1 ? 0 : u(-TILE_OVERLAP),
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
                left: u(-STRIP_IMG.filmX * filmScale),
                top: u(-STRIP_IMG.filmY * filmScale),
                width: u(STRIP_IMG.width * filmScale),
                height: u(STRIP_IMG.height * filmScale),
                maxWidth: 'none',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          </div>
        ))}
        </motion.div>
      </div>
    </motion.div>
  )
}

function SkillTicketLabel({ ticket, center, index, active, reduceMotion, hoveredIndex, phase, openIndex, exitX }) {
  // Same slide and tilt as the ticket itself (see useSkillsIntro), so the label stays on its ticket.
  const baseIntro = useSkillsIntro(index, active, reduceMotion, UPRIGHT_ROTATION - center.rotation)
  // Same hover movement as the ticket (stand up, enlarge, fade), so the text goes with it.
  const hover = useSkillsHover(center, index, hoveredIndex, reduceMotion)
  // Click: when this label's ticket is the clicked one, the label slides off and back together with it.
  const isOpen = openIndex === index && phase !== 'idle'
  const away = isOpen && phase !== 'returning'
  const intro = { ...baseIntro, ...useSkillsSlideOff(baseIntro, { isOpen, away, exitX }, reduceMotion) }
  const { along, across } = getPanelOffset(center)
  const count = String(getSkillTicketCount(ticket)).padStart(2, '0')

  // Three layers, so the label tilts exactly like its ticket:
  //  1. a zero-size anchor on the TICKET'S center that does the slide and the tilt (the ticket's own
  //     wrapper does the same, around the same point);
  //  2. a layer turned the same way as the ticket and moved to the red panel's center;
  //  3. the text, turned to run along the ticket's short edge.
  return (
    <motion.div
      aria-hidden="true"
      initial={intro.initial}
      animate={intro.animate}
      transition={intro.transition}
      style={{
        position: 'absolute',
        left: u(center.x),
        top: u(center.y),
        width: 0,
        height: 0,
        pointerEvents: 'none',
        zIndex: isOpen ? 13 : hover.hovered ? 11 : 10,
      }}
    >
      {/* Hover layer: stands up, enlarges and fades together with the ticket underneath. */}
      <motion.div
        initial={false}
        animate={hover.animate}
        transition={hover.transition}
        style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0 }}
      >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transform: `rotate(${center.rotation}deg) translate(${u(along)}, ${u(across)})`,
          transformOrigin: '0 0',
        }}
      >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `translate(-50%, -50%) rotate(${LABEL_ANGLE_OFFSET}deg)`,
          transformOrigin: 'center',
          color: '#fff',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          textShadow: '0 1px 6px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* NO. 01 */}
        <span
          style={{
            fontFamily: 'var(--font-plex)',
            fontWeight: 700,
            fontSize: u(LABEL_SMALL_SIZE),
            letterSpacing: '0.25em',
            lineHeight: 1.2,
            opacity: 0.8,
          }}
        >
          NO. {ticket.number}
        </span>
        {/* Ticket to my */}
        <span
          style={{
            marginTop: u(12),
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: u(LABEL_INTRO_SIZE),
            lineHeight: 1,
            opacity: 0.9,
          }}
        >
          Ticket to my
        </span>
        {/* Technical / Skills */}
        <span
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: u(4),
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: u(LABEL_TITLE_SIZE),
            lineHeight: 1,
          }}
        >
          {ticket.title.map((line) => <span key={line}>{line}</span>)}
        </span>
        {/* 07 SKILLS */}
        <span
          style={{
            marginTop: u(12),
            fontFamily: 'var(--font-plex)',
            fontWeight: 700,
            fontSize: u(LABEL_SMALL_SIZE),
            letterSpacing: '0.25em',
            lineHeight: 1.2,
          }}
        >
          {count} SKILLS
        </span>
        {/* > view < */}
        <span
          style={{
            marginTop: u(14),
            fontFamily: 'var(--font-plex)',
            fontWeight: 700,
            fontSize: u(LABEL_VIEW_SIZE),
            letterSpacing: '0.15em',
            lineHeight: 1.2,
            textDecoration: 'underline',
            textUnderlineOffset: '0.3em',
            opacity: 1,
          }}
        >
          {'> view <'}
        </span>
      </div>
      </div>
      </motion.div>
    </motion.div>
  )
}
