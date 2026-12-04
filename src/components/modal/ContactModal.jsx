// Owner: Claude
// The contact pop-up ("Let us connect and build together!"), opened by every SEND A MESSAGE! ticket.
//   - left: subject / your email / message + a Send button. Send does NOT send by itself (a static site has no server):
//     it opens a Gmail compose window in a new tab, already filled in and addressed to CONTACT_EMAIL.
//   - right: "Other Platforms" links (placeholders live in data/contact.js)
// The frame (overlay, X button, Esc, click outside, focus trap, scroll lock) comes from ModalShell.

import { useEffect, useRef, useState } from 'react'
import ModalShell from './ModalShell'
import { CONTACT_EMAIL, CONTACT_PLATFORMS } from '../../data/contact'
import { u, fs } from '../../lib/units'
import './contact.css'

const BOX_W = 1100
const BOX_H = 740

const labelRed = {
  margin: 0,
  fontFamily: 'var(--font-label)',
  fontSize: fs(20),
  letterSpacing: u(4),
  color: 'var(--color-label-red)',
}

// ---- icons (plain inline SVG, no image files) ------------------------------------------------------------------
const ICONS = {
  facebook: (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M13.5 21v-7h2.3l.4-2.8h-2.7V9.5c0-.8.3-1.3 1.4-1.3h1.4V5.7c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2H8.4V14h2.3v7z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="contact-ig" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.35" stopColor="#FA7E1E" />
          <stop offset="0.65" stopColor="#D62976" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="12" fill="url(#contact-ig)" />
      <rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.4" fill="none" stroke="#fff" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.7" fill="none" stroke="#fff" strokeWidth="1.5" />
      <circle cx="15.4" cy="8.6" r="0.9" fill="#fff" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#0A66C2" />
      <circle cx="7.2" cy="7.6" r="1.6" fill="#fff" />
      <rect x="5.8" y="10" width="2.9" height="8.2" fill="#fff" />
      <path fill="#fff" d="M10.5 10h2.8v1.2c.5-.8 1.5-1.4 2.8-1.4 2.6 0 3.1 1.7 3.1 3.9v4.5h-2.9v-4c0-1 0-2.1-1.3-2.1s-1.5 1-1.5 2.1v4h-2.9z" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#fff" />
      <path
        transform="translate(4.8 4.8) scale(0.6)"
        fill="#000"
        d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"
      />
    </svg>
  ),
}

export default function ContactModal({ onClose }) {
  const [subject, setSubject] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState(null) // { ok: boolean, text: string }
  const [copied, setCopied] = useState(false) // the phone number was just copied
  const copyTimer = useRef(null)
  useEffect(() => () => clearTimeout(copyTimer.current), [])

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // clipboard blocked (not a secure page, or permission denied): still show the message, the number is visible anyway
    }
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 1800)
  }

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim())

  const onSubmit = (e) => {
    e.preventDefault()
    if (!subject.trim() || !message.trim()) {
      setStatus({ ok: false, text: 'Please add a subject and a message.' })
      return
    }
    if (!emailOk) {
      setStatus({ ok: false, text: 'Please enter a valid email so I can reply.' })
      return
    }
    const body = `${message.trim()}\n\n---\nReply to: ${email.trim()}`
    const url =
      'https://mail.google.com/mail/?view=cm&fs=1' +
      `&to=${encodeURIComponent(CONTACT_EMAIL)}` +
      `&su=${encodeURIComponent(subject.trim())}` +
      `&body=${encodeURIComponent(body)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setStatus({ ok: true, text: 'Gmail opened in a new tab. Press Send there to finish.' })
  }

  return (
    <ShellWithLabel onClose={onClose}>
      <div style={{ padding: `${u(52)} ${u(64)} ${u(44)}` }}>
        <h2
          style={{
            margin: 0,
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: fs(66),
            lineHeight: 1.05,
            color: '#fff',
          }}
        >
          Let us connect and build together!
        </h2>
        <p
          style={{
            margin: `${u(14)} 0 0`,
            maxWidth: u(900),
            fontFamily: 'var(--font-label)',
            fontSize: fs(21),
            letterSpacing: u(4.5),
            lineHeight: 1.5,
            color: '#fff',
          }}
        >
          Send me a message via email or other social platforms below.
        </p>

        <div style={{ display: 'flex', gap: u(64), marginTop: u(34) }}>
          {/* ---- left: email form ---- */}
          <form onSubmit={onSubmit} noValidate style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: `0 0 ${u(14)} ${u(10)}`, fontFamily: 'var(--font-label)', fontSize: fs(20), letterSpacing: u(3) }}>
              <span style={{ color: 'var(--color-label-red)' }}>Email: </span>
              <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: '#fff', textDecoration: 'none' }}>
                {CONTACT_EMAIL}
              </a>
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: u(16) }}>
              <input
                className="contact-field"
                type="text"
                placeholder="SUBJECT TITLE"
                aria-label="Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-invalid={status && !status.ok && !subject.trim() ? 'true' : undefined}
              />
              <input
                className="contact-field"
                type="email"
                placeholder="yourname@gmail.com"
                aria-label="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={status && !status.ok && !emailOk ? 'true' : undefined}
              />
              <textarea
                className="contact-field"
                placeholder="Your Message. . ."
                aria-label="Your message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={status && !status.ok && !message.trim() ? 'true' : undefined}
                style={{ height: u(190) }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: `${u(14)} ${u(24)}`, marginTop: u(22) }}>
              <button type="submit" className="contact-send">
                Send to Gmail Draft
              </button>
              <p
                role="status"
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-label)',
                  fontSize: fs(15),
                  letterSpacing: u(2),
                  lineHeight: 1.4,
                  color: status?.ok ? '#fff' : 'var(--color-label-red)',
                }}
              >
                {status?.text}
              </p>
            </div>
          </form>

          {/* ---- right: other platforms ---- */}
          <div style={{ width: u(400), flex: 'none', paddingTop: u(40) }}>
            <p style={labelRed}>Other Platforms:</p>
            <ul style={{ listStyle: 'none', margin: `${u(22)} 0 0`, padding: 0, display: 'flex', flexDirection: 'column', gap: u(20) }}>
              {CONTACT_PLATFORMS.map((p) => (
                <li key={p.id} style={{ display: 'flex', alignItems: 'center', gap: u(16) }}>
                  <span style={{ flex: 'none', width: u(44), height: u(44) }}>{ICONS[p.id]}</span>
                  {p.copy ? (
                    <button type="button" className="contact-pill" onClick={() => copyText(p.text)} aria-live="polite">
                      {copied ? 'Copied to clipboard' : p.text}
                    </button>
                  ) : (
                    <a
                      className="contact-pill"
                      href={p.href}
                      {...(p.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {p.text}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </ShellWithLabel>
  )
}

// ModalShell with this pop-up's label and size
function ShellWithLabel({ onClose, children }) {
  return (
    <ModalShell label="Contact me" width={BOX_W} height={BOX_H} onClose={onClose}>
      {children}
    </ModalShell>
  )
}
