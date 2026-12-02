// Owner: Claude, see PLAN.md sections 10.1 and 12.2
// Name and role at the bottom-centre of the Hero (the socials row sits bottom-left on every section).
// Plain text, not clickable. Bold with the light chalk edge (filter chalk-sm), over the photo with a soft black glow.
// Hover: a soft red glow follows the mouse INSIDE the text only (the letters near the cursor fade to red, the rest
// stay white). The effect itself is the .name-hover rule in index.css; here we only pass the cursor position.
// Intro: fades in right after the curtains. After that: fades out when you leave the Hero, back in when you return.

import { motion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import { STAGE } from '../../lib/timing'
import { u, fs } from '../../lib/units'

export default function NameBlock() {
  const { isHero, introDone } = useStage()
  const intro = useIntroMotion()

  // Mouse only: remember where the pointer is inside the text so the red can follow it
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - box.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - box.top}px`)
  }

  return (
    <motion.div
      {...intro.fadeToggle('nameBlock', isHero, introDone, STAGE.fade)}
      style={{
        position: 'absolute',
        left: u(958),
        top: u(949),
        translate: '-50% 0',
        pointerEvents: 'none',
      }}
    >
      {/* soft dark cloud behind the text */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: `${u(-20)} ${u(-70)}`,
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.8), rgba(0,0,0,0) 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        className="name-hover"
        onPointerMove={onMove}
        style={{
          position: 'relative',
          fontFamily: 'var(--font-name)',
          fontWeight: 700,
          fontSize: fs(24),
          lineHeight: 'normal',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          pointerEvents: 'auto',
        }}
      >
        John Neo P. Bagon
        <br />
        Aspiring Web Developer - IT Student
      </div>
    </motion.div>
  )
}
