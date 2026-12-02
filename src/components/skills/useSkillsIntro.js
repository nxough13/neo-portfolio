import { SKILLS_INTRO } from '../../lib/timing'

// A ticket standing straight up (its long edge vertical, stub at the bottom) is rotated 90 degrees.
// Tickets slide in like this, then tilt from here to their own final rotation.
export const UPRIGHT_ROTATION = 90

// Seconds from the start of the intro until everything has stopped moving (the last ticket has
// finished tilting and the film has stopped). Hovering is switched on after this.
// Each ticket starts tilting the moment IT has finished sliding in, so the last one starts at (pairs - 1) * pairStagger
// + duration + tilt.pause.
export const SKILLS_INTRO_TOTAL = (SKILLS_INTRO.pairs - 1) * SKILLS_INTRO.pairStagger
  + SKILLS_INTRO.duration
  + SKILLS_INTRO.tilt.pause
  + SKILLS_INTRO.rail.settle

// Slide-in animation shared by the strips, the tickets and the ticket labels.
//
// Strips: pass nothing extra, they just slide.
// Tickets and labels: pass tiltFrom = UPRIGHT_ROTATION - the ticket's final rotation. They slide in
// standing straight up, and each one tilts to its final angle as soon as it has landed
// (`rotate` goes from tiltFrom back to 0 on top of the ticket's own rotation).
export default function useSkillsIntro(index, active, reduceMotion, tiltFrom = null) {
  const delay = index * SKILLS_INTRO.pairStagger
  const tilts = tiltFrom !== null && !reduceMotion

  // Each ticket tilts as soon as ITS OWN slide has finished (it does not wait for the other tickets).
  const tiltDelay = delay + SKILLS_INTRO.duration + SKILLS_INTRO.tilt.pause

  // The film inside a strip runs from the moment the strip starts sliding until `settle` seconds after
  // the last ticket starts tilting, so every strip's film stops at the same moment.
  const lastTiltStart = (SKILLS_INTRO.pairs - 1) * SKILLS_INTRO.pairStagger + SKILLS_INTRO.duration + SKILLS_INTRO.tilt.pause
  const rail = { delay, duration: lastTiltStart + SKILLS_INTRO.rail.settle - delay }

  const initial = reduceMotion
    ? { opacity: 0 }
    : (tilts ? { x: SKILLS_INTRO.enterFrom, rotate: tiltFrom } : { x: SKILLS_INTRO.enterFrom })
  const animate = active
    ? (reduceMotion
      ? { opacity: 1 }
      : (tilts ? { x: 0, rotate: 0 } : { x: 0 }))
    : initial

  const slide = { duration: SKILLS_INTRO.duration, ease: SKILLS_INTRO.ease, delay }
  const transition = active
    ? (reduceMotion
      ? { opacity: { duration: SKILLS_INTRO.reducedDuration, delay } }
      : (tilts
        ? { x: slide, rotate: { ...SKILLS_INTRO.tilt.spring, delay: tiltDelay } }
        : { x: slide }))
    : { duration: 0 }

  return { initial, animate, transition, delay, rail }
}
