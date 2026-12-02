// Owner: Claude, see PLAN.md section 7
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

// The contact pop-up lives here (not inside a section) so it can open from any SEND A MESSAGE! ticket
function ContactHost() {
  const { contactOpen, closeContact } = useStage()
  return <AnimatePresence>{contactOpen && <ContactModal key="contact" onClose={closeContact} />}</AnimatePresence>
}

export default function App() {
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
