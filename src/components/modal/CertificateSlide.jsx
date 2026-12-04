import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { EASE } from '../../lib/timing'

export default function CertificateSlide({ index, direction, children }) {
  const reduceMotion = useReducedMotion()
  const distance = reduceMotion ? 0 : 36
  const variants = {
    enter: (direction) => ({ opacity: 0, x: direction * distance }),
    visible: { opacity: 1, x: 0, transition: { duration: reduceMotion ? 0.12 : 0.38, ease: EASE } },
    exit: (direction) => ({
      opacity: 0, x: -direction * distance,
      transition: { duration: reduceMotion ? 0.1 : 0.2, ease: EASE },
    }),
  }

  return (
    <AnimatePresence initial={false} mode="wait" custom={direction}>
      <motion.div key={index} custom={direction} variants={variants}
        initial="enter" animate="visible" exit="exit"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'inherit', maxWidth: '100%' }}>
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
