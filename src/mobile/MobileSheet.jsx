// Owner: Claude
// The full-screen sheet every mobile pop-up uses (skills, projects, certificates, contact, picture viewer).
// Slides up from the bottom. Closes with the X, a tap on the thin strip above it, or Esc.
// Put it inside <AnimatePresence> so the slide-down plays. variant="viewer" = plain black full screen (pictures).

import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import { useOverlay } from './overlay'

export default function MobileSheet({ label, onClose, bodyRef, variant = 'sheet', children }) {
  const reduce = useReducedMotion()
  const closeRef = useRef(null)
  const dialogRef = useRef(null)
  useOverlay(onClose, closeRef, dialogRef)
  const hidden = reduce ? 0 : '100%'

  return createPortal(
    <motion.div
      className={`m-sheet-overlay m-sheet-overlay--${variant}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`m-sheet m-sheet--${variant}`}
        initial={{ y: hidden }}
        animate={{ y: 0 }}
        exit={{ y: hidden }}
        transition={reduce ? { duration: 0.15 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <button ref={closeRef} type="button" className="m-sheet__close" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
            <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </button>
        <div ref={bodyRef} className="m-sheet__body">
          {children}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
