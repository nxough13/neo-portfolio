// Owner: Claude, see PLAN.md section 7
import { AnimatePresence, motion } from 'motion/react'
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

// Small notice shown only on mobile/tablet, after the intro finishes
function MobileNotice() {
  const { introDone } = useStage()
  return (
    <AnimatePresence>
      {introDone && (
        <motion.div
          key="mobile-notice"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            background: 'rgba(10,5,5,0.85)',
            border: '1px solid rgba(255,255,255,0.18)',
            color: 'rgba(255,255,255,0.7)',
            fontSize: '0.72rem',
            letterSpacing: '0.04em',
            padding: '0.45rem 1rem',
            borderRadius: '999px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
          className="mobile-notice"
        >
          Mobile view is not yet optimized — best viewed on desktop
        </motion.div>
      )}
    </AnimatePresence>
  )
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
      <MobileNotice />
    </StageProvider>
  )
}
