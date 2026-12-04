// Owner: Claude, see PLAN.md section 11.4
// The project pop-up, "Now Showing" design. It opens when the MAIN project card is clicked.
//   - the picture / video sits on a dark "screen" (same thin white glowing border as the project cards) with a faint
//     projector beam falling on it. Small film-frame thumbnails below switch between pictures (only when there are
//     several).
//   - the info reads like end credits on the right: title, type + "Finished on", description, my role, tools (chips),
//     links and a test account. A link only shows when the project has it, so a mobile app just shows its pictures.
//   - a mobile project (data/projects.js has `coverRatio`) gets a tall phone-shaped screen instead of a landscape one.
// Keys: Left / Right = previous / next PROJECT, Up / Down = previous / next FRAME (picture), Esc = close.
// Entrance: dark overlay, the screen "powers on" (a line opens out, then drops open), the picture fades in, then the
// credits fade up one by one. Esc, click outside or the X close it. Focus stays inside while it is open.
// All sizes are design px (u / fs). Everything is plain CSS, there are no images.

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import { u, fs } from '../../lib/units'

// ---- sizes you may want to tweak (design px) ----------------------------------------------------------------------
const BOX_W = 1500
const BOX_H = 920
const LEFT_W = 880 // the screen column
const RIGHT_X = 960 // where the credits column starts
const RIGHT_W = 540
const SCREEN = { landscapeW: 880, landscapeH: 500, portraitH: 540 } // portrait width follows the project's coverRatio
const ZONE_TOP = 120 // the screen sits centred in a zone this far from the top ...
const ZONE_H = 600 // ... and this tall
const CREDITS_TOP = ZONE_TOP - 30 // where the credits column starts

const FOCUSABLE = 'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
const GLOW = '0 0 calc(5 * var(--u)) rgba(255,255,255,0.65), 0 0 calc(26 * var(--u)) rgba(255,255,255,0.28)'
const HOLES = 'repeating-linear-gradient(90deg, rgba(255,255,255,0.4) 0 calc(7 * var(--u)), transparent calc(7 * var(--u)) calc(15 * var(--u)))'

const labelStyle = {
  margin: 0,
  fontFamily: 'var(--font-label)',
  fontSize: fs(15),
  letterSpacing: u(5),
  color: 'var(--color-label-red)',
  textTransform: 'uppercase',
}

// The readable font for paragraphs and chips (Days One is too wide and heavy for long text). Loaded in index.html.
const BODY = 'var(--font-inter)'

// Shown under the links of EVERY project (a project can override it with its own `liveNote` in data/projects.js)
const WAKE_NOTE = 'May take a moment to wake up on the first visit.'

// A rounded outlined tag, used for the tools
const chipStyle = {
  padding: `${u(5)} ${u(16)}`,
  border: '1px solid rgba(255,255,255,0.45)',
  borderRadius: u(999),
  background: 'rgba(255,255,255,0.06)',
  fontFamily: BODY,
  fontSize: fs(15),
  lineHeight: 1.4,
  color: '#fff',
  whiteSpace: 'nowrap',
}

