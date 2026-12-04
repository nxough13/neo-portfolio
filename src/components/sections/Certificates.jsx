// Owner: Claude, see PLAN.md section 11.5 (Phase 7)
// The Certificates page. Two groups, so a participation certificate is never mistaken for a skill credential:
//   1. "Skill Courses Certificates": courses Neo is taking now (bigger tickets with a lock, "IN PROGRESS", no certificate yet),
//      under a small "Course in Progress" label with a red bar. A finished course shows "Claimed on: <date>" instead.
//   2. "Seminar and Event Certificates": the publication, the workshop and the seminar / field trip certificates
//      (smaller, quieter tickets with an ink stamp on the corner and a certificate picture). 3 fit in a row next to the
//      heading, so they are shown 3 per page with arrows + a counter. Clicking a ticket opens the certificate big,
//      with the full title, organizer and date. Clicking the big picture zooms in (scroll to look around, click or Esc to leave).
// Both group headings sit in a column on the right (red first part, white "Certificates" under it), level with their row.
// All the text lives in data/certificates.js. Positions below are design px (1920 x 1024).
// The content plays its entrance once, the first time this section is the active one (same idea as the Skills section).

import CertificateSlide from '../modal/CertificateSlide'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Section from '../ui/Section'
import ChalkText from '../ui/ChalkText'
import { SKILL_COURSES, OTHER_CERTS, fallbackTo } from '../../data/certificates'
import { EASE } from '../../lib/timing'
import { trapTab } from '../../lib/focusTrap'
import { useStage } from '../../context/StageContext'
import { u, fs } from '../../lib/units'
import './certificates.css'

// Layout (design px)
const LEFT = 700 // left edge of all the content (moved right so the side nav's CERTIFICATES label never touches it)
const SIDE_RIGHT = 150 // the heading column ends here (distance from the right edge), same as the big CERTIFICATES title
const COURSES = { top: 290, width: 600, height: 180 } // one course ticket is shown at a time, with a next arrow on its right
const SEMINARS = { top: 590, width: 252, height: 336, gap: 36 } // tall enough for a 4-line title + a 3-line organizer
const PER_PAGE = 3 // how many tickets fit in a row, left of the heading column

const pad = (n) => String(n).padStart(2, '0')

// The big viewer browses every certificate in page order: the skill courses first, then the other certificates
const ALL_CERTS = [...SKILL_COURSES, ...OTHER_CERTS]
const COURSE_COUNT = SKILL_COURSES.length

// Outline of a ticket: rounded rectangle with a semicircle bitten out of the middle of each short side
// (same shape language as the SEND A MESSAGE! button in ui/TicketButton.jsx, without the stub).
function ticketPath(w, h, notch, corner) {
  const m = h / 2
  return [
    `M${corner},0`,
    `H${w - corner}`,
    `Q${w},0 ${w},${corner}`,
    `V${m - notch}`,
    `A${notch},${notch} 0 0 0 ${w},${m + notch}`,
    `V${h - corner}`,
    `Q${w},${h} ${w - corner},${h}`,
    `H${corner}`,
    `Q0,${h} 0,${h - corner}`,
    `V${m + notch}`,
    `A${notch},${notch} 0 0 0 0,${m - notch}`,
    `V${corner}`,
    `Q0,0 ${corner},0`,
    'Z',
  ].join(' ')
}

