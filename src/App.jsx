
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

// Navigation links
const navigation = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

// Smoothly scroll to a section
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
      ? "auto"
      : "smooth",
  });
}

// Navigation component
function Navigation() {
  return (
    <nav
      className="navigation"
      aria-label="Main navigation"
    >
      {navigation.map((item) => (
        <a
          key={item.label}
          href={item.href}
          className="nav-link"
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}



// Interactive NEO title
function NeoTitle() {
  const [activeLetter, setActiveLetter] = useState(null);

  const letters = ["N", "E", "O"];

  return (
    <div className="neo-title" aria-label="NEO">
      {letters.map((letter) => (
        <motion.span
          key={letter}
          className={`neo-letter ${
            activeLetter === letter
              ? "letter-front"
              : ""
          }`}
          onHoverStart={() => setActiveLetter(letter)}
          onHoverEnd={() => setActiveLetter(null)}
          onTap={() =>
            setActiveLetter((current) =>
              current === letter ? null : letter
            )
          }
          animate={{
            y: activeLetter === letter ? -8 : 0,
          }}
          transition={{
            duration: 0.3,
            ease: "easeInOut",
          }}
          aria-hidden="true"
        >
          {letter}
        </motion.span>
      ))}
    </div>
  );
}

// Scroll indicator
function ScrollCue() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      className="scroll-cue"
      onClick={() => scrollToSection("about")}
      aria-label="Scroll down to About"
    >
      <span>Get to know me</span>

      <motion.span
        className="scroll-arrow"
        animate={
          shouldReduceMotion
            ? {}
            : { y: [0, 12, 0] }
        }
        transition={
          shouldReduceMotion
            ? {}
            : {
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        aria-hidden="true"
      >
        ↓
      </motion.span>
    </button>
  );
}

// Hero section
function Hero() {
  return (
    <section className="hero" id="home">
      

      {/* Top navigation */}
      <Navigation />

      {/* Large NEO lettering */}
      <NeoTitle />

      {/* Your portrait */}
      <div className="portrait-container">
        <img
          src="/neo.png"
          alt="Portrait of John Neo P. Bagon"
          className="portrait"
        />
      </div>

      {/* Bottom-left introduction */}
      <div className="hero-introduction">
        <h1 className="hero-name">
          John Neo P. Bagon
        </h1>

        <p className="hero-role">
          BSIT Student – Web Development / Tech Support
        </p>

        <div className="hero-buttons">
          <a
            href="#video"
            className="outline-button"
          >
            Who's Neo?
          </a>

          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="outline-button"
          >
            View Resume
          </a>
        </div>
      </div>

      {/* Bottom-right scroll indicator */}
      <ScrollCue />
    </section>
  );
}

// Reusable placeholder section
function PlaceholderSection({ id, title, description }) {
  return (
    <section
      id={id}
      className="placeholder-section"
    >
      <p className="section-label">
        PORTFOLIO
      </p>

      <h2>{title}</h2>

      <p className="section-description">
        {description}
      </p>
    </section>
  );
}

// Main application
export default function App() {
  return (
    <main>
      <Hero />

      <PlaceholderSection
        id="about"
        title="About Me"
        description="A little introduction about who I am."
      />

      <PlaceholderSection
        id="skills"
        title="My Skills"
        description="Technologies, tools, and skills I work with."
      />

      <PlaceholderSection
        id="projects"
        title="My Projects"
        description="A collection of my development projects."
      />

      <PlaceholderSection
        id="video"
        title="Who's Neo?"
        description="My personal introduction video will go here."
      />

      <PlaceholderSection
        id="contact"
        title="Contact Me"
        description="Let's connect and work together."
      />
    </main>
  );
}
