// Owner: Claude, see PLAN.md section 11.2
// One hover label on the About page ("HOBBIES <<<"). Hover (mouse), tap (touch) or Enter (keyboard) opens its list;
// the list slides out to the LEFT of the label, over the bio text. Only one list is open at a time
// (the parent keeps track of which one). Escape, a tap/click elsewhere, or moving away closes it.
//
// Mouse: hovering opens the list, CLICKING the label pins it open (it stays when the pointer leaves, and a second click
// closes it). Touch and keyboard: tap / Enter toggles it.
//
// The list box is a child of this item, so the mouse can travel from the label into the box
// without the list closing.
//
// Link mode: give it an `href` and the label becomes a plain link (no list) that opens in a new tab, with a >>> arrow
// instead of <<< (used for VIEW RESUME).

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { u, fs } from '../../lib/units'
import { EASE, HOVER } from '../../lib/timing'

export default function HoverListItem({
  id,
  label,
  top,
  underline = true,
  maxWidth = 560, // design px; the TOOLS list is wider because it has labelled rows
  isOpen,
  isPinned = false,
  onOpen,
  onClose,
  onToggle,
  onPin,
  href,
  children,
}) {
  const reduceMotion = useReducedMotion()
  const panelId = `about-list-${id}`
  const isLink = Boolean(href)

  const labelStyle = {
    display: 'block',
    padding: 0,
    border: 0,
    background: 'none',
    color: '#fff',
    font: 'inherit',
    fontFamily: 'var(--font-label)',
    fontSize: fs(24),
    letterSpacing: u(3.84),
    lineHeight: 1.4,
    textAlign: 'left',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  }

  const labelContent = (
    <>
      <span
        style={{
          textDecoration: underline ? 'underline' : 'none',
          textUnderlineOffset: '0.18em',
        }}
      >
        {label}
      </span>{' '}
      <span className="about-arrow" aria-hidden="true" style={{ color: 'var(--color-accent-red)' }}>
        {isLink ? '>>>' : '<<<'}
      </span>
    </>
  )

  return (
    <div
      className="about-item"
      data-about-item=""
      data-open={isOpen ? 'true' : 'false'}
      data-link={isLink ? 'true' : 'false'}
      onPointerEnter={(e) => {
        if (!isLink && e.pointerType === 'mouse') onOpen()
      }}
      onPointerLeave={(e) => {
        // a pinned list stays open until it is clicked again, or the visitor clicks elsewhere
        if (!isLink && e.pointerType === 'mouse' && !isPinned) onClose()
      }}
      onBlur={(e) => {
        // keyboard: close when focus leaves this label and its list
        if (!isLink && !e.currentTarget.contains(e.relatedTarget)) onClose()
      }}
      style={{
        position: 'absolute',
        left: u(1381),
        top: u(top),
        zIndex: 5,
        pointerEvents: 'auto',
      }}
    >
      {isLink ? (
        <a href={href} target="_blank" rel="noopener noreferrer" style={labelStyle}>
          {labelContent}
        </a>
      ) : (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={(e) => {
            // Mouse: the click pins the list open (or closes it if it was already pinned). Touch and keyboard: toggle.
            if (e.nativeEvent.pointerType === 'mouse') onPin()
            else onToggle()
          }}
          style={labelStyle}
        >
          {labelContent}
        </button>
      )}

      <AnimatePresence>
        {!isLink && isOpen && (
          <div
            style={{
              position: 'absolute',
              right: '100%',
              top: 0,
              height: u(33.6),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: u(66), // invisible bridge so the pointer can reach the list; also clears the red line
            }}
          >
            <motion.div
              id={panelId}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
              transition={{ duration: HOVER.fast + 0.05, ease: EASE }}
              style={{
                flex: 'none',
                boxSizing: 'border-box',
                width: 'max-content',
                maxWidth: u(maxWidth),
                padding: `${u(18)} ${u(26)}`,
                background: '#000',
                border: '1px solid #fff',
                borderRadius: u(20),
                color: '#fff',
                fontFamily: 'var(--font-label)',
                fontSize: fs(20),
                letterSpacing: u(3.2),
                lineHeight: 1.4,
              }}
            >
              {children}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
