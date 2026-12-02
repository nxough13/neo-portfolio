// Owner: Claude, see PLAN.md section 11.5 (Phase 7)
// The Certificates page. Two groups, so a participation certificate is never mistaken for a skill credential:
//   1. "Skill Courses Certificates": courses Neo is taking now (bigger tickets with a lock, "IN PROGRESS", no certificate yet),
//      under a small "Course in Progress" label with a red bar. A finished course shows "Claimed on: <date>" instead.
//   2. "Seminar and Event Certificates": the publication, the workshop and the seminar / field trip certificates
//      (smaller, quieter tickets with a gold medal on the corner and a certificate picture). 3 fit in a row next to the
//      heading, so they are shown 3 per page with arrows + a counter. Clicking a ticket opens the certificate big,
//      with the full title, organizer and date. Clicking the big picture zooms in (scroll to look around, click or Esc to leave).
// Both group headings sit in a column on the right (red first part, white "Certificates" under it), level with their row.
// All the text lives in data/certificates.js. Positions below are design px (1920 x 1024).
// The content plays its entrance once, the first time this section is the active one (same idea as the Skills section).

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import Section from '../ui/Section'
import ChalkText from '../ui/ChalkText'
import { SKILL_COURSES, OTHER_CERTS } from '../../data/certificates'
import { EASE } from '../../lib/timing'
import { useStage } from '../../context/StageContext'
import { u, fs } from '../../lib/units'

// Layout (design px)
const LEFT = 700 // left edge of all the content (moved right so the side nav's CERTIFICATES label never touches it)
const SIDE_RIGHT = 150 // the heading column ends here (distance from the right edge), same as the big CERTIFICATES title
const COURSE_INDENT = 36 // the course row starts a little right of the certificates row, with a red bar in that space
const COURSES = { top: 300, width: 540, height: 165 } // one course ticket is shown at a time, with a next arrow on its right
const SEMINARS = { top: 545, width: 252, height: 336, gap: 36 } // tall enough for a 4-line title + a 3-line organizer
const PER_PAGE = 3 // how many tickets fit in a row, left of the heading column

const pad = (n) => String(n).padStart(2, '0')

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

// Faint film reel + perforated film strip behind the "in progress" tickets (decoration only)
function FilmReel() {
  const holes = [0, 72, 144, 216, 288]
  return (
    <svg className="cert-reel" viewBox="0 0 540 165" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#fff" strokeWidth="3">
        <circle cx="120" cy="100" r="72" />
        <circle cx="120" cy="100" r="14" />
      </g>
      <g fill="#fff">
        {holes.map((angle) => (
          <circle
            key={angle}
            cx={120 + 42 * Math.cos((angle * Math.PI) / 180)}
            cy={100 + 42 * Math.sin((angle * Math.PI) / 180)}
            r="12"
          />
        ))}
      </g>
      <path d="M190 114 C 300 122, 390 72, 530 62" stroke="#fff" strokeWidth="26" fill="none" strokeDasharray="10 6" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg className="cert-lock" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <rect x="5" y="11" width="14" height="10" rx="1.5" fill="currentColor" />
      <circle cx="12" cy="15.3" r="1.5" fill="#0a0505" />
      <rect x="11.4" y="15.3" width="1.2" height="3" fill="#0a0505" />
    </svg>
  )
}

