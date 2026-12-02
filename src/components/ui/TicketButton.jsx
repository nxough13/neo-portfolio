// Owner: Claude, see PLAN.md section 10.2
// The theatre-ticket button, drawn as an SVG: notches on both short sides, a dashed tear line and a small stub.
// Used for "OPEN RESUME" and "SEND A MESSAGE!". Both share the same slight tilt (TICKET_TILT_DEG in lib/timing.js).
// Hover: the ticket straightens, lifts a little, and turns white with black text.

import { motion } from 'motion/react'
import { TICKET_TILT_DEG } from '../../lib/timing'
import { u, fs } from '../../lib/units'

const STUB = 28 // width of the stub at the right end (design px)
const NOTCH = 9 // radius of the semicircle notches (design px)
const CORNER = 6 // corner rounding (design px)

// Outline of the ticket: rounded rectangle with a semicircle bitten out of the middle of each short side
function ticketPath(w, h) {
  const m = h / 2
  const c = CORNER
  const r = NOTCH
  return [
    `M${c},0`,
    `H${w - c}`,
    `Q${w},0 ${w},${c}`,
    `V${m - r}`,
    `A${r},${r} 0 0 0 ${w},${m + r}`,
    `V${h - c}`,
    `Q${w},${h} ${w - c},${h}`,
    `H${c}`,
    `Q0,${h} 0,${h - c}`,
    `V${m + r}`,
    `A${r},${r} 0 0 0 0,${m - r}`,
    `V${c}`,
    `Q0,0 ${c},0`,
    'Z',
  ].join(' ')
}

export default function TicketButton({
  as = 'button',
  width = 240,
  height = 88,
  fontSize = 40,
  children,
  className = '',
  style,
  ...rest
}) {
  const stubX = width - STUB
  // motion.a or motion.button, so the intro animation props can be passed in from outside
  const MotionTag = motion[as]
  return (
    <MotionTag
      className={`group block cursor-pointer border-0 bg-transparent p-0 no-underline transition-[rotate,translate] duration-200 ease-out rotate-[var(--ticket-tilt)] hover:rotate-0 hover:-translate-y-1 ${className}`}
      style={{
        position: 'absolute',
        width: u(width),
        height: u(height),
        '--ticket-tilt': `${TICKET_TILT_DEG}deg`,
        pointerEvents: 'auto',
        ...style,
      }}
      {...rest}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <path
          d={ticketPath(width, height)}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="fill-black stroke-white transition-colors duration-200 group-hover:fill-white"
        />
        <line
          x1={stubX}
          y1={14}
          x2={stubX}
          y2={height - 14}
          strokeWidth="1"
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
          className="stroke-white transition-colors duration-200 group-hover:stroke-black"
        />
      </svg>
      <span
        className="absolute left-0 top-0 flex h-full items-center justify-center whitespace-nowrap text-white transition-colors duration-200 group-hover:text-black"
        style={{
          width: u(stubX),
          fontFamily: 'var(--font-display)',
          fontSize: fs(fontSize),
          lineHeight: 1,
        }}
      >
        {children}
      </span>
    </MotionTag>
  )
}
