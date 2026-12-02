// Owner: Claude, see PLAN.md section 7.1
// The fixed "stage" that stays on screen while the sections scroll underneath:
// curtains, red marquee strip, name block, side nav, socials row, scroll badge, and the lower-right ticket.

import Curtains from './Curtains'
import Marquee from './Marquee'
import NameBlock from './NameBlock'
import SideNav from './SideNav'
import SocialsBar from './SocialsBar'
import ScrollBadge from './ScrollBadge'
import SendMessageButton from './SendMessageButton'

export default function StageLayer() {
  return (
    <div className="stage-layer">
      <Curtains />
      <Marquee />
      {/* same 1920x1024 design canvas as the sections, so Figma positions can be used directly */}
      <div className="stage-box">
        <NameBlock />
        <SideNav />
        <SocialsBar />
        <ScrollBadge />
        <SendMessageButton />
      </div>
    </div>
  )
}