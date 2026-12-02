// Owner: Claude, see PLAN.md section 6
// Tracks which section is on screen, and handles jumps (nav click, scroll badge, "go to the top").

import { useCallback, useEffect, useRef, useState } from 'react'
import { SECTION_IDS, nearestSectionId, scrollToSection } from '../lib/scroll'
import { SCROLL_SETTLE_MS } from '../lib/timing'

export default function useActiveSection() {
  const [activeSection, setActiveSection] = useState(SECTION_IDS[0])

  // true while a programmatic smooth scroll is running (so we ignore the sections flying past)
  const jumpingRef = useRef(false)
  // function that cancels the jump currently in progress
  const cancelJumpRef = useRef(null)

  // A reload always restarts at the top (the Hero)
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  // Watch the sections: the one that is at least 60% visible is the active one
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (jumpingRef.current) return
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        }
      },
      { threshold: 0.6 },
    )
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  // Jump to a section. The new section becomes active IMMEDIATELY, so the nav reacts right away
  // and does not flicker through the sections in between. { instant: true } jumps with no smooth scroll.
  const goToSection = useCallback((id, { instant = false } = {}) => {
    if (!SECTION_IDS.includes(id)) return

    if (cancelJumpRef.current) cancelJumpRef.current()
    jumpingRef.current = true
    setActiveSection(id)
    scrollToSection(id, instant)

    let timer = null

    function cleanup() {
      window.removeEventListener('scrollend', onEnd)
      clearTimeout(timer)
      cancelJumpRef.current = null
    }

    function onEnd() {
      cleanup()
      jumpingRef.current = false
      // Re-check which section we really ended on (the visitor may have scrolled by hand meanwhile)
      setActiveSection(nearestSectionId())
    }

    window.addEventListener('scrollend', onEnd)
    timer = setTimeout(onEnd, SCROLL_SETTLE_MS) // fallback for browsers without "scrollend"
    cancelJumpRef.current = cleanup
  }, [])

  return { activeSection, goToSection }
}
