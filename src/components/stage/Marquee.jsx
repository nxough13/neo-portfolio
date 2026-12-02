// Owner: Claude, see PLAN.md sections 10.1 and 12.2
// The red "JOHN NEO BAGON" strip at the top. Only the name, endless loop, not clickable.
// The text is repeated in two identical groups; the track slides left by exactly one group, then jumps back (seamless).
// Intro: slides down from above together with the curtains.
// After that: slides up and out when you leave the Hero, and back down when you return.

import { motion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import { MARQUEE_SECONDS, STAGE } from '../../lib/timing'

// One repeat = serif name, dash, script name, dash. Two fonts alternate: serif, script, serif, script...
// (an even number of names per group keeps the loop seamless)
const PAIRS = 3
const GROUP = Array.from({ length: PAIRS }, (_, i) => (
  <span key={i}>
    <span className="mq-serif">JOHN NEO BAGON</span>
    {'  -  '}
    <span className="mq-script">John Neo Bagon</span>
    {'  -  '}
  </span>
))

export default function Marquee() {
  const { isHero, introDone } = useStage()
  const intro = useIntroMotion()
  return (
    <motion.div
      {...intro.enterExit('marquee', 'y', '-110%', isHero, introDone, STAGE.marqueeSlide)}
      className="marquee"
      aria-hidden="true"
    >
      <div className="marquee-track" style={{ animationDuration: `${MARQUEE_SECONDS}s` }}>
        <span>{GROUP}</span>
        <span>{GROUP}</span>
      </div>
    </motion.div>
  )
}
