// Owner: Claude, see PLAN.md section 10.1
// The "SEND A MESSAGE!" ticket for every section EXCEPT the Hero (the Hero has its own, under OPEN RESUME).
// Lower-right. Every time the section changes it plays a small move:
//   scrolling DOWN -> the ticket falls in from above and settles with a little bounce
//   scrolling UP   -> the ticket is lifted up from below and floats into place
// Leaving for the Hero: it fades out.
// Click: opens the contact pop-up (components/modal/ContactModal.jsx).

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import TicketButton from '../ui/TicketButton'
import { useStage } from '../../context/StageContext'
import { SECTION_IDS } from '../../lib/scroll'
import { ARRIVE, SEND_TICKET } from '../../lib/timing'
import { u } from '../../lib/units'

// Smaller than the Hero's ticket (design px)
const WIDTH = 240
const HEIGHT = 70
const FONT_SIZE = 24

export default function SendMessageButton() {
  const { isHero, activeSection, cameFromHero, openContact } = useStage()
  const reduceMotion = useReducedMotion()

  // Did the visitor go to an EARLIER section than before? (React's "adjust state while rendering" pattern:
  // remember the last index in state and compare, instead of reading a ref during render)
  const index = SECTION_IDS.indexOf(activeSection)
  const [lastIndex, setLastIndex] = useState(index)
  const [goingUp, setGoingUp] = useState(false)
  if (index !== lastIndex) {
    setLastIndex(index)
    setGoingUp(index < lastIndex)
  }

  // y is a percentage of the ticket's own height, so it needs no pixel maths (130% is about 90 design px)
  const offscreen = goingUp ? '130%' : '-130%'
  // Coming from the Hero it waits for the curtain, badge and socials to finish (step 2 of ARRIVE); otherwise a short delay
  const delay = cameFromHero ? ARRIVE.navStart : SEND_TICKET.delay

  return (
    <AnimatePresence>
      {!isHero && (
        <motion.div
          key={activeSection} // a new section = a fresh little animation
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: offscreen }}
          animate={{ opacity: 1, y: '0%' }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={
            reduceMotion
              ? { duration: 0.2 }
              : {
                  y: { ...(goingUp ? SEND_TICKET.lift : SEND_TICKET.fall), delay },
                  opacity: { duration: 0.25, delay },
                }
          }
          style={{
            position: 'absolute',
            left: u(1610),
            top: u(925),
            width: u(WIDTH),
            height: u(HEIGHT),
          }}
        >
          <TicketButton
            type="button"
            width={WIDTH}
            height={HEIGHT}
            fontSize={FONT_SIZE}
            style={{ left: 0, top: 0 }}
            onClick={openContact}
          >
            SEND A MESSAGE!
          </TicketButton>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