function TicketFrame({ w, h, notch, corner, strokeWidth }) {
  return (
    <svg
      className="cert-frame"
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      <path d={ticketPath(w, h, notch, corner)} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

// Rubber ink stamp, modelled on the "Box Office" stamp: a thick outer ring with the word curved along the top and
// bottom, a thin inner ring around a disc of vertical stripes, and a tilted rounded band across the middle with the
// word knocked out in white. The worn-ink look (rough edges + little missing specks) comes from the two SVG filters.
// The ink colour is the CSS colour of .cert-issued (currentColor), so it is changed in one place in index.css.
// Every stamp gets its own ids (useId), so several stamps on the page never share or lose each other's filters.
const STRIPES = Array.from({ length: 11 }, (_, i) => 24 + i * 5.2)
function IssuedStamp({ word = 'ISSUED' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ink = `ink-${uid}`
  const arcTop = `arctop-${uid}`
  const arcBottom = `arcbottom-${uid}`
  const disc = `disc-${uid}`
  const ringFont = { fontFamily: 'Impact, "Arial Narrow", sans-serif', fontWeight: 900, fontSize: 10.5, letterSpacing: 2.4 }
  const speck = (seed, cut) => (
    <>
      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={seed} result="grain" />
      <feColorMatrix
        in="grain"
        type="matrix"
        values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  22 0 0 0 -${cut}`}
        result="speck"
      />
    </>
  )
  return (
    <svg className="cert-issued" viewBox="-8 -8 116 116" aria-hidden="true">
      <defs>
        {/* ink: slightly wobbly edges, then little holes where the ink did not take */}
        <filter id={ink} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.4" result="rough" />
          {speck(11, 4.6)}
          <feComposite in="rough" in2="speck" operator="in" />
        </filter>
        <path id={arcTop} d="M16 50 A34 34 0 0 1 84 50" />
        <path id={arcBottom} d="M7.5 50 A42.5 42.5 0 0 0 92.5 50" />
        <clipPath id={disc}>
          <circle cx="50" cy="50" r="30.6" />
        </clipPath>
      </defs>

      {/* dark backing, so the stamp stays readable over the certificate picture */}
      <circle cx="50" cy="50" r="45" fill="#0a0505" fillOpacity="0.94" />

      <g filter={`url(#${ink})`} fill="currentColor">
        <circle cx="50" cy="50" r="46.5" fill="none" stroke="currentColor" strokeWidth="3.4" />
        <circle cx="50" cy="50" r="31.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <g clipPath={`url(#${disc})`} stroke="currentColor" strokeWidth="2.4">
          {STRIPES.map((x) => (
            <path key={x} d={`M${x} 15V85`} />
          ))}
        </g>
        <text {...ringFont} textAnchor="middle" stroke="none">
          <textPath href={`#${arcTop}`} startOffset="50%">{word}</textPath>
        </text>
        <text {...ringFont} textAnchor="middle" stroke="none">
          <textPath href={`#${arcBottom}`} startOffset="50%">{word}</textPath>
        </text>
        <g transform="rotate(-16 50 50)">
          <rect x="-5" y="36.5" width="110" height="27" rx="3.5" />
        </g>
      </g>

      <g transform="rotate(-16 50 50)">
        <text
          x="50"
          y="59.5"
          textAnchor="middle"
          textLength="84"
          lengthAdjust="spacingAndGlyphs"
          fontFamily="Impact, 'Arial Narrow', sans-serif"
          fontWeight="400"
          fontSize="24"
          fill="#fff"
        >
          {word}
        </text>
      </g>
    </svg>
  )
}

// A saw-tooth outline for the badge's seal: points alternate between a bigger and a smaller radius around a centre
function scallopPath(cx, cy, rOut, rIn, teeth) {
  const points = []
  for (let i = 0; i < teeth * 2; i += 1) {
    const angle = (i * Math.PI) / teeth
    const r = i % 2 === 0 ? rOut : rIn
    points.push(`${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`)
  }
  return `${points.join(' ')} Z`
}

// A five-point star around a centre (the raised star on the badge's gold medal)
function starPath(cx, cy, rOut, rIn) {
  const points = []
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 === 0 ? rOut : rIn
    points.push(`${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`)
  }
  return `${points.join(' ')} Z`
}

// The big badge hanging from the top-right corner of the page. Redone to match the velvet curtains: the band has deep
// pleats (dark / bright / dark folds), a fine woven texture, gold piping with stitching, and it darkens towards the top
// (in shade) and just above the seal. The seal is a saw-tooth red rim with a bevelled gold medal and a raised star;
// the two tails have a lit side, a shaded side and a crease. 1 SVG unit = 1 design px. Decoration only.
function HangingMedal({ reduceMotion }) {
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div className="cert-badge" aria-hidden="true"
      variants={{
        hidden: { opacity: 0, y: reduceMotion ? '0%' : '-105%' },
        show: { opacity: 1, y: '0%', transition: { duration: reduceMotion ? 0.2 : 1.05, ease: EASE } },
      }}
      onHoverStart={() => setHovered(true)} onHoverEnd={() => setHovered(false)}>
      <motion.div style={{ height: '100%', pointerEvents: 'none' }}
        initial={false}
        animate={{ y: hovered && !reduceMotion ? '-105%' : '0%' }}
        transition={{ type: 'tween', duration: reduceMotion ? 0 : 0.55, ease: EASE }}>
        <CertBadge />
      </motion.div>
    </motion.div>
  )
}

function CertBadge() {
  const tailL = 'M30.6 281.5 L51.4 288.5 L31.4 358.5 L23.8 346.5 L10.6 351.5 Z'
  const tailR = 'M69.4 281.5 L48.6 288.5 L68.6 358.5 L76.2 346.5 L89.4 351.5 Z'
  return (
    <svg className="cert-badge__art" viewBox="0 0 100 360" aria-hidden="true">
      <defs>
        {/* the pleats of the velvet: two folds across the band */}
        <linearGradient id="cb-velvet" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a0404" />
          <stop offset="0.1" stopColor="#9c0b0b" />
          <stop offset="0.24" stopColor="#e3150f" />
          <stop offset="0.35" stopColor="#b30d0b" />
          <stop offset="0.47" stopColor="#6e0606" />
          <stop offset="0.58" stopColor="#b80e0c" />
          <stop offset="0.72" stopColor="#ee1a12" />
          <stop offset="0.87" stopColor="#a30b0a" />
          <stop offset="1" stopColor="#470303" />
        </linearGradient>
        {/* shade from above, and a darker fold where the band gathers into the seal */}
        <linearGradient id="cb-vert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="0.2" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="0.88" stopColor="#000" stopOpacity="0.3" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </linearGradient>
        {/* gold piping, brighter in the middle of its length */}
        <linearGradient id="cb-gold-line" gradientUnits="userSpaceOnUse" x1="0" y1="-4" x2="0" y2="266">
          <stop offset="0" stopColor="#a87a22" />
          <stop offset="0.45" stopColor="#f6dd8a" />
          <stop offset="1" stopColor="#b98a2c" />
        </linearGradient>
        <linearGradient id="cb-tail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a0909" />
          <stop offset="0.5" stopColor="#b3121a" />
          <stop offset="1" stopColor="#d2262a" />
        </linearGradient>
        <radialGradient id="cb-seal" cx="38%" cy="30%" r="85%">
          <stop offset="0" stopColor="#f02a22" />
          <stop offset="0.55" stopColor="#c20f10" />
          <stop offset="1" stopColor="#74080a" />
        </radialGradient>
        <linearGradient id="cb-gold-rim" x1="0.2" y1="0.1" x2="0.8" y2="0.95">
          <stop offset="0" stopColor="#fff6c6" />
          <stop offset="0.45" stopColor="#e2bd5e" />
          <stop offset="1" stopColor="#8f6215" />
        </linearGradient>
        <radialGradient id="cb-gold-face" cx="38%" cy="28%" r="85%">
          <stop offset="0" stopColor="#fbeeb4" />
          <stop offset="0.55" stopColor="#e2bf68" />
          <stop offset="1" stopColor="#b98a2e" />
        </radialGradient>
        <linearGradient id="cb-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff9db" />
          <stop offset="1" stopColor="#e3b94a" />
        </linearGradient>
        {/* fine woven texture: horizontal threads, drawn as soft dark specks over the cloth */}
        <filter id="cb-weave" x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.16" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.3 -0.5"
          />
        </filter>
        <filter id="cb-inner" x="-10%" y="-10%" width="120%" height="120%">
          <feFlood floodColor="#5a3a05" floodOpacity="0.65" result="c" />
          <feComposite in="c" in2="SourceAlpha" operator="out" result="outside" />
          <feGaussianBlur in="outside" stdDeviation="2.2" result="blur" />
          <feOffset in="blur" dx="1" dy="2.2" result="off" />
          <feComposite in="off" in2="SourceAlpha" operator="in" result="inner" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="inner" />
          </feMerge>
        </filter>
        <filter id="cb-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <clipPath id="cb-clip-tails">
          <path d={tailL} />
          <path d={tailR} />
        </clipPath>
      </defs>

      {/* the two tails, hanging under the seal and slanting outwards, with a swallow-tail cut at the end */}
      <path d={tailL} fill="url(#cb-tail)" stroke="#5c0707" strokeWidth="0.8" strokeLinejoin="round" />
      <path d={tailR} fill="url(#cb-tail)" stroke="#5c0707" strokeWidth="0.8" strokeLinejoin="round" />
      {/* lit side, shaded side and crease of each tail (the shaded side faces the middle) */}
      <path d="M30.6 281.5 L40.5 285 L23.8 346.5 L10.6 351.5 Z" fill="#ff6a55" fillOpacity="0.16" />
      <path d="M40.5 285 L51.4 288.5 L31.4 358.5 L23.8 346.5 Z" fill="#1c0000" fillOpacity="0.38" />
      <path d="M69.4 281.5 L59.5 285 L76.2 346.5 L89.4 351.5 Z" fill="#ff6a55" fillOpacity="0.16" />
      <path d="M59.5 285 L48.6 288.5 L68.6 358.5 L76.2 346.5 Z" fill="#1c0000" fillOpacity="0.38" />
      <path d="M40.5 285 L23.8 346.5 M59.5 285 L76.2 346.5" stroke="#160000" strokeOpacity="0.55" strokeWidth="0.7" fill="none" />
      <path d="M39.4 285.4 L22.8 346.2 M60.6 285.4 L77.2 346.2" stroke="#ff9a88" strokeOpacity="0.22" strokeWidth="0.5" fill="none" />
      <g clipPath="url(#cb-clip-tails)" style={{ mixBlendMode: 'multiply' }}>
        <rect x="0" y="278" width="100" height="84" filter="url(#cb-weave)" />
      </g>
      <path d="M33.4 282.4 L13.4 352.4 M48.6 287.6 L28.6 357.6" stroke="#e8b25a" strokeOpacity="0.85" strokeWidth="1.1" fill="none" />
      <path d="M66.6 282.4 L86.6 352.4 M51.4 287.6 L71.4 357.6" stroke="#e8b25a" strokeOpacity="0.85" strokeWidth="1.1" fill="none" />

      {/* the ribbon band, running off the top of the page: velvet pleats, then shade, then woven texture */}
      <rect x="18" y="-4" width="64" height="270" fill="url(#cb-velvet)" />
      <rect x="18" y="-4" width="64" height="270" fill="url(#cb-vert)" />
      <rect x="18" y="-4" width="64" height="270" filter="url(#cb-weave)" style={{ mixBlendMode: 'multiply' }} />
      {/* gold piping near each edge, with a dark groove beside it and a row of stitches inside it */}
      <path d="M28.6 -4 V266 M71.4 -4 V266" stroke="#2a0000" strokeOpacity="0.55" strokeWidth="1" fill="none" />
      <path d="M27 -4 V266 M73 -4 V266" stroke="url(#cb-gold-line)" strokeWidth="1.7" fill="none" />
      <path d="M31 -4 V266 M69 -4 V266" stroke="#f2c870" strokeOpacity="0.55" strokeWidth="0.5" strokeDasharray="2 1.7" fill="none" />
      {/* the dark outer edges of the band, so it reads as a thick cloth */}
      <path d="M18 -4 V266 M82 -4 V266" stroke="#2a0303" strokeOpacity="0.6" strokeWidth="0.8" fill="none" />

      {/* shadow the seal casts on the band and the tails */}
      <circle cx="50" cy="276" r="40" fill="#1c0000" fillOpacity="0.6" filter="url(#cb-soft)" />

      {/* the seal: saw-tooth red rim with a groove, then the gold medal with a bevel, an inner shadow and a raised star */}
      <path d={scallopPath(50, 270, 38.5, 35.5, 34)} fill="url(#cb-seal)" stroke="#5c0707" strokeWidth="0.8" strokeLinejoin="round" />
      <circle cx="50" cy="270" r="36.4" fill="none" stroke="#ff7a6a" strokeOpacity="0.28" strokeWidth="0.7" />
      <circle cx="50" cy="270" r="33.5" fill="none" stroke="#4a0505" strokeOpacity="0.8" strokeWidth="1.4" />
      <circle cx="50" cy="270" r="32" fill="url(#cb-gold-rim)" stroke="#7a520f" strokeWidth="0.6" />
      <circle cx="50" cy="270" r="28.8" fill="url(#cb-gold-face)" filter="url(#cb-inner)" />
      <circle cx="50" cy="270" r="24.6" fill="none" stroke="#9a7020" strokeOpacity="0.5" strokeWidth="0.8" />
      <path d={starPath(51, 271, 15, 6.3)} fill="#5e3a05" fillOpacity="0.55" />
      <path d={starPath(50, 270, 15, 6.3)} fill="url(#cb-star)" stroke="#a97a1c" strokeWidth="0.5" strokeLinejoin="round" />
      <ellipse cx="40" cy="256" rx="13" ry="6" transform="rotate(-32 40 256)" fill="#fff" fillOpacity="0.4" filter="url(#cb-soft)" />
      <path d="M24 262 A27 27 0 0 1 40 245" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

// Stand-in for a certificate picture until the real file is set in data/certificates.js
function CertPlaceholder() {
  return (
    <div className="cert-thumb__placeholder" aria-hidden="true">
      <span className="cert-thumb__placeholder-title">CERTIFICATE</span>
      <span className="cert-thumb__placeholder-sub">TO BE ADDED</span>
    </div>
  )
}

// A group heading in the right-hand column: red first part on top, white "Certificates" under it, both right-aligned.
// narrow = a long red part that has to wrap into two lines to fit in the small space beside the certificate row
function SideHeading({ top, red, white, variants, narrow = false }) {
  return (
    <motion.h3
      variants={variants}
      className={`cert-side-heading${narrow ? ' cert-side-heading--narrow' : ''}`}
      style={{ position: 'absolute', right: u(SIDE_RIGHT), top: u(top) }}
    >
      <ChalkText
        as="span"
        className="cert-side-heading__red"
        style={{ fontFamily: 'var(--font-display)', fontSize: fs(62), letterSpacing: '0.02em', lineHeight: 1 }}
      >
        {red}
      </ChalkText>
      <span className="cert-side-heading__white">{white}</span>
    </motion.h3>
  )
}

// Round arrow button (same look as the arrows in the Projects pop-up). dir: -1 = previous, 1 = next
function RoundArrow({ dir, size, label, onClick, disabled = false, style }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="grid place-items-center rounded-full border border-white/60 bg-black/40 text-white transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black disabled:cursor-default disabled:opacity-30 disabled:hover:bg-black/40 disabled:hover:text-white"
      style={{ width: u(size), height: u(size), padding: 0, cursor: disabled ? 'default' : 'pointer', ...style }}
    >
      <svg viewBox="0 0 24 24" width="50%" height="50%" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
      </svg>
    </button>
  )
}

// The big viewer: the whole certificate picture + full title, organizer and date. Esc closes, left/right arrows browse all of them.
// The certificate image links to the original in a new tab.
function CertViewer({ certs, index, onIndex, onClose }) {
  const { setModalOpen } = useStage()
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  const current = certs[index]
  const [direction, setDirection] = useState(1)
  const navigate = useCallback((step) => {
    setDirection(step)
    onIndex((currentIndex) => (currentIndex + step + certs.length) % certs.length)
  }, [certs.length, onIndex])


  // Lock page scrolling while open, and give the close button focus
  useEffect(() => {
    setModalOpen(true)
    const opener = document.activeElement
    closeRef.current?.focus()
    return () => {
      setModalOpen(false)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [setModalOpen])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      } else if (event.key === 'ArrowLeft') {
        navigate(-1)
      } else if (event.key === 'ArrowRight') {
        navigate(1)
      } else if (event.key === 'Tab') {
        // keep Tab on the viewer's own buttons, never on the page behind it
        trapTab(event, dialogRef.current)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, onClose])

  return createPortal(
    <div
      className="cert-viewer"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      tabIndex={-1}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'grid',
        placeItems: 'center',
        // dimmed AND blurred: the page behind stays faintly visible but too blurry to read through the captions
        background: 'rgba(0, 0, 0, 0.6)',
        WebkitBackdropFilter: 'blur(12px)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div
        className="cert-viewer__reveal"
        onClick={(event) => event.stopPropagation()}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: u(18), maxWidth: '88vw' }}
      >
        <CertificateSlide index={index} direction={direction}>
          {/* the certificate picture, with its label sitting on the top edge */}
          <div style={{ position: 'relative' }}>
          <span className="cert-pill cert-pill--viewer">{current.kind}</span>
          {current.image ? (
            <a href={current.image} target="_blank" rel="noopener noreferrer" style={{ display: 'block' }}
              aria-label={`Open ${current.title} in a new tab`}>
              <img
                key={current.id}
                src={current.image}
                alt={`Certificate: ${current.title}`}
                style={{
                  display: 'block',
                  maxWidth: '88vw',
                  maxHeight: '66svh',
                  objectFit: 'contain',
                  border: '1px solid rgba(255,255,255,0.7)',
                  borderRadius: u(6),
                  background: '#e8e1d2',
                }}
              />
            </a>
          ) : (
            <div style={{ width: u(700), height: u(480) }}>
              <CertPlaceholder />
            </div>
          )}
          </div>
          <div style={{ textAlign: 'center', color: '#fff' }}>
            <h3
              style={{
                margin: `${u(2)} auto 0`,
                maxWidth: u(1200),
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: fs(40),
                lineHeight: 1.1,
              }}
            >
              {current.title}
            </h3>
            <p
              style={{
                margin: `${u(10)} 0 0`,
                fontFamily: 'var(--font-plex)',
                fontWeight: 700,
                fontSize: fs(20),
                letterSpacing: '0.08em',
                lineHeight: 1.3,
                color: 'rgba(255,255,255,0.85)',
              }}
            >
              {current.organizer} · {current.date}
              {current.note ? ` · ${current.note}` : ''}
            </p>
            {current.image && (
              <p
                style={{
                  margin: `${u(8)} 0 0`,
                  fontFamily: 'var(--font-plex)',
                  fontWeight: 700,
                  fontSize: fs(14),
                  letterSpacing: '0.16em',
                  color: 'rgba(255,255,255,0.45)',
                }}
              >
                CLICK THE CERTIFICATE TO OPEN IN A NEW TAB
              </p>
            )}
          </div>
        </CertificateSlide>
      </div>

      <button
        ref={closeRef}
        type="button"
        aria-label="Close certificate"
        onClick={onClose}
        className="grid place-items-center rounded-full border border-white/60 bg-black/40 text-white transition-colors hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black"
        style={{ position: 'absolute', zIndex: 3, top: u(28), right: u(32), width: u(52), height: u(52), padding: 0, cursor: 'pointer' }}
      >
        <svg viewBox="0 0 24 24" width="50%" height="50%" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <RoundArrow
        dir={-1}
        size={56}
        label="Previous certificate"
        onClick={(event) => {
          event.stopPropagation()
          navigate(-1)
        }}
        style={{ position: 'absolute', left: u(40), top: '50%', translate: '0 -50%' }}
      />
      <RoundArrow
        dir={1}
        size={56}
        label="Next certificate"
        onClick={(event) => {
          event.stopPropagation()
          navigate(1)
        }}
        style={{ position: 'absolute', right: u(40), top: '50%', translate: '0 -50%' }}
      />
      <p
        style={{
          position: 'absolute',
          bottom: u(24),
          left: 0,
          right: 0,
          margin: 0,
          textAlign: 'center',
          fontFamily: 'var(--font-plex)',
          fontWeight: 700,
          fontSize: fs(18),
          letterSpacing: '0.2em',
          color: 'rgba(255,255,255,0.7)',
        }}
      >
        {pad(index + 1)} / {pad(certs.length)}
      </p>
    </div>,
    document.body,
  )
}

export default function Certificates() {
  const { activeSection } = useStage()
  const reduceMotion = useReducedMotion()

  // The entrance plays once, the first time Certificates is the active section
  const [entered, setEntered] = useState(false)
  if (!entered && activeSection === 'certificates') setEntered(true)

  // Which page of the seminar / event certificates is showing, and which certificate is open in the big viewer (null = none)
  const [page, setPage] = useState(0)
  const [viewing, setViewing] = useState(null)
  // Which skill course is showing (one at a time; the arrow goes to the next one and loops back to the first)
  const [courseIndex, setCourseIndex] = useState(0)
  const total = OTHER_CERTS.length
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  const start = page * PER_PAGE
  const visible = OTHER_CERTS.slice(start, start + PER_PAGE)
  const course = SKILL_COURSES[courseIndex]
  const courseDone = course.status === 'done'

  const closeViewer = () => {
    // the page behind shows the course / row page of the last certificate looked at
    if (viewing !== null) {
      if (viewing < COURSE_COUNT) setCourseIndex(viewing)
      else setPage(Math.floor((viewing - COURSE_COUNT) / PER_PAGE))
    }
    setViewing(null)
  }

  const container = {
    hidden: {},
    show: { transition: { delayChildren: reduceMotion ? 0 : 0.25, staggerChildren: reduceMotion ? 0 : 0.12 } },
  }
  const [direction, setDirection] = useState(1)
  const turnPage = (step) => {
    setDirection(step)
    setPage((current) => (current + step + pages) % pages)
  }
  const rowSlide = {
    incoming: (step) => ({ x: reduceMotion ? 0 : `${step * 100}%` }),
    shown: { x: '0%' },
    outgoing: (step) => ({ x: reduceMotion ? 0 : `${-step * 100}%` }),
  }

  const rise = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0.2 : 0.45, ease: EASE } },
  }

  return (
    <Section id="certificates" label="Certificates">
      <ChalkText
        as="h2"
        style={{
          position: 'absolute',
          right: u(150),
          top: u(40),
          margin: 0,
          fontFamily: 'var(--font-display)',
          fontSize: fs(128),
          lineHeight: 1,
          color: '#fff',
        }}
      >
        CERTIFICATES
      </ChalkText>

      <motion.div
        variants={container}
        initial="hidden"
        animate={entered ? 'show' : 'hidden'}
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* the badge hanging from the top-right corner of the page */}
        <HangingMedal reduceMotion={reduceMotion} />

        {/* Group 1: skill courses (in progress) */}
        <SideHeading top={COURSES.top + 4} red="Skill Courses" white="Certificates" variants={rise} />

        {/* the course ticket: same look as the certificate tickets below, in landscape (title, organizer and date on the ticket) */}
        <motion.span
          variants={rise}
          aria-hidden="true"
          className="cert-bar"
          style={{ left: u(LEFT + COURSES.width + 28), top: u(COURSES.top), height: u(COURSES.height) }}
        />

        <motion.div variants={rise} style={{ position: 'absolute', overflow: 'hidden', left: u(LEFT - 32),
          top: u(COURSES.top - 42), width: u(32 + COURSES.width + 28), height: u(COURSES.height + 104) }}>
          <AnimatePresence initial={false} mode="wait">
            <motion.article
              key={course.id}
              initial={{ x: '115%' }}
              animate={{ x: '0%' }}
              exit={{ x: '115%' }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: EASE }}
              className="cert-ticket cert-ticket--seminar cert-ticket--landscape"
              role={course.image ? 'button' : undefined}
              tabIndex={course.image ? 0 : undefined}
              aria-label={courseDone ? `${course.title}, course completed. Open certificate` : `${course.title}, course in progress`}
              onClick={course.image ? () => setViewing(courseIndex) : undefined}
              onKeyDown={
                course.image
                  ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setViewing(courseIndex)
                      }
                    }
                  : undefined
              }
              style={{
                position: 'absolute',
                left: u(32),
                top: u(42),
                width: u(COURSES.width),
                height: u(COURSES.height),
              }}
            >
              <TicketFrame w={COURSES.width} h={COURSES.height} notch={9} corner={7} strokeWidth={1.5} />
              <div className="cert-landscape__body">
                <div className="cert-landscape__thumb">
                  {course.image ? <img src={course.preview} alt="" decoding="async" onError={fallbackTo(course.image)} /> : <CertPlaceholder />}
                </div>
                <div className="cert-landscape__text">
                  <span className="cert-pill">{courseDone ? course.kind : 'IN PROGRESS'}</span>
                  <h4 className="cert-landscape__title">{course.shortTitle ?? course.title}</h4>
                  <div className="cert-landscape__organizer">
                    <span className="cert-seminar__organizer-label">Organizer</span>
                    <span className="cert-landscape__organizer-name">{course.organizer ?? 'To be added'}</span>
                  </div>
                  <p className="cert-landscape__date">{course.date ?? ''}</p>
                </div>
              </div>
              <span className="cert-ticket-no">{pad(courseIndex + 1)}</span>
              {courseDone && <IssuedStamp />}
            </motion.article>
          </AnimatePresence>
        </motion.div>


        {/* course counter + next arrow, in the heading column under "Skill Courses" (only when there is more than one course) */}
        {SKILL_COURSES.length > 1 && (
          <motion.div
            variants={rise}
            className="cert-pager"
            style={{ position: 'absolute', right: u(SIDE_RIGHT), top: u(COURSES.top + 130), rotate: '-2deg', transformOrigin: 'right center' }}
          >
            <div className="cert-pager__buttons">
              <RoundArrow
                dir={1}
                size={40}
                label="Next course"
                onClick={() => setCourseIndex((courseIndex + 1) % SKILL_COURSES.length)}
              />
            </div>
          </motion.div>
        )}

        {/* Group 2: other certificates (publication, workshop, seminars), 3 per page */}
        <SideHeading top={SEMINARS.top} red="Other" white="Certificates" variants={rise} />

        {/* page counter + arrows, in the heading column under "Seminar and Event" (only when there is more than one page) */}
        {pages > 1 && (
          <motion.div
            variants={rise}
            className="cert-pager"
            style={{ position: 'absolute', right: u(SIDE_RIGHT), top: u(SEMINARS.top + 130), rotate: '-2deg', transformOrigin: 'right center' }}
          >
            <div className="cert-pager__buttons">
              <RoundArrow dir={-1} size={40} label="Previous certificates" onClick={() => turnPage(-1)} />
              <RoundArrow dir={1} size={40} label="Next certificates" onClick={() => turnPage(1)} />
            </div>
          </motion.div>
        )}

        <motion.div variants={rise} style={{ position: 'absolute', overflow: 'hidden', left: u(LEFT - 32),
          top: u(SEMINARS.top - 42), width: u(64 + PER_PAGE * SEMINARS.width + (PER_PAGE - 1) * SEMINARS.gap),
          height: u(SEMINARS.height + 104) }}>
          <AnimatePresence initial={false} custom={direction}>
            <motion.div key={page} custom={direction} variants={rowSlide} initial="incoming" animate="shown" exit="outgoing"
              transition={{ duration: reduceMotion ? 0 : 0.72, ease: EASE }} style={{ position: 'absolute', inset: 0 }}>
          {visible.map((cert, index) => {
            const open = () => setViewing(COURSE_COUNT + start + index)
            const left = 32 + index * (SEMINARS.width + SEMINARS.gap)
            return (
              <motion.article
                key={cert.id}
                className="cert-ticket cert-ticket--seminar"
                role="button"
                tabIndex={0}
                aria-label={`${cert.title}, ${cert.kind.toLowerCase()} certificate, ${cert.date}. Open certificate`}
                onClick={open}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    open()
                  }
                }}
                style={{
                  position: 'absolute',
                  pointerEvents: 'auto', // the row around the tickets lets clicks through to the page arrows
                  left: u(left),
                  top: u(42),
                  width: u(SEMINARS.width),
                  height: u(SEMINARS.height),
                }}
              >
                <TicketFrame w={SEMINARS.width} h={SEMINARS.height} notch={9} corner={7} strokeWidth={1.5} />
                <div className="cert-seminar__body">
                  <div className="cert-thumb">
                    {cert.image ? (
                      <img
                        src={cert.preview}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        onError={fallbackTo(cert.image)}
                      />
                    ) : (
                      <CertPlaceholder />
                    )}
                  </div>
                  <span className="cert-pill">{cert.kind}</span>
                  <h4 className="cert-seminar__title">{cert.shortTitle ?? cert.title}</h4>
                  <div className="cert-seminar__organizer">
                    <span className="cert-seminar__organizer-label">Organizer</span>
                    <span className="cert-seminar__organizer-name">{cert.organizer ?? 'To be added'}</span>
                  </div>
                  <p className="cert-seminar__date">{cert.date}</p>
                </div>
                <span className="cert-ticket-no">{pad(start + index + 1)}</span>
                <IssuedStamp />
              </motion.article>
            )
          })}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {viewing !== null && (
        <CertViewer certs={ALL_CERTS} index={viewing} onIndex={setViewing} onClose={closeViewer} />
      )}
    </Section>
  )
}
