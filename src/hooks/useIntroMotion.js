// Owner: Claude, see PLAN.md section 12
// Gives each element its intro animation, using the times in lib/timing.js (INTRO).
// Usage:  const intro = useIntroMotion()   then   <motion.div {...intro.fade('nameBlock')} />
//   fade       = just fades in
//   rise       = fades in while moving up a little (used for letters and tickets)
//   slide      = slides in from off-screen (used for the left curtain)
//   pop        = zooms in with a small bounce (used for the photo)
//   enterExit  = slides in during the intro, then slides OUT / back IN whenever `shown` changes
//                (used for the right curtain and the marquee: shown only on the Hero)
//   fadeToggle = fades in during the intro, then fades out / back in whenever `shown` changes
//                (used for the name block)
// If the visitor has "reduce motion" turned on, everything becomes a quick plain fade.

import { useReducedMotion } from 'motion/react'
import { EASE, INTRO } from '../lib/timing'

const CALM = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }

export default function useIntroMotion() {
  const reduceMotion = useReducedMotion()

  const timing = (key, index = 0) => {
    const t = INTRO[key]
    return { delay: t.delay + index * (t.stagger ?? 0), duration: t.duration, ease: EASE }
  }

  return {
    fade: (key) =>
      reduceMotion
        ? CALM
        : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: timing(key) },

    rise: (key, y = 12, index = 0) =>
      reduceMotion
        ? CALM
        : {
            initial: { opacity: 0, y },
            animate: { opacity: 1, y: 0 },
            transition: timing(key, index),
          },

    slide: (key, axis, from) =>
      reduceMotion
        ? CALM
        : { initial: { [axis]: from }, animate: { [axis]: 0 }, transition: timing(key) },

    pop: (key) =>
      reduceMotion
        ? CALM
        : {
            initial: { opacity: 0, scale: 0.3 },
            animate: { opacity: 1, scale: 1 },
            transition: {
              scale: {
                type: 'spring',
                duration: INTRO[key].duration,
                bounce: INTRO[key].bounce ?? 0.3,
                delay: INTRO[key].delay,
              },
              opacity: { duration: 0.3, delay: INTRO[key].delay },
            },
          },

    // shown = true -> in its normal place. shown = false -> slid off-screen (offscreen value, e.g. '100%').
    // laterDuration = how long the slide takes after the intro is over.
    enterExit: (key, axis, offscreen, shown, introDone, laterDuration) =>
      reduceMotion
        ? {
            initial: { opacity: 0 },
            animate: { opacity: shown ? 1 : 0 },
            transition: { duration: 0.2 },
          }
        : {
            initial: { [axis]: offscreen },
            animate: { [axis]: shown ? 0 : offscreen },
            transition: introDone ? { duration: laterDuration, ease: EASE } : timing(key),
          },

    fadeToggle: (key, shown, introDone, laterDuration) =>
      reduceMotion
        ? { initial: { opacity: 0 }, animate: { opacity: shown ? 1 : 0 }, transition: { duration: 0.2 } }
        : {
            initial: { opacity: 0 },
            animate: { opacity: shown ? 1 : 0 },
            transition: introDone ? { duration: laterDuration, ease: EASE } : timing(key),
          },
  }
}