// A round outlined < or > button (dir = -1 or 1). Used under the screen and in the big picture viewer.
function RoundArrow({ dir, label, onClick, size = 34, style }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="transition-colors duration-200 hover:bg-white hover:text-black"
      style={{
        flex: 'none',
        width: u(size),
        height: u(size),
        padding: u(size * 0.28),
        borderRadius: '50%',
        border: '1px solid rgba(255,255,255,0.45)',
        background: 'transparent',
        color: '#fff',
        cursor: 'pointer',
        ...style,
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" width="100%" height="100%">
        <path d={dir < 0 ? 'M15 5L8 12L15 19' : 'M9 5L16 12L9 19'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </button>
  )
}

// A test-account row: label, the value (selectable text) and a visible Copy button (shows "Copied" for a moment).
// A value of 'PLACEHOLDER' is shown as plain text with no button.
function CredentialRow({ label, value }) {
  const [done, setDone] = useState(false)
  const isPlaceholder = !value || value === 'PLACEHOLDER'
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      /* clipboard can be blocked: the text is still on screen to copy by hand */
    }
    setDone(true)
    setTimeout(() => setDone(false), 1400)
  }
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        columnGap: u(14),
        padding: `${u(6)} ${u(8)} ${u(6)} ${u(16)}`,
        border: '1px dashed rgba(255,255,255,0.45)',
        borderRadius: u(10),
        background: 'rgba(255,255,255,0.04)',
      }}
    >
      <span style={{ flex: 'none', width: u(150), whiteSpace: 'nowrap', fontFamily: 'var(--font-label)', fontSize: fs(11), letterSpacing: u(2.5), textTransform: 'uppercase', color: 'var(--color-label-red)' }}>{label}</span>
      <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', userSelect: 'all', fontFamily: 'var(--font-plex)', fontWeight: 700, fontSize: fs(15), letterSpacing: u(0.5), color: isPlaceholder ? 'rgba(255,255,255,0.4)' : '#fff' }}>{value}</span>
      {!isPlaceholder && (
        <button
          type="button"
          onClick={copy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="transition-colors duration-200 hover:bg-white hover:text-black"
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            columnGap: u(7),
            minWidth: u(96),
            justifyContent: 'center',
            padding: `${u(5)} ${u(12)}`,
            border: '1px solid rgba(255,255,255,0.6)',
            borderRadius: u(999),
            background: done ? '#fff' : 'transparent',
            color: done ? '#000' : '#fff',
            fontFamily: 'var(--font-label)',
            fontSize: fs(12),
            letterSpacing: u(2),
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" width={u(14)} height={u(14)}>
            {done ? (
              <path d="M5 12.5L10 17.5L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            ) : (
              <>
                <rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" stroke="currentColor" strokeWidth="2" fill="none" />
              </>
            )}
          </svg>
          {done ? 'Copied' : 'Copy'}
        </button>
      )}
    </div>
  )
}

