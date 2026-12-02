// Owner: Claude, see PLAN.md section 10.1
// The left menu: a red line + five items (HOME, ABOUT, SKILLS, PROJECTS, CERTIFICATES).
// The active item (HOME on the Hero too) slides to the TOP, turns red and bigger; the others follow in the main order.
//   e.g. Home active   -> HOME, ABOUT, SKILLS, PROJECTS, CERTIFICATES
//        Skills active -> SKILLS, HOME, ABOUT, PROJECTS, CERTIFICATES
//        Certificates active -> CERTIFICATES, HOME, ABOUT, SKILLS, PROJECTS
// There is ONE nav in ONE place. Items glide to their new spots (CSS transitions, see .nav-li in index.css).

import { motion } from 'motion/react'
import { useStage } from '../../context/StageContext'
import useIntroMotion from '../../hooks/useIntroMotion'
import { STAGE } from '../../lib/timing'
import { u, fs } from '../../lib/units'

const ITEMS = [
  { id: 'hero', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'skills', label: 'SKILLS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'certificates', label: 'CERTIFICATES' },
]

// Sizes in Figma pixels
const BASE_SIZE = 24 // normal item
const BIG_SIZE = 40 // active item
const LINE_HEIGHT = 1.4
const ROW = BASE_SIZE * LINE_HEIGHT // height of a normal row (33.6)
const BIG_ROW = BIG_SIZE * LINE_HEIGHT // height of the active row (56)
const BIG_SCALE = BIG_SIZE / BASE_SIZE // the active item is the normal item scaled up

export default function SideNav() {
  const { activeSection, goToSection } = useStage()
  const intro = useIntroMotion()

  // The active item goes first; the rest keep the main order.
  const active = ITEMS.find((item) => item.id === activeSection)
  const visualOrder = active ? [active, ...ITEMS.filter((item) => item !== active)] : ITEMS

  // Top position of every item, from the top of the list (Figma pixels).
  // The big active row grows UPWARDS: the list starts higher by the extra height, so the three normal rows
  // always sit in the same spots as on the Hero and stay lined up with the red line.
  const tops = {}
  let y = active ? -(BIG_ROW - ROW) : 0
  for (const item of visualOrder) {
    tops[item.id] = y
    y += item === active ? BIG_ROW : ROW
  }

  return (
    <motion.nav {...intro.fade('nav')} aria-label="Sections">
      {/* thin red vertical line */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: u(244),
          top: u(643),
          width: u(2),
          height: u(156 + ROW), // 156 fit four rows; the fifth (HOME) adds one more row
          background: '#a30d16', // PLACEHOLDER: check the exact red of the line in Figma Dev Mode
        }}
      />
      <ul
        style={{
          position: 'absolute',
          left: u(273),
          top: u(655),
          margin: 0,
          padding: 0,
          listStyle: 'none',
          fontFamily: 'var(--font-plex)',
          fontWeight: 700,
          fontSize: fs(BASE_SIZE),
          letterSpacing: u(3.84),
          lineHeight: LINE_HEIGHT,
          pointerEvents: 'auto',
          '--slide-time': `${STAGE.navReorder}s`,
        }}
      >
        {ITEMS.map((item) => {
          const isActive = item === active
          return (
            <li
              key={item.id}
              className="nav-li"
              style={{
                position: 'absolute',
                left: 0,
                top: u(tops[item.id]),
                whiteSpace: 'nowrap',
                transformOrigin: 'left top',
                transform: isActive ? `scale(${BIG_SCALE})` : 'scale(1)',
                color: isActive ? 'var(--color-active-red)' : '#fff',
              }}
            >
              <button
                type="button"
                className="nav-item"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => goToSection(item.id)}
                style={{
                  display: 'block',
                  padding: 0,
                  border: 0,
                  background: 'none',
                  color: 'inherit',
                  font: 'inherit',
                  letterSpacing: 'inherit',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </motion.nav>
  )
}