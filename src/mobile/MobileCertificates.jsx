// Owner: Claude
// Mobile Certificates: the skill courses on top, "Other Certificates" below as a two-column grid of ticket cards.
// Tap a card to open the certificate big (prev / next browse all of them). Data: data/certificates.js.

import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import MobileSection from './MobileSection'
import MobileSheet from './MobileSheet'
import ChalkText from '../components/ui/ChalkText'
import { SKILL_COURSES, OTHER_CERTS } from '../data/certificates'

const pad = (n) => String(n).padStart(2, '0')
const ALL_CERTS = [...SKILL_COURSES, ...OTHER_CERTS]

function Thumb({ cert }) {
  return cert.image ? (
    <img src={cert.image} alt="" loading="lazy" decoding="async" draggable="false" />
  ) : (
    <span className="m-thumb__empty">CERTIFICATE
      <br />
      TO BE ADDED
    </span>
  )
}

function GroupTitle({ red, white }) {
  return (
    <h3 className="m-group-title">
      <ChalkText as="span" className="m-group-title__red">
        {red}
      </ChalkText>
      <span className="m-group-title__white">{white}</span>
    </h3>
  )
}

function Viewer({ index, onIndex, onClose }) {
  const cert = ALL_CERTS[index]
  return (
    <MobileSheet label={cert.title} onClose={onClose} variant="viewer">
      <div className="m-viewer m-viewer--cert">
        <span className="m-pill m-pill--red">{cert.kind}</span>
        {cert.image ? (
          <img key={cert.id} src={cert.image} alt={`Certificate: ${cert.title}`} draggable="false" />
        ) : (
          <div className="m-thumb m-thumb--big">
            <Thumb cert={cert} />
          </div>
        )}
        <h3 className="m-viewer__title">{cert.title}</h3>
        <p className="m-viewer__info">
          {cert.organizer} · {cert.date}
          {cert.note ? ` · ${cert.note}` : ''}
        </p>
        <div className="m-viewer__nav">
          <button type="button" className="m-round" aria-label="Previous certificate" disabled={index === 0} onClick={() => onIndex(index - 1)}>
            <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
              <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
          <span>
            {pad(index + 1)} / {pad(ALL_CERTS.length)}
          </span>
          <button type="button" className="m-round" aria-label="Next certificate" disabled={index === ALL_CERTS.length - 1} onClick={() => onIndex(index + 1)}>
            <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
              <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
        </div>
      </div>
    </MobileSheet>
  )
}

export default function MobileCertificates() {
  const [viewing, setViewing] = useState(null)

  return (
    <MobileSection id="certificates" title="CERTIFICATES">
      <GroupTitle red="Skill Courses" white="Certificates" />
      <div className="m-courses">
        {SKILL_COURSES.map((course, i) => {
          const done = course.status === 'done'
          return (
            <button
              key={course.id}
              type="button"
              className="m-card m-card--course"
              onClick={() => setViewing(i)}
              aria-label={`${course.title}. Open certificate`}
            >
              <span className="m-thumb m-thumb--course">
                <Thumb cert={course} />
              </span>
              <span className="m-card__text">
                <span className="m-pill m-pill--red">{done ? course.kind : 'IN PROGRESS'}</span>
                <span className="m-card__title">{course.shortTitle ?? course.title}</span>
                <span className="m-card__org">{course.organizer}</span>
                {done && <span className="m-card__date">Claimed on: {course.claimedOn}</span>}
              </span>
            </button>
          )
        })}
      </div>

      <GroupTitle red="Other" white="Certificates" />
      <div className="m-certs">
        {OTHER_CERTS.map((cert, i) => (
          <button
            key={cert.id}
            type="button"
            className="m-card m-card--cert"
            onClick={() => setViewing(SKILL_COURSES.length + i)}
            aria-label={`${cert.title}, ${cert.kind.toLowerCase()} certificate, ${cert.date}. Open certificate`}
          >
            <span className="m-thumb">
              <Thumb cert={cert} />
            </span>
            <span className="m-pill m-pill--red m-pill--over">{cert.kind}</span>
            <span className="m-card__title">{cert.shortTitle ?? cert.title}</span>
            <span className="m-card__date">{cert.date}</span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {viewing !== null && <Viewer key="cert-viewer" index={viewing} onIndex={setViewing} onClose={() => setViewing(null)} />}
      </AnimatePresence>
    </MobileSection>
  )
}
