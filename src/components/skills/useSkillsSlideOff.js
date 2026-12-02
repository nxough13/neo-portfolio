import { SKILLS_MODAL as M } from '../../lib/timing'

// The extra movement a ticket (and its label) makes when it is the one that was clicked: it slides off the
// page to the exit side, stays away while the pop-up is open, then slides back into its slot.
// It takes the ticket's normal intro animation and only changes `x` (or the opacity, for reduced motion),
// so the ticket and its label always move together and the intro/hover keep working as before.
export default function useSkillsSlideOff(intro, { isOpen, away, exitX }, reduceMotion) {
  if (!isOpen) return { animate: intro.animate, transition: intro.transition }

  if (reduceMotion) {
    return {
      animate: { ...intro.animate, opacity: away ? 0 : 1 },
      transition: { opacity: { duration: M.reducedDuration } },
    }
  }

  return {
    animate: { ...intro.animate, x: away ? exitX : 0 },
    transition: {
      ...intro.transition,
      x: away ? { duration: M.exit.duration, ease: M.exit.ease } : M.returnSpring,
    },
  }
}
