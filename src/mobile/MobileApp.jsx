// Owner: Claude
// The phone version of the site. Same theatre look (black stage, red curtain, red name strip, chalk titles, tickets),
// laid out as one normal vertical scroll. It reads the same data files as the desktop site (src/data/).
// App.jsx shows this instead of DesktopApp on small screens (see hooks/useIsMobile.js).
//   - fixed: left curtain, red name strip, a MENU button (jump to a section)
//   - sections: Hero, About, Skills, Projects, Certificates, then a footer with the contact ticket + socials
//   - pop-ups are full-screen sheets (MobileSheet.jsx)

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import ChalkFilter from '../components/ui/ChalkFilter'
import MobileHero from './MobileHero'
import MobileAbout from './MobileAbout'
import MobileSkills from './MobileSkills'
import MobileProjects from './MobileProjects'
import MobileCertificates from './MobileCertificates'
import MobileContact from './MobileContact'
import MobileSkillSheet from './MobileSkillSheet'
import MobileTicket from './MobileTicket'
import { MobileContext } from './mobileContext'
import { useOverlay } from './overlay'
import { SOCIALS } from '../data/socials'
import { findSkill } from '../data/skills'
import { EASE } from '../lib/timing'
import './mobile.css'

const NAV = [
  { id: 'hero', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'certificates', label: 'CERTIFICATES' },
]

// One repeat = serif name, dash, script name, dash (same two fonts as the desktop strip)
const GROUP = Array.from({ length: 3 }, (_, i) => (
  <span key={i}>
    <span className="mq-serif">JOHN NEO BAGON</span>
    {'  -  '}
    <span className="mq-script">John Neo Bagon</span>
    {'  -  '}
  </span>
))

function Curtain() {
  const reduce = useReducedMotion()
  return (
    <motion.img
      className="m-curtain"
      src="/left-curtain.webp"
      alt=""
      draggable="false"
      initial={reduce ? { opacity: 0 } : { x: '-100%' }}
      animate={reduce ? { opacity: 1 } : { x: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.9, ease: EASE }}
    />
  )
}

function Marquee() {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="m-marquee"
      aria-hidden="true"
      initial={reduce ? { opacity: 0 } : { y: '-110%' }}
      animate={reduce ? { opacity: 1 } : { y: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.8, ease: EASE }}
    >
      <div className="m-marquee__track">
        <span>{GROUP}</span>
        <span>{GROUP}</span>
      </div>
    </motion.div>
  )
}

// "Best Viewed in Desktop" notice: phone layout only (this whole file is only loaded on phones).
// Appears at the bottom centre shortly after the page opens, then disappears by itself after TOAST_SHOW_MS.
const TOAST_DELAY_MS = 900
const TOAST_SHOW_MS = 3000

function DesktopToast() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(false)

  useEffect(() => {
    let hideTimer
    const showTimer = setTimeout(() => {
      setShow(true)
      hideTimer = setTimeout(() => setShow(false), TOAST_SHOW_MS)
    }, TOAST_DELAY_MS)
    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [])

  return (
    <div className="m-toast-wrap" aria-live="polite" role="status">
      <AnimatePresence>
        {show && (
          <motion.div
            key="toast"
            className="m-toast"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            Best Viewed in Desktop
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Menu({ active, onGo, onClose, onContact }) {
  const closeRef = useRef(null)
  const menuRef = useRef(null)
  useOverlay(onClose, closeRef, menuRef)
  return (
    <motion.div
      ref={menuRef}
      className="m-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <button ref={closeRef} type="button" className="m-sheet__close m-menu__close" aria-label="Close menu" onClick={onClose}>
        <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
          <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </button>
      <ul className="m-menu__list">
        {NAV.map((item) => (
          <li key={item.id}>
            <button type="button" className="m-menu__item" aria-current={active === item.id ? 'true' : undefined} onClick={() => onGo(item.id)}>
              {item.label}
            </button>
          </li>
        ))}
      </ul>
      <div className="m-menu__foot">
        <MobileTicket type="button" width={230} height={54} fontSize={24} onClick={onContact}>
          SEND A MESSAGE!
        </MobileTicket>
        <Socials />
      </div>
    </motion.div>
  )
}

function Socials() {
  return (
    <ul className="m-socials">
      {SOCIALS.map((item) => (
        <li key={item.id}>
          <a href={item.href} target={item.external ? '_blank' : undefined} rel={item.external ? 'noopener noreferrer' : undefined}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default function MobileApp() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState('hero')
  const [menuOpen, setMenuOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [skillSheet, setSkillSheet] = useState(null) // { ticketIndex, other, highlight } or null

  // phone mode: turn off the desktop snap scrolling, and a reload starts at the top
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('is-mobile-site')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    return () => root.classList.remove('is-mobile-site')
  }, [])

  // which section is in the middle of the screen (shown on the menu button)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    NAV.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const scrollTo = useCallback(
    (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }),
    [reduce],
  )

  const goTo = useCallback(
    (id) => {
      setMenuOpen(false)
      // wait for the menu to finish closing (it locks page scrolling while it is open)
      setTimeout(() => scrollTo(id), 320)
    },
    [scrollTo],
  )

  const openContactFromMenu = () => {
    setMenuOpen(false)
    setTimeout(() => setContactOpen(true), 260)
  }

  const value = useMemo(
    () => ({
      openContact: () => setContactOpen(true),
      openTicket: (ticketIndex, extra = {}) => setSkillSheet({ ticketIndex, other: false, highlight: null, ...extra }),
      openSkill: (name) => {
        const hit = findSkill(name)
        if (hit) setSkillSheet({ ticketIndex: hit.ticketIndex, other: hit.other, highlight: name })
      },
    }),
    [],
  )

  const activeLabel = NAV.find((item) => item.id === active)?.label
  const buttonLabel = active === 'hero' ? 'MENU' : activeLabel

  return (
    <MobileContext.Provider value={value}>
      <ChalkFilter />
      <div className="m-root">
        <Curtain />
        <Marquee />

        <button type="button" className="m-navbtn" onClick={() => setMenuOpen(true)} aria-haspopup="dialog" aria-label="Open menu">
          <span>{buttonLabel}</span>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </svg>
        </button>

        <main>
          <MobileHero />
          <MobileAbout />
          <MobileSkills />
          <MobileProjects />
          <MobileCertificates />
        </main>

        <footer className="m-footer">
          <MobileTicket type="button" width={230} height={54} fontSize={24} onClick={() => setContactOpen(true)}>
            SEND A MESSAGE!
          </MobileTicket>
          <Socials />
          <button type="button" className="m-top" onClick={() => scrollTo('hero')}>
            ↑ back to the top
          </button>
          <p className="m-footer__small">John Neo P. Bagon</p>
        </footer>

        <AnimatePresence>
          {menuOpen && <Menu key="menu" active={active} onGo={goTo} onClose={() => setMenuOpen(false)} onContact={openContactFromMenu} />}
        </AnimatePresence>
        <AnimatePresence>{contactOpen && <MobileContact key="contact" onClose={() => setContactOpen(false)} />}</AnimatePresence>
        <DesktopToast />
        <AnimatePresence>
          {skillSheet && <MobileSkillSheet key="skills" {...skillSheet} onClose={() => setSkillSheet(null)} />}
        </AnimatePresence>
      </div>
    </MobileContext.Provider>
  )
}
