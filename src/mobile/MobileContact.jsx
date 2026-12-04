// Owner: Claude
// The contact sheet for phones: same fields and same behaviour as components/modal/ContactModal.jsx.
// Send opens a prefilled Gmail compose window in a new tab (a static site has no server). Platforms come from data/contact.js.

import { useEffect, useRef, useState } from 'react'
import MobileSheet from './MobileSheet'
import { MOBILE_ICONS } from './icons'
import { CONTACT_EMAIL, CONTACT_PLATFORMS } from '../data/contact'

export default function MobileContact({ onClose }) {
  const [subject, setSubject] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState(null) // { ok, text }
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim())

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      /* clipboard blocked: the number is visible anyway */
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }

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
    <MobileSheet label="Contact me" onClose={onClose}>
      <h2 className="m-sheet-title">Let us connect and build together!</h2>
      <div className="m-title-bar" aria-hidden="true" />
      <p className="m-body">Send me a message via email or other social platforms below.</p>

      <form onSubmit={onSubmit} noValidate className="m-form">
        <p className="m-form__email">
          <span className="m-red">Email: </span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
        <input
          className="m-field"
          type="text"
          placeholder="SUBJECT TITLE"
          aria-label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          aria-invalid={status && !status.ok && !subject.trim() ? 'true' : undefined}
        />
        <input
          className="m-field"
          type="email"
          inputMode="email"
          placeholder="yourname@gmail.com"
          aria-label="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={status && !status.ok && !emailOk ? 'true' : undefined}
        />
        <textarea
          className="m-field m-field--area"
          placeholder="Your Message. . ."
          aria-label="Your message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={status && !status.ok && !message.trim() ? 'true' : undefined}
        />
        <button type="submit" className="m-send">
          Send to Gmail Draft
        </button>
        <p role="status" className={`m-form__status${status?.ok ? ' is-ok' : ''}`}>
          {status?.text}
        </p>
      </form>

      <p className="m-label">Other Platforms:</p>
      <ul className="m-platforms">
        {CONTACT_PLATFORMS.map((p) => (
          <li key={p.id}>
            <span className="m-platforms__icon">{MOBILE_ICONS[p.id]}</span>
            {p.copy ? (
              <button type="button" className="m-platforms__pill" onClick={() => copyText(p.text)} aria-live="polite">
                {copied ? 'Copied to clipboard' : p.text}
              </button>
            ) : (
              <a className="m-platforms__pill" href={p.href} target="_blank" rel="noopener noreferrer">
                {p.text}
              </a>
            )}
          </li>
        ))}
      </ul>
    </MobileSheet>
  )
}
