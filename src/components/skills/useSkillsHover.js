import { SKILLS_HOVER as H } from '../../lib/timing'
import { UPRIGHT_ROTATION } from './useSkillsIntro'

// Hover animation values shared by a ticket and its label, so the two always move together.
//
// Cursor ENTERS a ticket:  1. it tilts up to standing straight  2. it enlarges (shadow grows)
//                          3. the other tickets fade.
// Cursor LEAVES:           1. it shrinks  2. the other tickets fade back in  3. it tilts back.
// (All timings are in SKILLS_HOVER in lib/timing.js.)
//
// `rotate` here is an EXTRA rotation on top of the ticket's own tilt: 0 = tilted as usual,
// (90 - tilt) = standing straight up.
export default function useSkillsHover(center, index, hoveredIndex, reduceMotion) {
  const hovered = hoveredIndex === index
  const dimmed = hoveredIndex !== null && !hovered

  if (reduceMotion) {
    // No tilting or big movement: just a small enlarge, a shadow and the fade.
    return {
      hovered,
      dimmed,
      animate: { rotate: 0, scale: hovered ? 1.05 : 1, opacity: dimmed ? H.dimTo : 1 },
      transition: { duration: 0.15 },
      shadow: {
        animate: { filter: hovered ? H.shadowOn : H.shadowOff },
        transition: { duration: 0.15 },
      },
    }
  }

  const upright = UPRIGHT_ROTATION - center.rotation
  const enlargeStart = H.tiltIn.duration // the enlarge waits for the tilt to finish
  const dimStart = enlargeStart + H.enlarge.duration // the fade waits for the enlarge to finish

  const animate = {
    rotate: hovered ? upright : 0,
    scale: hovered ? H.scale : 1,
    opacity: dimmed ? H.dimTo : 1,
  }

  const transition = hovered
    ? {
      rotate: H.tiltIn,
      scale: { ...H.enlarge, delay: enlargeStart },
      opacity: { duration: 0.15 },
    }
    : {
      rotate: H.tiltBack,
      scale: H.shrink,
      opacity: dimmed ? { ...H.dimIn, delay: dimStart } : H.undim,
    }

  const shadow = {
    animate: { filter: hovered ? H.shadowOn : H.shadowOff },
    transition: hovered ? { ...H.enlarge, delay: enlargeStart } : H.shrink,
  }

  return { hovered, dimmed, animate, transition, shadow }
}