// Shown instead of the lock once a course is finished
function CheckIcon() {
  return (
    <svg className="cert-lock" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Gold medal with a red ribbon, pinned on the top-left corner of every certificate ticket (decoration only)
function Medal() {
  return (
    <svg className="cert-medal" viewBox="0 0 44 64" aria-hidden="true">
      <defs>
        {/* ribbon: light on one side, dark on the other, so it looks like folded cloth */}
        <linearGradient id="cm-ribbon-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f0495a" />
          <stop offset="0.55" stopColor="#c4172a" />
          <stop offset="1" stopColor="#7d0a16" />
        </linearGradient>
        <linearGradient id="cm-ribbon-r" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#d81f33" />
          <stop offset="0.55" stopColor="#a8111f" />
          <stop offset="1" stopColor="#650812" />
        </linearGradient>
        {/* metal rim: bright top-left edge, dark bottom-right edge */}
        <linearGradient id="cm-rim" x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#fff7cf" />
          <stop offset="0.4" stopColor="#e3a92b" />
          <stop offset="1" stopColor="#6e4607" />
        </linearGradient>
        {/* the same rim, flipped, for the thin inner edge of the rim (it catches light the other way) */}
        <linearGradient id="cm-rim-inner" x1="0.85" y1="0.95" x2="0.15" y2="0.05">
          <stop offset="0" stopColor="#fff2b8" />
          <stop offset="1" stopColor="#7a4d09" />
        </linearGradient>
        {/* the face of the medal, a little domed */}
        <radialGradient id="cm-face" cx="38%" cy="30%" r="85%">
          <stop offset="0" stopColor="#fff0a3" />
          <stop offset="0.5" stopColor="#e5ac2e" />
          <stop offset="1" stopColor="#a1700f" />
        </radialGradient>
        <linearGradient id="cm-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff8d6" />
          <stop offset="1" stopColor="#e9b93d" />
        </linearGradient>
        {/* inner shadow: the dark edge that makes the face look pressed into the rim */}
        <filter id="cm-inner" x="-10%" y="-10%" width="120%" height="120%">
          <feFlood floodColor="#2a1500" floodOpacity="0.85" result="c" />
          <feComposite in="c" in2="SourceAlpha" operator="out" result="outside" />
          <feGaussianBlur in="outside" stdDeviation="1.6" result="blur" />
          <feOffset in="blur" dx="0.9" dy="1.7" result="off" />
          <feComposite in="off" in2="SourceAlpha" operator="in" result="inner" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="inner" />
          </feMerge>
        </filter>
        <filter id="cm-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      {/* the two ribbon tails, behind the medal */}
      <path d="M11 26 L23 35 L17 62 L11 54 L2 58 Z" fill="url(#cm-ribbon-l)" stroke="#650812" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M33 26 L21 35 L27 62 L33 54 L42 58 Z" fill="url(#cm-ribbon-r)" stroke="#4f060e" strokeWidth="0.8" strokeLinejoin="round" />
      {/* a light fold line down each tail, and the dark V where the tails cross under the medal */}
      <path d="M12.5 30 L17.5 58" stroke="#ff8d98" strokeOpacity="0.45" strokeWidth="0.7" fill="none" />
      <path d="M31.5 30 L26.5 58" stroke="#ff6a79" strokeOpacity="0.3" strokeWidth="0.7" fill="none" />
      {/* shadow the medal casts on the ribbon */}
      <ellipse cx="22.6" cy="26.5" rx="15" ry="11" fill="#1a0004" fillOpacity="0.55" filter="url(#cm-soft)" />

      {/* little ring the ribbon hangs from */}
      <ellipse cx="22" cy="3.2" rx="3.2" ry="2.6" fill="none" stroke="url(#cm-rim)" strokeWidth="1.5" />

      {/* the medal: outer rim, thin inner rim edge, domed face with an inner shadow */}
      <circle cx="22" cy="20" r="16" fill="url(#cm-rim)" stroke="#5a3805" strokeWidth="0.7" />
      <circle cx="22" cy="20" r="13.7" fill="none" stroke="url(#cm-rim-inner)" strokeWidth="1" />
      <circle cx="22" cy="20" r="13" fill="url(#cm-face)" filter="url(#cm-inner)" />

      {/* raised star: a dark copy underneath, offset down-right, then the bright star on top */}
      <path d="M22.7 14.3l2 4.4 4.8.5-3.6 3.2 1.1 4.7-4.3-2.5-4.3 2.5 1.1-4.7-3.6-3.2 4.8-.5z" fill="#5e3a05" fillOpacity="0.6" />
      <path d="M22 13.5l2 4.4 4.8.5-3.6 3.2 1.1 4.7-4.3-2.5-4.3 2.5 1.1-4.7-3.6-3.2 4.8-.5z" fill="url(#cm-star)" stroke="#b8841a" strokeWidth="0.35" strokeLinejoin="round" />

      {/* shine: a soft highlight in the top-left of the face and a thin bright arc along the rim */}
      <ellipse cx="16.8" cy="13.6" rx="5.2" ry="2.6" transform="rotate(-35 16.8 13.6)" fill="#fff" fillOpacity="0.5" filter="url(#cm-soft)" />
      <path d="M9.4 15.5 A13 13 0 0 1 17 8.2" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="0.9" strokeLinecap="round" />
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
      <span className="cert-side-heading__red">{red}</span>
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
// Click the picture to zoom in (it opens at full size, scroll to look around); click again or press Esc to zoom out.
function CertViewer({ certs, index, onIndex, onClose }) {
  const { setModalOpen } = useStage()
  const closeRef = useRef(null)
  const current = certs[index]
  const [zoomed, setZoomed] = useState(false)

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

  // Going to another certificate always starts zoomed out
  useEffect(() => {
    setZoomed(false)
  }, [index])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        if (zoomed) setZoomed(false)
        else onClose()
      } else if (event.key === 'ArrowLeft') {
        onIndex(Math.max(index - 1, 0))
      } else if (event.key === 'ArrowRight') {
        onIndex(Math.min(index + 1, certs.length - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, certs.length, onIndex, onClose, zoomed])

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'grid',
        placeItems: 'center',
        // dark AND blurred, so nothing from the page behind (card text, headings) shows through the captions
        background: 'rgba(0, 0, 0, 0.94)',
        WebkitBackdropFilter: 'blur(14px)',
        backdropFilter: 'blur(14px)',
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: u(18), maxWidth: '88vw' }}
      >
        {/* the certificate picture, with its label sitting on the top edge */}
        <div style={{ position: 'relative' }}>
        <span className="cert-pill cert-pill--viewer">{current.kind}</span>
        {current.image ? (
          <img
            key={current.id}
            src={current.image}
            alt={`Certificate: ${current.title}`}
            title="Click to zoom in"
            onClick={() => setZoomed(true)}
            style={{
              display: 'block',
              maxWidth: '88vw',
              maxHeight: '66svh',
              objectFit: 'contain',
              border: '1px solid rgba(255,255,255,0.7)',
              borderRadius: u(6),
              background: '#e8e1d2',
              cursor: 'zoom-in',
            }}
          />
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
              CLICK THE CERTIFICATE TO ZOOM
            </p>
          )}
        </div>
      </div>

      {/* zoomed in: the certificate at full size, scrollable; click anywhere (or Esc) to zoom out */}
      {zoomed && current.image && (
        <div
          onClick={(event) => {
            event.stopPropagation()
            setZoomed(false)
          }}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            overflow: 'auto',
            background: '#050202',
            cursor: 'zoom-out',
          }}
        >
          <img
            src={current.image}
            alt={`Certificate, zoomed in: ${current.title}`}
            style={{ display: 'block', width: '1800px', maxWidth: 'none', margin: '0 auto' }}
          />
        </div>
      )}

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
        disabled={index === 0}
        onClick={(event) => {
          event.stopPropagation()
          onIndex(index - 1)
        }}
        style={{ position: 'absolute', left: u(40), top: '50%', translate: '0 -50%' }}
      />
      <RoundArrow
        dir={1}
        size={56}
        label="Next certificate"
        disabled={index === certs.length - 1}
        onClick={(event) => {
          event.stopPropagation()
          onIndex(index + 1)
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
    if (viewing !== null) setPage(Math.floor(viewing / PER_PAGE)) // the row behind shows the page of the last one looked at
    setViewing(null)
  }

  const container = {
    hidden: {},
    show: { transition: { delayChildren: reduceMotion ? 0 : 0.25, staggerChildren: reduceMotion ? 0 : 0.12 } },
  }
  // The row of tickets: it follows the page above (no animate of its own), and each page change re-plays the rise
  const pageRow = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
  }
  const drop = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : -90 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0.2 : 0.8, ease: EASE } },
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
        <motion.div variants={drop} className="cert-badge" aria-hidden="true">
          <CertBadge />
        </motion.div>

        {/* Group 1: skill courses (in progress) */}
        <SideHeading top={COURSES.top + 4} red="Skill Courses" white="Certificates" variants={rise} />

        {/* the red bar and the small label that start the course row.
            Unfinished course: "Course in Progress". Finished course: "Claimed on: <date>" */}
        <motion.span
          variants={rise}
          aria-hidden="true"
          className="cert-bar"
          style={{ left: u(LEFT), top: u(COURSES.top - 42), height: u(130) }}
        />
        <motion.p
          variants={rise}
          className="cert-group-label"
          style={{ position: 'absolute', left: u(LEFT + COURSE_INDENT), top: u(COURSES.top - 38), margin: 0 }}
        >
          {courseDone ? `Claimed on: ${course.claimedOn ?? 'date to be added'}` : 'Course in Progress'}
        </motion.p>

        <motion.article
          key={course.id}
          variants={rise}
          className="cert-ticket cert-ticket--course"
          aria-label={courseDone ? `${course.title}, course completed` : `${course.title}, course in progress`}
          style={{
            position: 'absolute',
            left: u(LEFT + COURSE_INDENT),
            top: u(COURSES.top),
            width: u(COURSES.width),
            height: u(COURSES.height),
          }}
        >
          <TicketFrame w={COURSES.width} h={COURSES.height} notch={15} corner={8} strokeWidth={2} />
          <FilmReel />
          <div className="cert-course__body">
            {courseDone ? <CheckIcon /> : <LockIcon />}
            <h4 className="cert-course__title">{course.title}</h4>
            <span className="cert-pill cert-pill--big">{courseDone ? 'COMPLETED' : 'IN PROGRESS'}</span>
          </div>
        </motion.article>

        {/* course counter + next arrow, in the heading column under "Skill Courses" (only when there is more than one course) */}
        {SKILL_COURSES.length > 1 && (
          <motion.div
            variants={rise}
            className="cert-pager"
            style={{ position: 'absolute', right: u(SIDE_RIGHT), top: u(COURSES.top + 130) }}
          >
            <span className="cert-pager__count" aria-live="polite">
              {pad(courseIndex + 1)} / {pad(SKILL_COURSES.length)}
            </span>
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

        {/* Group 2: seminar and event certificates, 3 per page */}
        <SideHeading top={SEMINARS.top} red="Seminar and Event" white="Certificates" variants={rise} narrow />

        {/* page counter + arrows, in the heading column under "Seminar and Event" (only when there is more than one page) */}
        {pages > 1 && (
          <motion.div
            variants={rise}
            className="cert-pager"
            style={{ position: 'absolute', right: u(SIDE_RIGHT), top: u(SEMINARS.top + 130) }}
          >
            <span className="cert-pager__count" aria-live="polite">
              {pad(start + 1)}–{pad(start + visible.length)} / {pad(total)}
            </span>
            <div className="cert-pager__buttons">
              <RoundArrow dir={1} size={40} label="Next certificates (goes back to the first page after the last)" onClick={() => setPage((page + 1) % pages)} />
            </div>
          </motion.div>
        )}

        <motion.div key={page} variants={pageRow} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {visible.map((cert, index) => {
            const open = () => setViewing(start + index)
            const left = LEFT + index * (SEMINARS.width + SEMINARS.gap)
            return (
              <motion.article
                key={cert.id}
                variants={rise}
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
                  top: u(SEMINARS.top),
                  width: u(SEMINARS.width),
                  height: u(SEMINARS.height),
                }}
              >
                <TicketFrame w={SEMINARS.width} h={SEMINARS.height} notch={9} corner={7} strokeWidth={1.5} />
                <div className="cert-seminar__body">
                  <div className="cert-thumb">
                    {cert.image ? (
                      <img
                        src={cert.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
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
                <Medal />
              </motion.article>
            )
          })}
        </motion.div>
      </motion.div>

      {viewing !== null && (
        <CertViewer certs={OTHER_CERTS} index={viewing} onIndex={setViewing} onClose={closeViewer} />
      )}
    </Section>
  )
}
