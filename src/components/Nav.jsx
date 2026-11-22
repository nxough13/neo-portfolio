const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]

export default function Nav() {
  return (
    <nav
      aria-label="Main"
      className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full border border-gold/40 bg-stage/60 px-5 py-2.5 shadow-[0_0_24px_rgba(212,166,74,0.15)] backdrop-blur-md sm:px-10"
    >
      <ul className="flex items-center gap-5 font-display text-sm tracking-wide sm:gap-10 sm:text-base">
        {LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="text-gold transition-colors hover:text-ivory focus-visible:text-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}