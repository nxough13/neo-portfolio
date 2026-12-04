// Owner: Claude
// Shared behaviour for every mobile overlay (menu, sheets, viewers): locks page scrolling, closes on Esc
// (only the top-most overlay reacts), moves focus in, keeps Tab inside the overlay (so a tablet with a keyboard
// never lands on the page behind it), and gives focus back when it closes.
// Pass the overlay's element as `containerRef` to turn the Tab trap on.

import { useEffect, useRef } from 'react'
import { trapTab } from '../lib/focusTrap'

let lockCount = 0
const stack = []

function lockScroll() {
  lockCount += 1
  document.documentElement.style.overflow = 'hidden'
  document.body.style.overflow = 'hidden'
}

function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
  }
}

export function useOverlay(onClose, focusRef, containerRef) {
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  useEffect(() => {
    const token = {}
    stack.push(token)
    lockScroll()
    const opener = document.activeElement
    focusRef?.current?.focus({ preventScroll: true })

    const onKey = (e) => {
      if (stack[stack.length - 1] !== token) return
      if (e.key === 'Escape') closeRef.current()
      else if (e.key === 'Tab') trapTab(e, containerRef?.current)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      stack.splice(stack.indexOf(token), 1)
      unlockScroll()
      if (opener && typeof opener.focus === 'function') opener.focus({ preventScroll: true })
    }
  }, [focusRef, containerRef])
}
