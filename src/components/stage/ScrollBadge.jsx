// Owner: Claude, see PLAN.md section 10.1
// The rotating scroll badges, built as SVG (not images).
//
// Hero: ONE badge, bottom-right: SCROLL DOWN.
// Leaving the Hero: that badge SLIDES to the top-left. When it has arrived, a second badge (SCROLL UP) appears
//   beside it and slides to its own spot on the left, so there are two, pointing in different directions.
// Going back to the Hero: SCROLL UP slides back into the other badge and disappears, then the badge slides home.
// Between inner sections: both badges play the same small move as the SEND A MESSAGE! ticket:
//   falls in when you scroll down, is lifted in when you scroll up.
// Last section: the right badge becomes GO TO THE TOP. It has its own look: a red ring and a serif N
//   (like the favicon) in the middle, and no arrow, so it is not mistaken for SCROLL UP.

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import useSectionChange from '../../hooks/useSectionChange'
import { BADGE_ROTATE_SECONDS, EASE, SEND_TICKET, STAGE } from '../../lib/timing'
import { u } from '../../lib/units'

const CX = 115.5 // ring centre inside the 231 x 235 drawing
const CY = 117
const TEXT_RADIUS = 70
const LINE_END = 232 // where the line (and its arrow tip) ends, inside the drawing so nothing is cut off

// 65% of the Figma size (231 x 235)
const WIDTH = 150.15
const HEIGHT = 152.75
const GAP = 16 // space between the two badges on the inner sections

// Top-left corner of each badge box, in Figma pixels
const HERO_POS = { left: 1581.4, top: 851.25 } // bottom-right, slightly raised for breathing room
const UP_POS = { left: 410.4, top: 34.1 } // inner sections, left badge
const DOWN_POS = { left: 410.4 + WIDTH + GAP, top: 34.1 } // inner sections, right badge

// How far to the right the SCROLL UP badge sits while it is "tucked behind" the other one (percent of its own width)
const TUCKED_X = `${(((WIDTH + GAP) / WIDTH) * 100).toFixed(2)}%`

const RED = 'var(--color-active-red)'
const BADGE_FADE = 0.3 // seconds: fade out / fade in when the badge returns to the Hero spot

// circle path used to bend the text around the ring
const ringPath = `M${CX},${CY} m-${TEXT_RADIUS},0 a${TEXT_RADIUS},${TEXT_RADIUS} 0 1,1 ${TEXT_RADIUS * 2},0 a${TEXT_RADIUS},${TEXT_RADIUS} 0 1,1 -${TEXT_RADIUS * 2},0`

// One badge.
//   flipped = the line and arrow point up instead of down
//   isTop   = the GO TO THE TOP look (red ring, N in the middle, no arrow)
//   fall    = { token, goingUp, reduceMotion }: replays the fall / lift whenever `token` changes
function Badge({
  id,
  label,
  ariaLabel,
  flipped = false,
  isTop = false,
  isRed = false,
  pos,
  onClick,
  hidden = false,
  motionProps,
  className = '',
  slideDelay = '0s',
  fall,
  veil = false, // true = the badge is faded out (used when it jumps back to the Hero position)
}) {
  const ink = isTop || isRed ? RED : '#fff'
  const fade = { transition: 'stroke 0.4s ease, fill 0.4s ease, opacity 0.4s ease' }

  return (
    <motion.button
      {...motionProps}
      type="button"
      className={className}
      aria-label={ariaLabel}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : 0}
      onClick={onClick}
      style={{
        position: 'absolute',
        left: u(pos.left),
        top: u(pos.top),
        width: u(WIDTH),
        height: u(HEIGHT),
        padding: 0,
        border: 0,
        background: 'none',
        cursor: 'pointer',
        pointerEvents: hidden ? 'none' : 'auto',
        transitionDelay: slideDelay,
        '--slide-time': `${STAGE.badgeSlide}s`,
      }}
    >
      <div style={{ width: '100%', height: '100%', opacity: veil ? 0 : 1, transition: `opacity ${BADGE_FADE}s ease` }}>
      <AnimatePresence initial={false}>
        <motion.div
          key={fall.token}
          initial={fall.reduceMotion ? { opacity: 0 } : { opacity: 0, y: fall.goingUp ? '110%' : '-110%' }}
          animate={{ opacity: 1, y: '0%' }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={
            fall.reduceMotion
              ? { duration: 0.2 }
              : {
                  y: { ...(fall.goingUp ? SEND_TICKET.lift : SEND_TICKET.fall), delay: SEND_TICKET.delay },
                  opacity: { duration: 0.25, delay: SEND_TICKET.delay },
                }
          }
          style={{ width: '100%', height: '100%' }}
        >
          <svg viewBox="0 0 231 235" width="100%" height="100%" aria-hidden="true">
            <defs>
              <path id={`scroll-ring-path-${id}`} d={ringPath} />
            </defs>

            {/* the ring turns */}
            <g className="badge-ring" style={{ animationDuration: `${BADGE_ROTATE_SECONDS}s` }}>
              <circle cx={CX} cy={CY} r="86" fill="none" strokeWidth="2" style={{ stroke: ink, ...fade }} />
              <circle cx={CX} cy={CY} r="56" fill="none" strokeWidth="1.5" style={{ stroke: ink, ...fade }} />
              <text fontSize="16" style={{ fontFamily: 'var(--font-label)', fill: ink, ...fade }}>
                {/* key = the text itself, so the text fades in again when it changes */}
                <textPath
                  key={label}
                  className="badge-text"
                  href={`#scroll-ring-path-${id}`}
                  textLength="436"
                  lengthAdjust="spacing"
                >
                  {label}
                </textPath>
              </text>
            </g>

            {/* the line and arrow never turn with the ring; flipped = rotated 180 degrees to point up */}
            <g
              style={{
                transformBox: 'view-box',
                transformOrigin: `${CX}px ${CY}px`,
                transform: flipped ? 'rotate(180deg)' : 'rotate(0deg)',
                opacity: isTop ? 0 : 1,
                transition: 'opacity 0.4s ease',
              }}
            >
              <line x1={CX} y1={CY + 6} x2={CX} y2={LINE_END} stroke={ink} strokeWidth="2" />
              <path
                d={`M${CX - 11},${LINE_END - 12} L${CX},${LINE_END} L${CX + 11},${LINE_END - 12}`}
                fill="none"
                stroke={ink}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* the serif N of the GO TO THE TOP badge (does not turn) */}
            <text
              x={CX}
              y={CY + 4}
              textAnchor="middle"
              dominantBaseline="central"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 72,
                fill: '#fff',
                opacity: isTop ? 1 : 0,
                transition: 'opacity 0.4s ease',
              }}
            >
              N
            </text>
          </svg>
        </motion.div>
      </AnimatePresence>
      </div>
    </motion.button>
  )
}

