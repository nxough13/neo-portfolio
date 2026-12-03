// Owner: Claude
// One mobile section: chalk title, a short red bar, then the content. The content fades up once when it scrolls into view.

import { motion, useReducedMotion } from 'motion/react'
import ChalkText from '../components/ui/ChalkText'
import { EASE } from '../lib/timing'

export default function MobileSection({ id, title, label, children, className = '' }) {
  const reduce = useReducedMotion()
  return (
    <section id={id} aria-label={label ?? title} className={`m-section ${className}`}>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <ChalkText as="h2" className="m-title">
          {title}
        </ChalkText>
        <div className="m-title-bar" aria-hidden="true" />
        {children}
      </motion.div>
    </section>
  )
}
