// Owner: Claude, see PLAN.md section 11.1
// The main page. Layers inside this section (back to front):
//   NEO letters (z1)  ->  photo (z2)  ->  tickets (z4)
// The NEO letters sit BEHIND the photo. Hovering near the letter E (or tapping it) fades the photo to 10%
// so the full "N E O" shows. Only the E does this.
// Intro (PLAN.md 12.1): letters appear one by one, then the tickets, and the photo pops in with a small bounce.

import { useState } from 'react'
import { motion } from 'motion/react'
import Section from '../ui/Section'
import ChalkText from '../ui/ChalkText'
import TicketButton from '../ui/TicketButton'
import useIntroMotion from '../../hooks/useIntroMotion'
import { useStage } from '../../context/StageContext'
import { u, fs } from '../../lib/units'
import { E_HOVER_PHOTO_OPACITY, HOVER } from '../../lib/timing'

export default function Hero() {
  const [photoDimmed, setPhotoDimmed] = useState(false)
  const intro = useIntroMotion()
  const { openContact } = useStage()

  // Mouse: dim while the pointer is near the E. Touch/pen: tap toggles.
  const onEnterE = (e) => {
    if (e.pointerType === 'mouse') setPhotoDimmed(true)
  }
  const onLeaveE = (e) => {
    if (e.pointerType === 'mouse') setPhotoDimmed(false)
  }
  const onClickE = (e) => {
    if (e.nativeEvent.pointerType !== 'mouse') setPhotoDimmed((dimmed) => !dimmed)
  }

  const letter = { display: 'inline-block' }

  return (
    <Section id="hero" label="Home">
      {/* Big N E O. Same settings as Figma: 550px Instrument Serif, normal line height, spaces between letters. */}
      <ChalkText
        as="h1"
        size="lg"
        aria-label="Neo"
        style={{
          position: 'absolute',
          left: u(952),
          top: u(-2),
          width: u(1628),
          transform: 'translateX(-50%)',
          margin: 0,
          textAlign: 'center',
          whiteSpace: 'pre',
          fontFamily: 'var(--font-display)',
          fontWeight: 400,
          fontSize: fs(550),
          lineHeight: 'normal',
          color: '#fff',
          cursor: 'default',
          zIndex: 1,
        }}
      >
        <motion.span aria-hidden="true" {...intro.rise('neoLetters', '6%', 0)} style={letter}>
          N
        </motion.span>{' '}
        <motion.span
          aria-hidden="true"
          {...intro.rise('neoLetters', '6%', 1)}
          style={{ ...letter, position: 'relative' }}
        >
          E
          {/* Invisible hover area that hugs the letter E, only a little bigger than the letter itself.
              Measured from Figma: the letter starts 0.24em below the top of its box and is about 0.79em tall. */}
          <span
            aria-hidden="true"
            onPointerEnter={onEnterE}
            onPointerLeave={onLeaveE}
            onClick={onClickE}
            style={{
              position: 'absolute',
              left: '-0.02em',
              right: '-0.02em',
              top: '0.24em',
              height: '0.79em',
            }}
          />
        </motion.span>{' '}
        <motion.span aria-hidden="true" {...intro.rise('neoLetters', '6%', 2)} style={letter}>
          O
        </motion.span>
      </ChalkText>

      {/* Photo. The outer box does the pop-in; the image inside does the E-hover fade.
          pointer-events none so the mouse reaches the E behind it. Bottom edge fades into black. */}
      <motion.div
        {...intro.pop('photo')}
        style={{
          position: 'absolute',
          left: u(960.5),
          bottom: 0,
          width: u(797),
          height: u(797),
          x: '-50%',
          transformOrigin: '50% 100%',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <img
          src="/neo.webp"
          alt="John Neo Bagon"
          draggable="false"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            userSelect: 'none',
            opacity: photoDimmed ? E_HOVER_PHOTO_OPACITY : 1,
            transition: `opacity ${HOVER.eHoverFade}s ease`,
            WebkitMaskImage: 'linear-gradient(#000 90%, transparent)',
            maskImage: 'linear-gradient(#000 90%, transparent)',
          }}
        />
      </motion.div>

      {/* Tickets, both tilted the same. OPEN RESUME is at its Figma position and SEND A MESSAGE! sits right under it. */}
      <TicketButton
        as="a"
        {...intro.rise('resumeTicket', 12)}
        href="/resume.pdf" // PLACEHOLDER: put your finished resume at public/resume.pdf
        target="_blank"
        rel="noopener noreferrer"
        fontSize={28}
        style={{ left: u(1420), top: u(626), zIndex: 4 }}
      >
        OPEN RESUME
      </TicketButton>

      <TicketButton
        {...intro.rise('sendTicket', 12)}
        type="button"
        width={300}
        fontSize={28}
        style={{ left: u(1390), top: u(738), zIndex: 4 }}
        onClick={openContact}
      >
        SEND A MESSAGE!
      </TicketButton>
    </Section>
  )
}
