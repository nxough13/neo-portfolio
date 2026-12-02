// Owner: Claude, see PLAN.md section 11.6
// The shared pop-up frame: dark overlay + a centred box with a pop-in animation.
//   - closes with the X button, a click outside the box, or the Escape key
//   - moves focus into the box, keeps Tab inside it, and gives focus back to what opened it
//   - locks page scrolling while open (StageContext does the locking when we call setModalOpen)
// Used by the Projects pop-up now, and reusable for the contact modal (Phase 8).
// Put it inside <AnimatePresence> so the exit animation plays.

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import { u } from '../../lib/units'

const FOCUSABLE = 'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'

export default function ModalShell({ label, width, height, onClose, children }) {
  const { setModalOpen } = useStage()
  const reduceMotion = useReducedMotion()
  const boxRef = useRef(null)
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  // Tell the stage a modal is open (it locks the page scroll)
  useEffect(() => {
    setModalOpen(true)
    return () => setModalOpen(false)
  }, [setModalOpen])

  // Focus handling + Escape + Tab trap
  useEffect(() => {
    const opener = document.activeElement
    const box = boxRef.current
    const items = () => [...box.querySelectorAll(FOCUSABLE)]
    ;(items()[0] ?? box).focus()

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
        return
      }
      if (e.key !== 'Tab') return
      const list = items()
      if (list.length === 0) {
        e.preventDefault()
        return
      }
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener && typeof opener.focus === 'function') opener.focus()
    }
  }, [])

  return createPortal(
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeRef.current()
      }}
    >
      <motion.div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="modal-box"
        style={{ width: u(width), height: u(height) }}
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.92, transition: { duration: 0.15 } }}
        transition={reduceMotion ? { duration: 0.15 } : { type: 'spring', stiffness: 300, damping: 20 }}
      >
        <button type="button" className="modal-close" aria-label="Close" onClick={() => closeRef.current()}>
          <svg viewBox="0 0 24 24" aria-hidden="true" width="100%" height="100%">
            <path d="M5 5L19 19M19 5L5 19" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </button>
        {children}
      </motion.div>
    </motion.div>,
    document.body,
  )
}
