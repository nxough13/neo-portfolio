// Owner: Claude
// What the mobile sections can ask the page to do: open the contact sheet, open a skill ticket, jump to a section.

import { createContext, useContext } from 'react'

export const MobileContext = createContext(null)

export function useMobile() {
  const ctx = useContext(MobileContext)
  if (!ctx) throw new Error('useMobile must be used inside <MobileApp>')
  return ctx
}
