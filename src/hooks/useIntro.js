// Owner: Claude, see PLAN.md section 12.1
// Runs the "intro" clock: scrolling stays locked until the 2-second intro is over, then introDone becomes true.
// If the visitor has "reduce motion" turned on, the intro is skipped (done right away).

import { useEffect } from 'react'
import { useReducedMotion } from 'motion/react'
import { INTRO } from '../lib/timing'

export default function useIntro(setIntroDone) {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const ms = reduceMotion ? 0 : INTRO.total * 1000 + 150
    const timer = setTimeout(() => setIntroDone(true), ms)
    return () => clearTimeout(timer)
  }, [reduceMotion, setIntroDone])
}