export default function ProjectModal({ project, index = 0, count = 1, onPrev, onNext, onClose }) {
  const { setModalOpen } = useStage()
  const reduceMotion = useReducedMotion()
  const boxRef = useRef(null)
  const closeBtnRef = useRef(null)
  const closeRef = useRef(onClose)
  const goRef = useRef(null)
  const zoomRef = useRef(false)
  const mediaNavRef = useRef(null)
  const lightboxRef = useRef(null)
  const lbCloseRef = useRef(null)
  const thumbsRef = useRef(null)
  const [zoom, setZoom] = useState(false) // is the big picture viewer open?
  const [mediaIndex, setMediaIndex] = useState(0)
  // 0 = the pop-up has just opened, 1 / -1 = the visitor moved to the next / previous project (the content then swaps with a
  // short slide + fade instead of replaying the whole "power on" intro)
  const [dir, setDir] = useState(0)
  const switched = dir !== 0

  const media = project.media?.length ? project.media : [{ type: 'image', src: project.cover, alt: project.title }]
  const current = media[Math.min(mediaIndex, media.length - 1)]
  const portrait = Boolean(project.coverRatio)
  const screenH = portrait ? SCREEN.portraitH : SCREEN.landscapeH
  const screenW = portrait ? Math.round(SCREEN.portraitH * project.coverRatio) : SCREEN.landscapeW
  const hasLinks = Boolean(project.liveUrl || project.downloadUrl)
  // one account { email, password } or several [{ label, email, password }]
  const accounts = project.demo ? (Array.isArray(project.demo) ? project.demo : [project.demo]) : []
  const pad = (n) => String(n).padStart(2, '0')
  const hints = [count > 1 && '← → project', media.length > 1 && '↑ ↓ frame', 'esc close'].filter(Boolean)

  useEffect(() => {
    closeRef.current = onClose
  })
  // go to the next (+1) or previous (-1) project without closing. Projects.jsx swaps the project and turns the rail behind.
  const goProject = useCallback((d) => {
    if (count < 2) return
    setDir(d)
    setMediaIndex(0)
    if (d > 0) onNext?.()
    else onPrev?.()
  }, [count, onNext, onPrev])

  useEffect(() => {
    goRef.current = goProject
  }, [goProject])

  // next (+1) / previous (-1) picture, wrapping around. Used by the small < > buttons, the arrow keys and the viewer.
  useEffect(() => {
    zoomRef.current = zoom
    mediaNavRef.current = (d) => setMediaIndex((i) => (i + d + media.length) % media.length)
  })
  // keep the chosen thumbnail in view when there are more thumbnails than fit
  useEffect(() => {
    const c = thumbsRef.current
    const b = c?.querySelector('[aria-current="true"]')
    if (c && b) c.scrollTo({ left: b.offsetLeft - (c.clientWidth - b.clientWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [mediaIndex, reduceMotion])
  // the viewer's X takes focus when it opens
  useEffect(() => {
    if (zoom) lbCloseRef.current?.focus({ preventScroll: true })
  }, [zoom])

  // the stage locks page scrolling while a modal is open
  useEffect(() => {
    setModalOpen(true)
    return () => setModalOpen(false)
  }, [setModalOpen])

  // focus starts on the X, Esc closes, Tab stays inside, focus goes back to the card when it closes
  useEffect(() => {
    const opener = document.activeElement
    const box = boxRef.current
    closeBtnRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      // while the big picture viewer is open it owns the keys: Esc closes only the viewer, arrows change picture
      if (zoomRef.current) {
        if (e.key === 'Escape') {
          e.stopPropagation()
          setZoom(false)
          closeBtnRef.current?.focus({ preventScroll: true })
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault()
          mediaNavRef.current?.(e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1)
        } else if (e.key === 'Tab') {
          const items = [...(lightboxRef.current?.querySelectorAll('button') ?? [])]
          if (items.length === 0) return
          const first = items[0]
          const last = items[items.length - 1]
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
          } else if (!lightboxRef.current?.contains(document.activeElement)) {
            e.preventDefault()
            first.focus()
          }
        }
        return
      }
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
        return
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (e.target.closest?.('video, input, textarea')) return // let a video's own controls use the arrows
        e.preventDefault()
        goRef.current?.(e.key === 'ArrowRight' ? 1 : -1)
        return
      }
      // Up / Down = previous / next frame (picture)
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        if (e.target.closest?.('video, input, textarea')) return
        e.preventDefault()
        mediaNavRef.current?.(e.key === 'ArrowDown' ? 1 : -1)
        return
      }
      if (e.key !== 'Tab') return
      const list = [...box.querySelectorAll(FOCUSABLE)]
      if (list.length === 0) {
        e.preventDefault()
        return
      }
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener && typeof opener.focus === 'function') opener.focus()
    }
  }, [])

  // ---- animation ----------------------------------------------------------------------------------------------------
  const rise = reduceMotion ? 0 : 16
  const credits = {
    hide: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08, delayChildren: reduceMotion ? 0 : switched ? 0.15 : 0.75 } },
  }
  const item = {
    hide: { opacity: 0, y: rise },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  }

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeRef.current()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(4, 4, 5, 0.9)',
        backdropFilter: 'blur(7px)',
        WebkitBackdropFilter: 'blur(7px)',
      }}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        tabIndex={-1}
        style={{ position: 'relative', width: u(BOX_W), height: u(BOX_H), outline: 'none' }}
      >
        {/* projector beam: a soft cone of light falling on the screen */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, delay: reduceMotion ? 0 : 0.1 }}
          style={{
            position: 'absolute',
            left: u(LEFT_W / 2 - 520),
            top: u(-260),
            width: u(1040),
            height: u(ZONE_TOP + ZONE_H / 2 + 260),
            clipPath: 'polygon(47% 0, 53% 0, 100% 100%, 0 100%)',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.16), rgba(255,255,255,0.03) 80%, rgba(255,255,255,0))',
            filter: `blur(${u(14)})`,
            pointerEvents: 'none',
          }}
        />

        {/* everything that changes with the project is keyed, so moving to another project swaps it with a short slide + fade */}
        <motion.div
          key={project.id}
          initial={switched && !reduceMotion ? { opacity: 0, x: dir * 56 } : { opacity: 1, x: 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: 'absolute', inset: 0 }}
        >
        {/* ---- left: the screen + caption + film-frame thumbnails ---- */}
        <div style={{ position: 'absolute', left: 0, top: u(ZONE_TOP), width: u(LEFT_W), height: u(ZONE_H), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <motion.div
            initial={reduceMotion || switched ? { opacity: 0 } : { opacity: 0, scaleX: 0, scaleY: 0.012 }}
            animate={reduceMotion || switched ? { opacity: 1 } : { opacity: 1, scaleX: [0, 1, 1], scaleY: [0.012, 0.012, 1] }}
            transition={reduceMotion || switched ? { duration: 0.2 } : { delay: 0.15, duration: 0.95, times: [0, 0.45, 1], ease: 'easeInOut' }}
            style={{
              position: 'relative',
              width: u(screenW),
              height: u(screenH),
              boxSizing: 'border-box',
              overflow: 'hidden',
              borderRadius: u(portrait ? 34 : 12),
              border: 'calc(2 * var(--u)) solid rgba(255,255,255,0.9)',
              boxShadow: GLOW,
              background: '#08080a',
            }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduceMotion || switched ? 0 : 0.95, duration: 0.5 }}
              style={{ position: 'absolute', inset: 0 }}
            >
              {current.type === 'video' ? (
                <video
                  key={current.src}
                  src={current.src}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={current.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
                />
              ) : (
                <img
                  key={current.src}
                  src={current.src}
                  alt={current.alt ?? project.title}
                  draggable="false"
                  style={{ width: '100%', height: '100%', objectFit: portrait ? 'contain' : 'cover', display: 'block', background: '#000' }}
                />
              )}
              {/* click the picture to see it bigger */}
              {current.type !== 'video' && (
                <>
                  <button
                    type="button"
                    aria-label="View larger picture"
                    onClick={() => setZoom(true)}
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 0, background: 'transparent', cursor: 'zoom-in' }}
                  />
                  <span
                    aria-hidden="true"
                    style={{ position: 'absolute', right: u(14), bottom: u(14), width: u(34), height: u(34), padding: u(8), borderRadius: '50%', background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.4)', pointerEvents: 'none' }}
                  >
                    <svg viewBox="0 0 24 24" width="100%" height="100%">
                      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </span>
                </>
              )}
            </motion.div>
          </motion.div>
        </div>

        {/* caption: the short title of the picture on the screen (from `caption` in data/projects.js), centred right under the screen */}
        {current.caption && (
          <p
            key={`${project.id}-${mediaIndex}`}
            style={{
              position: 'absolute',
              left: 0,
              width: u(LEFT_W),
              top: u(ZONE_TOP + ZONE_H / 2 + screenH / 2 + 12),
              margin: 0,
              textAlign: 'center',
              fontFamily: 'var(--font-label)',
              fontSize: fs(18),
              lineHeight: u(28),
              letterSpacing: u(4),
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.85)',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {current.caption}
          </p>
        )}

        {/* thumbnails as film frames, with a frame counter. Only when there is more than one picture/video */}
        {media.length > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduceMotion || switched ? 0 : 1.1, duration: 0.5 }}
            style={{
              position: 'absolute',
              left: 0,
              top: u(ZONE_TOP + ZONE_H + 22),
              width: u(LEFT_W),
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: u(10), minWidth: 0 }}>
              <RoundArrow dir={-1} label="Previous frame" onClick={() => mediaNavRef.current?.(-1)} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: u(5), maxWidth: u(LEFT_W - 190 - 100), minWidth: 0 }}>
              <div aria-hidden="true" style={{ height: u(5), backgroundImage: HOLES }} />
              <div ref={thumbsRef} className="[&::-webkit-scrollbar]:hidden" style={{ position: 'relative', display: 'flex', gap: u(8), overflowX: 'auto', scrollbarWidth: 'none' }}>
                {media.map((m, i) => (
                  <button
                    key={m.src}
                    type="button"
                    onClick={() => setMediaIndex(i)}
                    aria-label={`Show ${m.type} ${i + 1} of ${media.length}`}
                    aria-current={i === mediaIndex ? 'true' : undefined}
                    style={{
                      flex: 'none',
                      width: u(portrait ? 36 : 104),
                      height: u(portrait ? 64 : 58),
                      padding: 0,
                      overflow: 'hidden',
                      borderRadius: u(3),
                      border: `1px solid ${i === mediaIndex ? '#fff' : 'rgba(255,255,255,0.25)'}`,
                      background: '#111',
                      opacity: i === mediaIndex ? 1 : 0.5,
                      cursor: 'pointer',
                      transition: 'opacity 0.2s ease, border-color 0.2s ease',
                    }}
                  >
                    {m.type === 'video' ? (
                      <span style={{ color: '#fff', fontFamily: 'var(--font-label)', fontSize: fs(12) }}>VIDEO</span>
                    ) : (
                      <img src={m.src} alt="" draggable="false" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    )}
                  </button>
                ))}
              </div>
              <div aria-hidden="true" style={{ height: u(5), backgroundImage: HOLES }} />
              </div>
              <RoundArrow dir={1} label="Next frame" onClick={() => mediaNavRef.current?.(1)} />
            </div>
            <p style={{ ...labelStyle, color: 'rgba(255,255,255,0.55)', whiteSpace: 'nowrap', paddingBottom: u(4) }}>
              Frame {pad(mediaIndex + 1)} / {pad(media.length)}
            </p>
          </motion.div>
        )}

        {/* ---- right: the credits ---- */}
        <motion.div
          variants={credits}
          initial="hide"
          animate="show"
          style={{
            position: 'absolute',
            left: u(RIGHT_X),
            top: u(CREDITS_TOP),
            width: u(RIGHT_W),
            maxHeight: u(BOX_H - CREDITS_TOP - 10),
            overflowY: 'auto',
            scrollbarWidth: 'thin',
            paddingRight: u(8),
          }}
        >
          <motion.p variants={item} style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: u(14), color: 'rgba(255,255,255,0.6)' }}>
            <span aria-hidden="true" style={{ width: u(8), height: u(8), borderRadius: '50%', background: 'var(--color-active-red)', boxShadow: '0 0 calc(10 * var(--u)) var(--color-active-red)' }} />
            Now showing
            {count > 1 && (
              <span style={{ marginLeft: 'auto', letterSpacing: u(4), color: 'rgba(255,255,255,0.45)' }}>
                Project {pad(index + 1)} / {pad(count)}
              </span>
            )}
          </motion.p>

          <motion.h2
            variants={item}
            style={{
              margin: `${u(18)} 0 0`,
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: fs(72),
              lineHeight: 1.02,
              color: '#fff',
            }}
          >
            {project.title}
          </motion.h2>
          <motion.div variants={item} aria-hidden="true" style={{ width: u(120), height: u(4), margin: `${u(18)} 0 ${u(16)}`, background: '#a30d16' }} />

          <motion.p variants={item} style={{ margin: 0, display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: u(20) }}>
            {project.type && (
              <span
                style={{
                  padding: `${u(3)} ${u(16)}`,
                  border: '1px solid rgba(255,255,255,0.7)',
                  borderRadius: u(999),
                  fontFamily: 'var(--font-label)',
                  fontSize: fs(15),
                  letterSpacing: u(3),
                  lineHeight: 1.5,
                  textTransform: 'uppercase',
                  color: '#fff',
                }}
              >
                {project.type}
              </span>
            )}
            <span style={{ fontFamily: 'var(--font-date)', fontSize: fs(26), color: 'rgba(255,255,255,0.8)' }}>
              Finished on: <span style={{ color: 'var(--color-accent-red)' }}>{project.date}</span>
            </span>
          </motion.p>

          <motion.div variants={item} aria-hidden="true" style={{ height: 1, margin: `${u(22)} 0`, background: 'rgba(255,255,255,0.18)' }} />

          <motion.p
            variants={item}
            style={{ margin: 0, fontFamily: BODY, fontSize: fs(18), letterSpacing: u(0.2), lineHeight: 1.65, color: 'rgba(255,255,255,0.88)' }}
          >
            {project.description}
          </motion.p>

          {project.role && (
            <motion.div variants={item} style={{ marginTop: u(26) }}>
              <p style={labelStyle}>
                My role
                {project.team && <span style={{ color: 'rgba(255,255,255,0.5)', letterSpacing: u(3) }}>{'  ·  '}{project.team}</span>}
              </p>
              <p style={{ margin: `${u(8)} 0 0`, fontFamily: BODY, fontSize: fs(17), letterSpacing: u(0.2), lineHeight: 1.6, color: '#fff' }}>{project.role}</p>
            </motion.div>
          )}

          {project.tools?.length > 0 && (
            <motion.div variants={item} style={{ marginTop: u(26) }}>
              <p style={labelStyle}>Built with</p>
              <ul style={{ display: 'flex', flexWrap: 'wrap', gap: u(8), margin: `${u(12)} 0 0`, padding: 0, listStyle: 'none' }}>
                {project.tools.map((tool) => (
                  <li key={tool} style={chipStyle}>
                    {tool}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {(hasLinks || accounts.length > 0) && (
            <motion.div variants={item} style={{ marginTop: u(26) }}>
              <p style={labelStyle}>Links</p>
              {hasLinks && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: u(16), marginTop: u(12) }}>
                  {[
                    ['View Live Site', project.liveUrl],
                    ['Download APK', project.downloadUrl],
                  ]
                    .filter(([, href]) => href)
                    .map(([name, href]) => (
                      <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors duration-200 hover:bg-white hover:text-black"
                        style={{
                          padding: `${u(10)} ${u(24)}`,
                          border: '1px solid rgba(255,255,255,0.7)',
                          borderRadius: u(999),
                          color: '#fff',
                          textDecoration: 'none',
                          fontFamily: 'var(--font-label)',
                          fontSize: fs(17),
                          letterSpacing: u(3),
                          textTransform: 'uppercase',
                        }}
                      >
                        {name} ↗
                      </a>
                    ))}
                </div>
              )}
              {hasLinks && (
                <p style={{ margin: `${u(8)} 0 0`, fontFamily: BODY, fontSize: fs(14), color: 'rgba(255,255,255,0.55)' }}>{project.liveNote ?? WAKE_NOTE}</p>
              )}
              {accounts.length > 0 && (
                <div style={{ marginTop: u(18) }}>
                  <p style={{ ...labelStyle, color: 'rgba(255,255,255,0.6)' }}>{accounts.length > 1 ? 'Test accounts' : 'Test account'}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: u(14), marginTop: u(10) }}>
                    {accounts.map((acc, i) => (
                      <div key={acc.label ?? i} style={{ display: 'flex', flexDirection: 'column', gap: u(8) }}>
                        {acc.label && (
                          <p style={{ margin: 0, fontFamily: BODY, fontSize: fs(15), fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>{acc.label}</p>
                        )}
                        <CredentialRow label="Email" value={acc.email} />
                        <CredentialRow label="Password" value={acc.password} />
                      </div>
                    ))}
                  </div>
                  <p style={{ margin: `${u(10)} 0 0`, fontFamily: BODY, fontSize: fs(14), color: 'rgba(255,255,255,0.55)' }}>
                    Admin access available on request.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
        </motion.div>

        {/* previous / next project (outside the box, left and right), each with a small label so it is clear they change PROJECT */}
        {count > 1 &&
          [
            ['prev', -1, 'Previous project', 'Prev', 'M15 5L8 12L15 19', { left: u(-92) }],
            ['next', 1, 'Next project', 'Next', 'M9 5L16 12L9 19', { right: u(-92) }],
          ].map(([key, d, label, caption, path, side]) => (
            <button
              key={key}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => goProject(d)}
              className="transition-colors duration-200 hover:bg-white hover:text-black"
              style={{
                position: 'absolute',
                top: u(BOX_H / 2 - 26),
                width: u(52),
                height: u(52),
                padding: u(14),
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,0.5)',
                background: 'transparent',
                color: '#fff',
                cursor: 'pointer',
                ...side,
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" width="100%" height="100%">
                <path d={path} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: u(62),
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontFamily: 'var(--font-label)',
                  fontSize: fs(11),
                  letterSpacing: u(2.5),
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.55)',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                {caption}
              </span>
            </button>
          ))}

        {/* keyboard hints: centred under the picture column only (not the whole modal), so they never overlap the credits */}
        <p
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 0,
            width: u(LEFT_W),
            bottom: u(6),
            margin: 0,
            textAlign: 'center',
            fontFamily: 'var(--font-plex)',
            fontWeight: 700,
            fontSize: fs(15),
            letterSpacing: u(3.5),
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.4)',
            pointerEvents: 'none',
          }}
        >
          {hints.join('   ·   ')}
        </p>

        {/* close */}
        <button
          ref={closeBtnRef}
          type="button"
          aria-label="Close"
          onClick={() => closeRef.current()}
          className="transition-colors duration-200 hover:bg-white hover:text-black"
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            width: u(52),
            height: u(52),
            padding: u(15),
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.5)',
            background: 'transparent',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" width="100%" height="100%">
            <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </button>
      </div>

      {/* the big picture viewer: click a picture to open it, click outside / X / Esc to close, < > or arrow keys to change picture */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            key="viewer"
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label="Picture viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setZoom(false)
                closeBtnRef.current?.focus({ preventScroll: true })
              }
            }}
            style={{ position: 'absolute', inset: 0, zIndex: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2, 2, 3, 0.96)' }}
          >
            <motion.div
              key={current.src}
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              style={{ display: 'flex', pointerEvents: 'none' }}
            >
              {current.type === 'video' ? (
                <video
                  src={current.src}
                  controls
                  playsInline
                  aria-label={current.alt}
                  style={{ maxWidth: '84vw', maxHeight: '76vh', pointerEvents: 'auto', border: '1px solid rgba(255,255,255,0.7)', boxShadow: GLOW, background: '#000' }}
                />
              ) : (
                <img
                  src={current.src}
                  alt={current.alt ?? project.title}
                  draggable="false"
                  style={{ maxWidth: '84vw', maxHeight: '76vh', objectFit: 'contain', display: 'block', pointerEvents: 'auto', border: 'calc(2 * var(--u)) solid rgba(255,255,255,0.9)', borderRadius: u(portrait ? 28 : 10), boxShadow: GLOW, background: '#000' }}
                />
              )}
            </motion.div>

            {media.length > 1 && (
              <>
                {current.caption && (
                  <p style={{ ...labelStyle, position: 'absolute', left: 0, right: 0, bottom: u(74), textAlign: 'center', fontSize: fs(18), color: 'rgba(255,255,255,0.85)' }}>
                    {current.caption}
                  </p>
                )}
                <RoundArrow dir={-1} size={52} label="Previous frame" onClick={() => mediaNavRef.current?.(-1)} style={{ position: 'absolute', left: u(48), top: '50%', marginTop: u(-26) }} />
                <RoundArrow dir={1} size={52} label="Next frame" onClick={() => mediaNavRef.current?.(1)} style={{ position: 'absolute', right: u(48), top: '50%', marginTop: u(-26) }} />
                <p style={{ ...labelStyle, position: 'absolute', left: 0, right: 0, bottom: u(34), textAlign: 'center', color: 'rgba(255,255,255,0.55)' }}>
                  Frame {pad(mediaIndex + 1)} / {pad(media.length)}
                </p>
              </>
            )}

            <button
              ref={lbCloseRef}
              type="button"
              aria-label="Close picture viewer"
              onClick={() => {
                setZoom(false)
                closeBtnRef.current?.focus({ preventScroll: true })
              }}
              className="transition-colors duration-200 hover:bg-white hover:text-black"
              style={{ position: 'absolute', right: u(48), top: u(40), width: u(52), height: u(52), padding: u(15), borderRadius: '50%', border: '1px solid rgba(255,255,255,0.5)', background: 'transparent', color: '#fff', cursor: 'pointer' }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" width="100%" height="100%">
                <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body,
  )
}
