// Owner: Claude, see PLAN.md section 6
// Section order and scrolling helpers. The page is ONE scrollable page made of these sections.

export const SECTION_IDS = ['hero', 'about', 'skills', 'projects', 'certificates']

// Should we skip smooth scrolling? (visitor turned on "reduce motion" in their system)
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function scrollToSection(id, instant = false) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: instant ? 'instant' : prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
}

// Which section is closest to the top of the screen right now?
export function nearestSectionId() {
  let bestId = SECTION_IDS[0]
  let bestDistance = Infinity
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (!el) continue
    const distance = Math.abs(el.getBoundingClientRect().top)
    if (distance < bestDistance) {
      bestDistance = distance
      bestId = id
    }
  }
  return bestId
}
