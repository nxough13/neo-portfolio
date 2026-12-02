import { motion } from 'motion/react'
import { u } from '../../lib/units'
import useSkillsIntro, { UPRIGHT_ROTATION } from './useSkillsIntro'
import useSkillsHover from './useSkillsHover'
import useSkillsSlideOff from './useSkillsSlideOff'

export default function SkillTicket({
  ticket,
  center,
  zIndex,
  index,
  active,
  reduceMotion,
  hoveredIndex,
  ready,
  onHoverStart,
  onHoverEnd,
  phase,
  openIndex,
  exitX,
  onOpen,
}) {
  const title = ticket.title.join(' ')
  const height = center.width * 836 / 1881
  // Slides in standing straight up, then tilts to center.rotation (see useSkillsIntro).
  const baseIntro = useSkillsIntro(index, active, reduceMotion, UPRIGHT_ROTATION - center.rotation)
  // Click: if this is the ticket that was clicked, it slides off the page and later comes back (useSkillsSlideOff).
  const isOpen = openIndex === index && phase !== 'idle'
  const away = isOpen && phase !== 'returning'
  const slide = useSkillsSlideOff(baseIntro, { isOpen, away, exitX }, reduceMotion)
  const intro = { ...baseIntro, ...slide }
  // Hover: stand up, enlarge, fade the others (see useSkillsHover).
  const hover = useSkillsHover(center, index, hoveredIndex, reduceMotion)
  // Hovering and clicking only work once the intro has finished and no pop-up is open or moving.
  const usable = ready && phase === 'idle'
  const pointer = usable ? 'auto' : 'none'
  const ticketShape = `rotate(${center.rotation}deg) scaleY(${center.stretch ?? 1})`

  return (
    <motion.div
      initial={intro.initial}
      animate={intro.animate}
      transition={intro.transition}
      style={{
        position: 'absolute',
        left: u(center.x - center.width / 2),
        top: u(center.y - height / 2),
        width: u(center.width),
        height: u(height),
        transformOrigin: 'center',
        pointerEvents: 'none',
        // The hovered ticket comes in front of the other tickets, but stays under the labels (10).
        // The clicked ticket is in front of everything while it slides off, so it passes OVER the others.
        zIndex: isOpen ? 12 : hover.hovered ? 9 : zIndex,
      }}
    >
      {/* Hover area: the ticket's normal tilted shape. It never moves, so the ticket does not flicker
          when it stands up and the cursor ends up outside the tilted shape. */}
      <div
        aria-hidden="true"
        onPointerEnter={() => onHoverStart(index)}
        onPointerLeave={() => onHoverEnd(index)}
        style={{
          position: 'absolute',
          inset: 0,
          transform: ticketShape,
          transformOrigin: 'center',
          pointerEvents: pointer,
        }}
      />
      {/* Bigger shadow while hovered. It sits outside the tilting layer so it always falls straight down. */}
      <motion.div
        initial={false}
        animate={hover.shadow.animate}
        transition={hover.shadow.transition}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Tilt up and enlarge while hovered; fade while another ticket is hovered. */}
        <motion.div
          initial={false}
          animate={hover.animate}
          transition={hover.transition}
          style={{ position: 'absolute', inset: 0, transformOrigin: 'center', pointerEvents: 'none' }}
        >
          <button
            type="button"
            aria-label={`Open ${title}`}
            aria-haspopup="dialog"
            className="skills-small-ticket"
            onPointerEnter={() => onHoverStart(index)}
            onPointerLeave={() => onHoverEnd(index)}
            onFocus={() => onHoverStart(index)}
            onBlur={() => onHoverEnd(index)}
            onClick={(event) => {
              if (!usable) return
              // The button's box is measured as it is right now (tilted, enlarged), so the slide-off distance is exact.
              onOpen(index, event.currentTarget.getBoundingClientRect(), event.currentTarget)
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              padding: 0,
              border: 0,
              background: 'transparent',
              cursor: usable ? 'pointer' : 'default',
              pointerEvents: pointer,
              containerType: 'inline-size',
              transform: ticketShape,
              transformOrigin: 'center',
              filter: 'drop-shadow(0 10px 18px rgba(0, 0, 0, 0.55))',
            }}
          >
            <img
              src="/skills/ticket.webp"
              alt=""
              aria-hidden="true"
              draggable="false"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            />
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
