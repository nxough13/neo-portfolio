// Owner: Claude, see PLAN.md section 9.4
// The socials row at the bottom-left. WhatsApp is removed everywhere (PLAN.md section 2).
// The links come from data/contact.js (the SEND A MESSAGE! pop-up), so they only need to be edited in ONE place.
// All four links are real (the LinkedIn one lives in data/contact.js).

import { CONTACT_EMAIL, CONTACT_PLATFORMS } from './contact'

const hrefOf = (id) => CONTACT_PLATFORMS.find((platform) => platform.id === id)?.href

// Opens a blank Gmail compose window addressed to you (same Gmail compose link the contact pop-up uses)
const GMAIL_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`

export const SOCIALS = [
  { id: 'facebook', label: 'facebook', href: hrefOf('facebook'), external: true },
  { id: 'instagram', label: 'instagram', href: hrefOf('instagram'), external: true },
  { id: 'gmail', label: 'gmail', href: GMAIL_URL, external: true },
  { id: 'linkedin', label: 'linkedin', href: hrefOf('linkedin'), external: true },
]

// Discord has no link: clicking it copies the handle (shown as "Copied!"). Used in the About section.
export const DISCORD = '@natsuu.u' // PLACEHOLDER: confirm your Discord handle
