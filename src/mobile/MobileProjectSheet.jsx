// Owner: Claude
// The project pop-up for phones. Same content as the desktop "Now Showing" pop-up (data/projects.js):
// swipeable pictures (tap one to see it big), type + finished date, description, my role, tools, links, test accounts.
// Prev / next project buttons at the bottom switch project without closing.

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import MobileSheet from './MobileSheet'

const pad = (n) => String(n).padStart(2, '0')
const WAKE_NOTE = 'May take a moment to wake up on the first visit.'

// One test-account value with a visible Copy button. 'PLACEHOLDER' shows plain text and no button.
function Credential({ label, value }) {
  const [done, setDone] = useState(false)
  const isPlaceholder = !value || value === 'PLACEHOLDER'
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      /* clipboard blocked: the text is on screen to copy by hand */
    }
    setDone(true)
    setTimeout(() => setDone(false), 1400)
  }
  return (
    <div className="m-cred">
      <span className="m-cred__label">{label}</span>
      <span className="m-cred__value" style={isPlaceholder ? { opacity: 0.4 } : undefined}>
        {value}
      </span>
      {!isPlaceholder && (
        <button type="button" className="m-cred__copy" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>
          {done ? 'Copied' : 'Copy'}
        </button>
      )}
    </div>
  )
}

