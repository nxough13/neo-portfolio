// Owner: Claude
// Mobile Skills section: the three tickets stacked. Tapping one opens its sheet (MobileSkillSheet.jsx).

import MobileSection from './MobileSection'
import { useMobile } from './mobileContext'
import { SKILL_TICKETS, getSkillTicketCount } from '../data/skills'

const TILTS = [-2.2, 1.6, -1.2]
const pad = (n) => String(n).padStart(2, '0')

export default function MobileSkills() {
  const { openTicket } = useMobile()
  return (
    <MobileSection id="skills" title="SKILLS">
      <p className="m-skill-hint">
        pick a skill <span aria-hidden="true">↓</span>
      </p>
      <div className="m-skill-tickets">
        {SKILL_TICKETS.map((ticket, i) => {
          const count = getSkillTicketCount(ticket)
          return (
            <button
              key={ticket.id}
              type="button"
              className="m-skill-ticket"
              style={{ '--tilt': `${TILTS[i % TILTS.length]}deg` }}
              onClick={() => openTicket(i)}
              aria-label={`${ticket.title.join(' ')}, ${count} skills. Open`}
            >
              <img src="/skills/ticket.webp" alt="" draggable="false" />
              <span className="m-skill-ticket__text">
                <span className="m-skill-ticket__no">
                  {ticket.number} / {pad(SKILL_TICKETS.length)}
                </span>
                <span className="m-skill-ticket__title">
                  {ticket.title[0]}
                  <br />
                  {ticket.title[1]}
                </span>
                <span className="m-skill-ticket__count">{pad(count)} SKILLS</span>
              </span>
            </button>
          )
        })}
      </div>
    </MobileSection>
  )
}
