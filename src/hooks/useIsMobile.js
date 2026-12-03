// Owner: Claude
// Is this a phone, a small tablet, or a phone held sideways? Those screens get the mobile layout (src/mobile/).
// Bigger screens keep the 1920x1024 desktop stage. Change QUERY to move the switch point.

import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 900px), (max-height: 520px) and (max-width: 1000px)'

const subscribe = (onChange) => {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const getSnapshot = () => window.matchMedia(QUERY).matches

export default function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
