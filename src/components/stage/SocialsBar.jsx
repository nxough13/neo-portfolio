// Owner: Claude, see PLAN.md section 10.1
// The socials row: facebook instagram github linkedin.
// Bottom-left on EVERY section, the Hero included (the Hero's name block now takes the bottom-centre spot).
// No box behind it: a soft black shadow/glow keeps the text readable over your photo.

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { SOCIALS } from '../../data/socials'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import { EASE, STAGE } from '../../lib/timing'
import { u, fs } from '../../lib/units'

const GLOW = '0 0 6px #000, 0 0 14px #000, 0 0 28px #000'

export default function SocialsBar() {
  const { activeSection } = useStage()
  const intro = useIntroMotion()
  const reduceMotion = useReducedMotion()
  // The letter sweep plays on EVERY section change, the Hero included (coming back from About / Certificates).
  // It stays off until the first change so it does not fight the load-in intro on the Hero.
  const firstSection = useRef(activeSection)
  const [hasChanged, setHasChanged] = useState(false)
  useEffect(() => {
    if (activeSection !== firstSection.current) setHasChanged(true)
  }, [activeSection])

  return (
    <motion.div
      {...intro.fade('socials')}
      style={{
        position: 'absolute',
        left: u(32),
        top: u(974),
        pointerEvents: 'auto',
      }}
    >
      {/* soft dark cloud behind the text */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: `${u(-24)} ${u(-80)}`,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8), rgba(0,0,0,0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <ul
        style={{
          position: 'relative',
          display: 'flex',
          gap: u(25),
          margin: 0,
          padding: 0,
          listStyle: 'none',
          fontFamily: 'var(--font-label)',
          fontSize: fs(20.5),
          letterSpacing: u(2.6),
          lineHeight: 1.4,
          color: '#fff',
          textShadow: GLOW,
          whiteSpace: 'nowrap',
        }}
      >
        {SOCIALS.map((item) => (
          <li key={item.id}>
            <a
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className="social-link"
              style={{ color: 'inherit' }}
              aria-label={item.label}
            >
              {!hasChanged || reduceMotion
                ? item.label
                : item.label.split('').map((letter, letterIndex) => {
                    const direction = (letterIndex + item.id.length) % 3
                    const fromY = direction === 0 ? -18 : direction === 1 ? 20 : -8
                    const fromRotate = direction === 0 ? -8 : direction === 1 ? 9 : -3
                    const itemIndex = SOCIALS.findIndex((social) => social.id === item.id)

                    return (
                      <motion.span
                        key={`${activeSection}-${item.id}-${letterIndex}`}
                        aria-hidden="true"
                        initial={{ opacity: 1, y: 0, rotate: 0 }}
                        animate={{
                          y: [0, fromY, 0],
                          rotate: [0, fromRotate, 0],
                        }}
                        transition={{
                          delay: itemIndex * 0.06 + letterIndex * 0.018,
                          duration: STAGE.socialsSweep,
                          ease: EASE,
                        }}
                        style={{ display: 'inline-block', whiteSpace: 'pre' }}
                      >
                        {letter}
                      </motion.span>
                    )
                  })}
            </a>
          </li>
        ))}
      </ul>
    </motion.div>
  )
}