export default function ScrollBadge() {
  const { isHero, isLast, goToNext, goToPrevious, goToTop } = useStage()
  const intro = useIntroMotion()
  const reduceMotion = useReducedMotion()
  const { goingUp, token } = useSectionChange()
  const fall = { token, goingUp, reduceMotion }

  // Going back to the Hero: the SCROLL DOWN badge does NOT slide across the page (it passes over other elements).
  // It fades out where it is, jumps to the Hero spot while invisible, then fades in again.
  // Leaving the Hero still slides as before.
  const [atHero, setAtHero] = useState(isHero) // which position the badge is drawn at
  const [veil, setVeil] = useState(false) // faded out?
  const wasHero = useRef(isHero)
  useEffect(() => {
    if (wasHero.current === isHero) return
    wasHero.current = isHero
    if (!isHero || reduceMotion) {
      setAtHero(isHero)
      return
    }
    setVeil(true)
    const jump = setTimeout(() => setAtHero(true), BADGE_FADE * 1000 + 30)
    const show = setTimeout(() => setVeil(false), BADGE_FADE * 1000 + 90)
    return () => {
      clearTimeout(jump)
      clearTimeout(show)
    }
  }, [isHero, reduceMotion])
  const returning = isHero && !atHero || veil // while true: no slide transition, just the fade

  return (
    <>
      {/* SCROLL UP: tucked behind the other badge on the Hero. After the other badge has arrived it appears
          and slides left into its own spot. Going back to the Hero it slides back in and disappears. */}
      <Badge
        id="up"
        label="SCROLL UP ✦ SCROLL UP ✦"
        ariaLabel="Scroll up to the previous section"
        flipped
        pos={UP_POS}
        onClick={goToPrevious}
        hidden={isHero}
        fall={fall}
        motionProps={{
          initial: { opacity: 0, x: TUCKED_X },
          animate: { opacity: isHero ? 0 : 1, x: isHero && !reduceMotion ? TUCKED_X : '0%' },
          transition: reduceMotion
            ? { duration: 0.2 }
            : isHero
              ? { opacity: { duration: BADGE_FADE }, x: { duration: 0, delay: BADGE_FADE + 0.05 } } // fade out, then tuck away unseen
              : { delay: STAGE.badgeSlide + 0.05, duration: 0.5, ease: EASE },
        }}
      />

      {/* SCROLL DOWN: on every section. Slides between the bottom-right (Hero) and the top-left (inner).
          On the last section it becomes GO TO THE TOP. */}
      <Badge
        id="down"
        label={isLast ? 'GO TO THE TOP ✦ GO TO THE TOP ✦' : 'SCROLL DOWN ✦ SCROLL DOWN ✦'}
        ariaLabel={isLast ? 'Go to the top' : 'Scroll down to the next section'}
        isTop={isLast}
        isRed={!isHero && !isLast}
        pos={atHero ? HERO_POS : DOWN_POS}
        onClick={isLast ? goToTop : goToNext}
        className={returning ? '' : 'stage-slide'}
        veil={veil}
        fall={fall}
        motionProps={intro.fade('badge')}
      />
    </>
  )
}
