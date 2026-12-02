// Owner: Claude, see PLAN.md section 7
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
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

// Small notice shown only on mobile/tablet, after the intro finishes.
// Disappears after 5 seconds or when tapped.
function MobileNotice() {
  const { introDone } = useStage()
  const [dismissed, setDismissed] = useState(false)
  const visible = introDone && !dismissed

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mobile-notice"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.4 }}
          onAnimationComplete={(def) => {
            // start the 5s auto-dismiss timer once the enter animation finishes
            if (def === 'animate') setTimeout(() => setDismissed(true), 5000)
          }}
          onClick={() => setDismissed(true)}
          className="mobile-notice"
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9999,
            background: 'rgba(10,5,5,0.92)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'rgba(255,255,255,0.85)',
            fontSize: '0.85rem',
            letterSpacing: '0.04em',
            padding: '0.75rem 1.4rem',
            borderRadius: '12px',
            textAlign: 'center',
            lineHeight: 1.5,
            maxWidth: '80vw',
            cursor: 'pointer',
          }}
        >
          📱 Mobile view is not yet optimized{'\n'}Best viewed on desktop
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
