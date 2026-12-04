// Owner: Claude
// Keeps keyboard focus inside an open pop-up. Call trapTab(event, container) from a keydown handler:
//   - Tab on the last control wraps to the first, Shift+Tab on the first wraps to the last
//   - if focus somehow ended up outside the pop-up (for example after a click on the backdrop), Tab pulls it back in
// Controls that are hidden or disabled are skipped. Used by the phone / tablet sheets, the phone menu and the certificate viewer.
// (The desktop pop-ups in ModalShell.jsx and SkillModal.jsx already have their own copy of this.)

export const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'

// visible = takes up space on screen (works for position: fixed controls too, unlike offsetParent)
const isVisible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'

export function focusableIn(container) {
  if (!container) return []
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(isVisible)
}

export function trapTab(event, container) {
  if (event.key !== 'Tab' || !container) return
  const items = focusableIn(container)
  if (items.length === 0) {
    event.preventDefault()
    container.focus?.({ preventScroll: true })
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement
  if (!container.contains(active)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus({ preventScroll: true })
  } else if (event.shiftKey && active === first) {
    event.preventDefault()
    last.focus({ preventScroll: true })
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus({ preventScroll: true })
  }
}