function ProjectContent({ project, index, count, bodyRef, onPrev, onNext }) {
  const galleryRef = useRef(null)
  const [frame, setFrame] = useState(0)
  const [zoom, setZoom] = useState(false)

  const media = project.media?.length ? project.media : [{ type: 'image', src: project.cover, alt: project.title }]
  const current = media[Math.min(frame, media.length - 1)]
  const portrait = Boolean(project.coverRatio)
  const accounts = project.demo ? (Array.isArray(project.demo) ? project.demo : [project.demo]) : []
  const hasLinks = Boolean(project.liveUrl || project.downloadUrl)

  // a new project always starts at the top
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [bodyRef])

  const onGalleryScroll = () => {
    const g = galleryRef.current
    if (g) setFrame(Math.round(g.scrollLeft / g.clientWidth))
  }
  const goFrame = (d) => {
    const g = galleryRef.current
    if (!g) return
    const next = (frame + d + media.length) % media.length
    g.scrollTo({ left: next * g.clientWidth, behavior: 'smooth' })
  }

  return (
    <>
      <p className="m-eyebrow">
        <span className="m-dot" aria-hidden="true" />
        Now showing
        {count > 1 && (
          <span className="m-eyebrow__count">
            {pad(index + 1)} / {pad(count)}
          </span>
        )}
      </p>

      {/* pictures: swipe sideways, tap one to see it big */}
      <div ref={galleryRef} className="m-gallery" onScroll={onGalleryScroll}>
        {media.map((m, i) => (
          <div className="m-gallery__slide" key={m.src}>
            {m.type === 'video' ? (
              <div className="m-screen">
                <video src={m.src} controls playsInline preload="metadata" aria-label={m.alt} />
              </div>
            ) : (
              <button
                type="button"
                className={`m-screen${portrait ? ' m-screen--portrait' : ''}`}
                style={portrait ? { aspectRatio: project.coverRatio } : undefined}
                onClick={() => setZoom(true)}
                aria-label="View larger picture"
              >
                <img src={m.src} alt={m.alt ?? project.title} loading={i === 0 ? 'eager' : 'lazy'} draggable="false" />
              </button>
            )}
          </div>
        ))}
      </div>

      {media.length > 1 && (
        <div className="m-frame-bar">
          <button type="button" className="m-round m-round--sm" aria-label="Previous picture" onClick={() => goFrame(-1)}>
            <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
              <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
          <p className="m-frame-bar__text">
            {current.caption && <span className="m-frame-bar__caption">{current.caption}</span>}
            <span>
              Frame {pad(frame + 1)} / {pad(media.length)}
            </span>
          </p>
          <button type="button" className="m-round m-round--sm" aria-label="Next picture" onClick={() => goFrame(1)}>
            <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
              <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
        </div>
      )}

      <h2 className="m-sheet-title">{project.title}</h2>
      <div className="m-title-bar" aria-hidden="true" />

      <p className="m-meta">
        {project.type && <span className="m-pill">{project.type}</span>}
        <span className="m-meta__date">
          Finished on: <span className="m-red">{project.date}</span>
        </span>
      </p>

      <p className="m-body">{project.description}</p>

      {project.role && (
        <div className="m-block">
          <p className="m-label">
            My role{project.team && <span className="m-label__sub">{'  ·  '}{project.team}</span>}
          </p>
          <p className="m-body m-body--white">{project.role}</p>
        </div>
      )}

      {project.tools?.length > 0 && (
        <div className="m-block">
          <p className="m-label">Built with</p>
          <ul className="m-tags">
            {project.tools.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </div>
      )}

      {(hasLinks || accounts.length > 0) && (
        <div className="m-block">
          <p className="m-label">Links</p>
          {hasLinks && (
            <>
              <div className="m-links">
                {[
                  ['View Live Site', project.liveUrl],
                  ['Download APK', project.downloadUrl],
                ]
                  .filter(([, href]) => href)
                  .map(([name, href]) => (
                    <a key={name} className="m-btn" href={href} target="_blank" rel="noopener noreferrer">
                      {name} ↗
                    </a>
                  ))}
              </div>
              <p className="m-note">{project.liveNote ?? WAKE_NOTE}</p>
            </>
          )}
          {accounts.length > 0 && (
            <div className="m-accounts">
              <p className="m-label m-label--dim">{accounts.length > 1 ? 'Test accounts' : 'Test account'}</p>
              {accounts.map((acc, i) => (
                <div className="m-account" key={acc.label ?? i}>
                  {acc.label && <p className="m-account__name">{acc.label}</p>}
                  <Credential label="Email" value={acc.email} />
                  <Credential label="Password" value={acc.password} />
                </div>
              ))}
              <p className="m-note">Admin access available on request.</p>
            </div>
          )}
        </div>
      )}

      {count > 1 && (
        <nav className="m-sheet-nav" aria-label="Projects">
          <button type="button" onClick={onPrev}>
            ‹ Prev project
          </button>
          <button type="button" onClick={onNext}>
            Next project ›
          </button>
        </nav>
      )}

      {/* the big picture viewer */}
      <AnimatePresence>
        {zoom && current.type !== 'video' && (
          <MobileSheet key="zoom" label="Picture viewer" variant="viewer" onClose={() => setZoom(false)}>
            <div className="m-viewer">
              <img src={current.src} alt={current.alt ?? project.title} draggable="false" />
              {current.caption && <p className="m-viewer__caption">{current.caption}</p>}
              {media.length > 1 && (
                <div className="m-viewer__nav">
                  <button type="button" className="m-round" aria-label="Previous picture" onClick={() => goFrame(-1)}>
                    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
                      <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </button>
                  <span>
                    {pad(frame + 1)} / {pad(media.length)}
                  </span>
                  <button type="button" className="m-round" aria-label="Next picture" onClick={() => goFrame(1)}>
                    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
                      <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </MobileSheet>
        )}
      </AnimatePresence>
    </>
  )
}

export default function MobileProjectSheet({ project, index, count, onPrev, onNext, onClose }) {
  const bodyRef = useRef(null)
  return (
    <MobileSheet label={project.title} onClose={onClose} bodyRef={bodyRef}>
      {/* keyed by project, so switching project resets the pictures and the scroll position */}
      <ProjectContent key={project.id} project={project} index={index} count={count} bodyRef={bodyRef} onPrev={onPrev} onNext={onNext} />
    </MobileSheet>
  )
}
