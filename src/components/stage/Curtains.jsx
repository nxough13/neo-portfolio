// Owner: Claude, see PLAN.md sections 10.1 and 12.2
// Both curtains, pinned to the screen edges.
// Intro: both slide in at the same time (left from the left, right from the right).
// After that: the LEFT curtain stays on every section. The RIGHT curtain is only on the Hero:
// it slides out to the right when you leave the Hero and slides back in when you return.

import { motion, useReducedMotion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import { EASE, STAGE } from '../../lib/timing'

export default function Curtains() {
  const { isHero, introDone, activeSection } = useStage()
  const intro = useIntroMotion()
  const reduceMotion = useReducedMotion()
  const leftIntro = intro.slide('curtains', 'x', '-100%')
  return (
    <>
      <motion.img
        key={introDone ? activeSection : 'curtain-intro'}
        {...leftIntro}
        initial={introDone ? false : leftIntro.initial}
        animate={
          reduceMotion || !introDone
            ? leftIntro.animate
            : { x: 0, scale: [1, 1.028, 1.01, 1], rotate: [0, -0.35, 0.2, 0] }
        }
        transition={
          reduceMotion || !introDone
            ? leftIntro.transition
            : {
                x: leftIntro.transition,
                scale: { duration: STAGE.curtainPulse, ease: EASE, times: [0, 0.42, 0.72, 1] },
                rotate: { duration: STAGE.curtainPulse, ease: EASE, times: [0, 0.42, 0.72, 1] },
              }
        }
        className="curtain curtain--left"
        src="/left-curtain.webp"
        alt=""
        draggable="false"
      />
      <motion.img
        {...intro.enterExit('curtains', 'x', '100%', isHero, introDone, STAGE.curtainSlide)}
        className="curtain curtain--right"
        src="/right-curtain.webp"
        alt=""
        draggable="false"
      />
    </>
  )
}
