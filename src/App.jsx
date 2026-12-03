// Owner: Claude, see PLAN.md section 7
// Desktop and laptops get the 1920x1024 theatre stage (DesktopApp below).
// Phones and small tablets get their own layout in src/mobile/ (loaded only when needed). See hooks/useIsMobile.js.
import { lazy, Suspense } from 'react'
import { AnimatePresence } from 'motion/react'
import { StageProvider, useStage } from './context/StageContext'
import ChalkFilter from './components/ui/ChalkFilter'
import StageLayer from './components/stage/StageLayer'
import ContactModal from './components/modal/ContactModal'
import Hero from './components/sections/Hero'
import About from './components/sections/About'
import Skills from './components/sections/Skills'
import Projects from './components/sections/Projects'
import Certificates from './components/sections/Certificates'
import useIsMobile from './hooks/useIsMobile'

const MobileApp = lazy(() => import('./mobile/MobileApp'))

// The contact pop-up lives here (not inside a section) so it can open from any SEND A MESSAGE! ticket
function ContactHost() {
  const { contactOpen, closeContact } = useStage()
  return <AnimatePresence>{contactOpen && <ContactModal key="contact" onClose={closeContact} />}</AnimatePresence>
}

function DesktopApp() {
  return (
    <StageProvider>
      <ChalkFilter />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Certificates />
      </main>
      {/* fixed stage: curtains, marquee, name, nav, socials, scroll badge */}
      <StageLayer />
      <ContactHost />
    </StageProvider>
  )
}

export default function App() {
  const isMobile = useIsMobile()
  return isMobile ? (
    <Suspense fallback={null}>
      <MobileApp />
    </Suspense>
  ) : (
    <DesktopApp />
  )
}
