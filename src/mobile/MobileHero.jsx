// Owner: Claude
// Mobile Hero: big chalk NEO behind the photo, name + role, and the two tickets.
// Tap the letter E to fade the photo (same trick as hovering the E on desktop).

import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import ChalkText from '../components/ui/ChalkText'
import MobileTicket from './MobileTicket'
import { useMobile } from './mobileContext'
import { RESUME_URL } from '../data/about'
import { E_HOVER_PHOTO_OPACITY, EASE } from '../lib/timing'

export default function MobileHero() {
  const reduce = useReducedMotion()
  const { openContact } = useMobile()
  const [dim, setDim] = useState(false)

  // Fade-up on load. reduced motion = no movement
  const rise = (delay, y = 28) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.5, ease: EASE } }

  return (
    <section id="hero" aria-label="Home" className="m-hero">
      <div className="m-hero__stage">
        <ChalkText as="h1" size="lg" aria-label="Neo" className="m-neo">
          <motion.span aria-hidden="true" className="m-neo__l" {...rise(0.7, 40)}>
            N
          </motion.span>{' '}
          <motion.span aria-hidden="true" className="m-neo__l m-neo__e" onClick={() => setDim((d) => !d)} {...rise(0.78, 40)}>
            E
          </motion.span>{' '}
          <motion.span aria-hidden="true" className="m-neo__l" {...rise(0.86, 40)}>
            O
          </motion.span>
        </ChalkText>

        <motion.div
          className="m-hero__photo"
          initial={reduce ? false : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduce ? { duration: 0.2 } : { delay: 0.95, type: 'spring', stiffness: 140, damping: 14 }}
          style={{ transformOrigin: '50% 100%' }}
        >
          <img
            src="/neo.webp"
            alt="John Neo Bagon"
            draggable="false"
            style={{ opacity: dim ? E_HOVER_PHOTO_OPACITY : 1 }}
          />
        </motion.div>
      </div>

      <motion.div className="m-hero__name" {...rise(1.1, 16)}>
        <p className="m-name">John Neo P. Bagon</p>
        <p className="m-role">Aspiring Web Developer | IT Student</p>
      </motion.div>

      <motion.div className="m-hero__tickets" {...rise(1.25, 16)}>
        <MobileTicket as="a" href={RESUME_URL} target="_blank" rel="noopener noreferrer" width={210} height={54} fontSize={24}>
          OPEN RESUME
        </MobileTicket>
        <MobileTicket type="button" width={230} height={54} fontSize={24} onClick={openContact}>
          SEND A MESSAGE!
        </MobileTicket>
      </motion.div>

      <p className="m-hero__hint" aria-hidden="true">
        scroll down <span>↓</span>
      </p>
    </section>
  )
}
