// Owner: Claude, see PLAN.md section 7.2
// Shared state for the whole stage: which section is active, whether the intro is done, whether the modal is open.

/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import useActiveSection from '../hooks/useActiveSection'
import useIntro from '../hooks/useIntro'
import { SECTION_IDS } from '../lib/scroll'

const StageContext = createContext(null)

export function StageProvider({ children }) {
  const { activeSection, goToSection } = useActiveSection()

  // Did the visitor just leave the Hero? (true until the next section change). The stage uses it to run its
  // movements in order, one group at a time, only when coming from the Hero. See ARRIVE in lib/timing.js.
  const [sections, setSections] = useState({ current: activeSection, previous: activeSection })
  if (sections.current !== activeSection) {
    setSections({ current: activeSection, previous: sections.current })
  }
  const cameFromHero = activeSection !== SECTION_IDS[0] && sections.previous === SECTION_IDS[0]

  // False until the 2-second intro finishes (scrolling is locked meanwhile). See hooks/useIntro.js.
  const [introDone, setIntroDone] = useState(false)
  useIntro(setIntroDone)
  const [modalOpen, setModalOpen] = useState(false)
  // Is the contact pop-up open? Every SEND A MESSAGE! ticket calls openContact(). App.jsx draws the pop-up.
  const [contactOpen, setContactOpen] = useState(false)
  // A skill the visitor clicked on the About page's hover lists. The Skills section picks it up once it is on screen,
  // opens the right ticket and clears it again. { name, nonce } so clicking the same skill twice still counts.
  const [skillRequest, setSkillRequest] = useState(null)

  // Lock page scrolling during the intro and while the contact modal is open
  const scrollLocked = !introDone || modalOpen
  useEffect(() => {
    document.documentElement.style.overflow = scrollLocked ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [scrollLocked])

  const value = useMemo(() => {
    const index = SECTION_IDS.indexOf(activeSection)
    return {
      activeSection,
      isHero: activeSection === SECTION_IDS[0],
      isLast: activeSection === SECTION_IDS[SECTION_IDS.length - 1],
      cameFromHero,
      goToSection,
      goToNext: () => goToSection(SECTION_IDS[Math.min(index + 1, SECTION_IDS.length - 1)]),
      goToPrevious: () => goToSection(SECTION_IDS[Math.max(index - 1, 0)]),
      goToTop: () => goToSection(SECTION_IDS[0]),
      introDone,
      setIntroDone,
      modalOpen,
      setModalOpen,
      contactOpen,
      openContact: () => setContactOpen(true),
      closeContact: () => setContactOpen(false),
      skillRequest,
      requestSkill: (name) => {
        setSkillRequest({ name, nonce: Date.now() })
        goToSection('skills', { instant: true }) // no smooth scroll: the pop-up opens right on arrival
      },
      clearSkillRequest: () => setSkillRequest(null),
    }
  }, [activeSection, cameFromHero, goToSection, introDone, modalOpen, contactOpen, skillRequest])

  return <StageContext.Provider value={value}>{children}</StageContext.Provider>
}

export function useStage() {
  const ctx = useContext(StageContext)
  if (!ctx) throw new Error('useStage must be used inside <StageProvider>')
  return ctx
}
