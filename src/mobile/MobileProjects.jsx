// Owner: Claude
// Mobile Projects: a swipeable row of project cards (one big, the neighbours peek in, dimmed), a counter and arrows.
// Tap a side card to bring it to the middle; tap the middle card to open its sheet. Data: data/projects.js.

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import MobileSection from './MobileSection'
import MobileProjectSheet from './MobileProjectSheet'
import { PROJECTS } from '../data/projects'

export default function MobileProjects() {
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0) // the card in the middle
  const [openIndex, setOpenIndex] = useState(null) // the project whose sheet is open (null = none)

  const onScroll = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const center = track.scrollLeft + track.clientWidth / 2
    let best = 0
    let bestDistance = Infinity
    ;[...track.children].forEach((el, i) => {
      const distance = Math.abs(el.offsetLeft + el.offsetWidth / 2 - center)
      if (distance < bestDistance) {
        bestDistance = distance
        best = i
      }
    })
    setIndex(best)
  }, [])

  const scrollToIndex = useCallback((i, behavior = 'smooth') => {
    const track = trackRef.current
    const el = track?.children[i]
    if (!track || !el) return
    track.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2, behavior })
  }, [])

  // keep the row in step when the sheet moves to another project
  useEffect(() => {
    if (openIndex !== null) scrollToIndex(openIndex, 'auto')
  }, [openIndex, scrollToIndex])

  const step = (d) => scrollToIndex((index + d + PROJECTS.length) % PROJECTS.length)

  return (
    <MobileSection id="projects" title="PROJECTS">
      <div ref={trackRef} className="m-proj-track" onScroll={onScroll}>
        {PROJECTS.map((project, i) => {
          const active = i === index
          const portrait = Boolean(project.coverRatio)
          return (
            <article key={project.id} className="m-proj" data-active={active}>
              <button
                type="button"
                className="m-proj__cover"
                onClick={() => (active ? setOpenIndex(i) : scrollToIndex(i))}
                aria-label={active ? `Open ${project.title}` : `Show ${project.title}`}
              >
                <img
                  src={project.cover}
                  alt={`${project.title} preview`}
                  loading={i < 2 ? 'eager' : 'lazy'}
                  draggable="false"
                  className={portrait ? 'm-proj__img m-proj__img--portrait' : 'm-proj__img'}
                />
                {active && <span className="m-proj__open">Tap to open</span>}
              </button>
              <div className="m-proj__meta">
                <h3 className="m-proj__title">{project.title}</h3>
                <p className="m-proj__sub">
                  <span className="m-pill">{project.type}</span>
                  <span className="m-proj__date">
                    Finished on: <span className="m-red">{project.date}</span>
                  </span>
                </p>
              </div>
            </article>
          )
        })}
      </div>

      <div className="m-proj__nav">
        <button type="button" className="m-round" aria-label="Previous project" onClick={() => step(-1)}>
          <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
            <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </button>
        <span className="m-proj__count">
          {index + 1}/{PROJECTS.length}
        </span>
        <button type="button" className="m-round" aria-label="Next project" onClick={() => step(1)}>
          <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
            <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        </button>
      </div>

      <AnimatePresence>
        {openIndex !== null && (
          <MobileProjectSheet
            key="project-sheet"
            project={PROJECTS[openIndex]}
            index={openIndex}
            count={PROJECTS.length}
            onPrev={() => setOpenIndex((i) => (i - 1 + PROJECTS.length) % PROJECTS.length)}
            onNext={() => setOpenIndex((i) => (i + 1) % PROJECTS.length)}
            onClose={() => setOpenIndex(null)}
          />
        )}
      </AnimatePresence>
    </MobileSection>
  )
}

