// Owner: Claude, see PLAN.md section 10.1
// The rotating scroll badges, built as SVG (not images).
//
// Hero: ONE badge, bottom-right: SCROLL DOWN.
// Inner badges fade and slide inward, then turn their arrows toward the next or previous section.
// Last section: the right badge becomes GO TO THE TOP. It has its own look: a red ring and a serif N
//   (like the favicon) in the middle, and no arrow, so it is not mistaken for SCROLL UP.

import { useLayoutEffect, useRef, useState } from 'react'
import useSectionChange from '../../hooks/useSectionChange'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import { BADGE_ROTATE_SECONDS, EASE, STAGE } from '../../lib/timing'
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

const SLIDE_DURATION = 0.9
const RED = 'var(--color-active-red)'

// circle path used to bend the text around the ring
const ringPath = `M${CX},${CY} m-${TEXT_RADIUS},0 a${TEXT_RADIUS},${TEXT_RADIUS} 0 1,1 ${TEXT_RADIUS * 2},0 a${TEXT_RADIUS},${TEXT_RADIUS} 0 1,1 -${TEXT_RADIUS * 2},0`

// One badge.
//   flipped = the line and arrow point up instead of down
//   isTop   = the GO TO THE TOP look (red ring, N in the middle, no arrow)
function Badge({
  id,
  label,
  ariaLabel,
  flipped = false,
  isTop = false,
  isRed = false,
  pos,
  onClick,
  motionProps,
  section,
  travelling = false,
  inner = false,
  reduceMotion,
}) {
  const ink = isTop || isRed ? RED : '#fff'
  const fade = { transition: 'stroke 0.4s ease, fill 0.4s ease, opacity 0.4s ease' }

  const slide = inner && !reduceMotion
  const finalAngle = flipped ? -180 : 0

  return (
    <motion.button
      {...motionProps}
      type="button"
      aria-label={ariaLabel}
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
        pointerEvents: 'auto',
      }}
    >
      <motion.div
        key={section}
        initial={inner ? { opacity: 0, x: slide ? (flipped ? '-45%' : '45%') : '0%' } : false}
        animate={{ opacity: 1, x: '0%' }}
        transition={{ type: 'tween', duration: slide ? SLIDE_DURATION : 0.2, ease: EASE }}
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

          <motion.g
            initial={slide ? { rotate: flipped ? -90 : 90 } : false}
            animate={{ rotate: travelling ? 90 : finalAngle }}
            transition={{ type: 'tween', duration: slide || travelling ? 0.5 : 0, delay: slide ? SLIDE_DURATION : 0, ease: EASE }}
            style={{
              transformBox: 'view-box',
              transformOrigin: `${CX}px ${CY}px`,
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
          </motion.g>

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
    </motion.button>
  )
}

export default function ScrollBadge() {
  const { isHero, isLast, goToNext, goToPrevious, goToTop } = useStage()
  const intro = useIntroMotion()
  const reduceMotion = useReducedMotion()
  const { token } = useSectionChange()
  const travel = useMotionValue(isHero ? 0 : 1)
  const opacity = useMotionValue(1)
  // Percentages of the badge box keep the path aligned when the stage resizes.
  const endX = 100 * (DOWN_POS.left - HERO_POS.left) / WIDTH
  const endY = 100 * (DOWN_POS.top - HERO_POS.top) / HEIGHT
  const x = useTransform(travel, [0, 0.8, 1], ['0%', `${endX + 45}%`, `${endX}%`])
  const y = useTransform(travel, [0, 0.8, 1], ['0%', `${endY}%`, `${endY}%`])
  const [docked, setDocked] = useState(!isHero)
  const [settled, setSettled] = useState(!isHero)
  const lastTarget = useRef(isHero)
  useLayoutEffect(() => {
    const target = isHero ? 0 : 1
    if (lastTarget.current === isHero && travel.get() === target && opacity.get() === 1) return
    lastTarget.current = isHero
    let cancelled = false
    const controls = []
    const tween = (value, to, duration) => {
      const control = animate(value, to, { type: 'tween', duration, ease: EASE })
      controls.push(control)
      return control
    }
    setDocked(false)
    setSettled(false)
    async function move() {
      if (isHero || reduceMotion) {
        await tween(opacity, 0, 0.2)
        if (cancelled) return
        travel.set(target)
        await tween(opacity, 1, 0.2)
      } else {
        tween(opacity, 1, 0.16)
        if (travel.get() < 0.8) await tween(travel, 0.8, STAGE.badgeSlide)
        if (cancelled) return
        setDocked(true)
        await tween(travel, 1, SLIDE_DURATION)
      }
      if (!cancelled) {
        setDocked(!isHero)
        setSettled(!isHero)
      }
    }
    move()
    return () => {
      cancelled = true
      controls.forEach((control) => control.stop())
    }
  }, [isHero, reduceMotion, travel, opacity])

  const paired = docked && !isHero
  const [face, setFace] = useState({ token, key: 0 })
  if (face.token !== token) setFace({ token, key: face.key + (paired && settled ? 1 : 0) })
  const entrance = { section: face.key, reduceMotion }

  return (
    <>
      {paired && (
        <Badge
          id="up"
          label="SCROLL UP ✦ SCROLL UP ✦"
          ariaLabel="Scroll up to the previous section"
          inner
          flipped
          pos={UP_POS}
          onClick={goToPrevious}
          {...entrance}
        />
      )}

      <motion.div style={{ position: 'absolute', left: u(HERO_POS.left), top: u(HERO_POS.top), width: u(WIDTH), height: u(HEIGHT), x, y, opacity }}>
      <Badge
        id="down"
        label={isLast ? 'GO TO THE TOP ✦ GO TO THE TOP ✦' : 'SCROLL DOWN ✦ SCROLL DOWN ✦'}
        ariaLabel={isLast ? 'Go to the top' : 'Scroll down to the next section'}
        isTop={isLast}
        isRed={!isHero && !isLast}
        pos={{ left: 0, top: 0 }}
        inner={paired}
        travelling={!isHero && !docked && !reduceMotion}
        onClick={isLast ? goToTop : goToNext}
        {...entrance}
        motionProps={intro.fade('badge')}
      />
      </motion.div>
    </>
  )
}
