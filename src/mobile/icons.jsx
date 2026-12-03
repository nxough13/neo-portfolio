// Owner: Claude
// The platform icons for the mobile contact sheet (same artwork as components/modal/ContactModal.jsx).

export const MOBILE_ICONS = {
  facebook: (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path fill="#fff" d="M13.5 21v-7h2.3l.4-2.8h-2.7V9.5c0-.8.3-1.3 1.4-1.3h1.4V5.7c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.6v2H8.4V14h2.3v7z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="m-contact-ig" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.35" stopColor="#FA7E1E" />
          <stop offset="0.65" stopColor="#D62976" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="12" fill="url(#m-contact-ig)" />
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
