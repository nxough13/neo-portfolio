// Owner: Claude, see PLAN.md section 10.1
// A tiny hook: tells the stage HOW the section changed, so things can fall (scrolling down) or lift (scrolling up).
//   goingUp : the visitor moved to an EARLIER section
//   token   : goes up by one every time the visitor moves between two INNER sections (not to or from the Hero).
//             Use it as a React `key` to replay a small "fall in / lift in" animation.
// (React's "adjust state while rendering" pattern: no refs are read during render.)

import { useState } from 'react'
import { useStage } from '../context/StageContext'
import { SECTION_IDS } from '../lib/scroll'

export default function useSectionChange() {
  const { activeSection } = useStage()
  const index = SECTION_IDS.indexOf(activeSection)
  const [state, setState] = useState({ index, goingUp: false, token: 0 })

  if (index !== state.index) {
    const innerToInner = index > 0 && state.index > 0
    setState({
      index,
      goingUp: index < state.index,
      token: innerToInner ? state.token + 1 : state.token,
    })
  }

  return { goingUp: state.goingUp, token: state.token }
}
