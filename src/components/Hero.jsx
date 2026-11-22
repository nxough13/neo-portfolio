import { useState } from 'react'
import Nav from './Nav'

const LETTERS = ['N', 'E', 'O']

function Curtain({ side }) {
  return (
    <div className={`curtain-wrap ${side} z-[22]`} aria-hidden="true">
      <div className="curtain" />
      <div className="tieback" />
    </div>
  )
}

export default function Hero() {
  // Which letter is currently pulled in front of the photo (-1 = none)
  const [front, setFront] = useState(-1)

  return (
    <section id="top" className="relative min-h-screen overflow-hidden bg-stage">
      {/* Lighting */}
      <div className="stage-rays z-0" aria-hidden="true" />
      <div className="spotlight-cone z-[1]" aria-hidden="true" />
      <div className="floor-glow z-[1]" aria-hidden="true" />

      <Curtain side="left" />
      <Curtain side="right" />
      <Nav />

      {/* NEO: sits BEHIND the photo (z-10 < z-20). Hover or tap a letter to pull it in front. */}
      <h1
        aria-label="Neo"
        className="absolute inset-x-0 top-[20vh] flex justify-center gap-[3vw] font-show text-[clamp(6.5rem,24vw,19rem)] leading-none"
      >
        {LETTERS.map((letter, i) => (
          <span
            key={letter}
            aria-hidden="true"
            onMouseEnter={() => setFront(i)}
            onMouseLeave={() => setFront(-1)}
            onClick={() => setFront(front === i ? -1 : i)}
            className={`gold-text relative cursor-default select-none px-[0.04em] transition-transform duration-500 ${
              front === i ? 'z-30 -translate-y-2 drop-shadow-[0_0_24px_rgba(212,166,74,0.6)]' : 'z-10'
            }`}
          >
            {letter}
          </span>
        ))}
      </h1>

      {/* Photo: transparent cutout. pointer-events-none lets hovers reach the letters behind it. */}
      <img
        src="/neo.png"
        alt="John Neo Bagon"
        className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[62vh] w-auto -translate-x-1/2 object-contain md:h-[74vh]"
        style={{
          filter:
            'sepia(0.18) saturate(1.1) contrast(1.06) brightness(0.94) drop-shadow(0 0 26px rgba(200,25,31,0.45))',
          WebkitMaskImage: 'linear-gradient(to bottom, #000 72%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, #000 72%, transparent 100%)',
        }}
      />
      {/* Warm red/gold tint over the photo so it matches the stage lighting */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[21] h-[74vh] mix-blend-soft-light"
        style={{
          background:
            'linear-gradient(to top, rgba(200,25,31,0.55), rgba(212,166,74,0.25) 55%, transparent)',
        }}
        aria-hidden="true"
      />

      {/* Left: name, role and buttons */}
      <div className="absolute bottom-8 left-1/2 z-30 w-[min(90vw,26rem)] -translate-x-1/2 text-center md:bottom-14 md:left-[10vw] md:w-auto md:translate-x-0 md:text-left">
        <p className="font-display text-xl text-ivory sm:text-2xl">John Neo P. Bagon</p>
        <p className="mt-1 font-body text-sm text-nude sm:text-base">
          BSIT Student – Web Development / Tech Support
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
          <a
            href="#video"
            className="rounded-full bg-gold px-6 py-2.5 font-display text-sm font-bold text-stage transition hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            Who&rsquo;s Neo?
          </a>
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-gold px-6 py-2.5 font-display text-sm font-bold text-gold transition hover:bg-gold/15 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            View Resume
          </a>
        </div>
      </div>

      {/* Right: scroll cue */}
      <a
        href="#about"
        className="absolute bottom-14 right-[10vw] z-30 hidden flex-col items-center gap-3 font-display text-sm text-gold md:flex"
      >
        Get to know me
        <svg
          width="28"
          height="44"
          viewBox="0 0 28 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="motion-safe:animate-bounce"
          aria-hidden="true"
        >
          <path d="M14 2v38M3 28l11 12 11-12" />
        </svg>
      </a>
    </section>
  )
}