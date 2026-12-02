// Owner: Claude, see PLAN.md section 12
// Every duration (in seconds) and easing lives here, so timing can be tuned in ONE place.

export const EASE = [0.65, 0, 0.35, 1] // ease-in-out
export const SPRING_POP = { type: 'spring', stiffness: 300, damping: 14 } // zoom + small bounce

// The 2-second intro (PLAN.md 12.1). "delay" = when it starts, in seconds from page load.
export const INTRO = {
  curtains: { delay: 0, duration: 1.1 },
  marquee: { delay: 0, duration: 1.1 },
  nameBlock: { delay: 0.8, duration: 0.3 },
  badge: { delay: 0.8, duration: 0.3 },
  neoLetters: { delay: 1.0, duration: 0.2, stagger: 0.08 },
  resumeTicket: { delay: 1.2, duration: 0.2 },
  sendTicket: { delay: 1.28, duration: 0.2 },
  nav: { delay: 1.35, duration: 0.25 },
  photo: { delay: 1.3, duration: 1.5, bounce: 0.3 }, // the pop is a spring that takes about 1.5s (bigger bounce = more wobble)
  socials: { delay: 1.6, duration: 0.4 },
  total: 2.0, // when scrolling unlocks (the photo may still be settling after this, that is fine)
}

// Stage elements moving between sections (PLAN.md 12.2)
export const STAGE = {
  curtainSlide: 0.7,
  curtainPulse: 0.7,
  marqueeSlide: 0.5,
  badgeSlide: 0.6,
  socialsSlide: 0.6,
  socialsSweep: 0.8,
  navReorder: 0.5,
  fade: 0.3,
}

// Section entrance animations (PLAN.md 11 and 12.3)
export const SECTION = {
  titleFade: 0.4,
  aboutHeader: 0.3,
  aboutStep: 0.3,
  skillsItems: 0.3,
  skillsLevels: 0.3,
  projectsCard: 0.5,
  slideUpDistance: 24, // design px
}

export const SKILLS_INTRO = {
  duration: 1.2, // seconds one pair (strip + ticket) takes to slide in
  enterFrom: '110vw',
  ease: [0.45, 0.05, 0.2, 1], // eases in gently, then settles smoothly (no sudden stop)
  pairStagger: 0.4, // seconds between each strip + ticket pair
  pairs: 3, // how many strip + ticket pairs there are
  // Each ticket tilts to its final angle as soon as IT has landed (it does not wait for the other tickets).
  //   pause:   wait after a ticket has finished sliding in, before it starts to tilt (0 = tilts the moment it lands)
  //   stagger: no longer used (the tickets land 'pairStagger' apart, so they tilt that far apart too)
  //   spring:  the feel of the tilt. Lower damping = more overshoot and wobble at the end,
  //            higher stiffness = quicker tilt.
  tilt: {
    pause: 0,
    stagger: 0.4,
    spring: { type: 'spring', stiffness: 50, damping: 12, mass: 1.5 }, // slower tilt (was stiffness 90, damping 11, mass 1)
  },
  // The film "rail" effect: while everything slides in and the tickets tilt, the film inside each
  // strip keeps running along its rail (right to left) even though the strip itself is in place.
  // It slows down smoothly and stops once the last ticket has finished tilting.
  //   distance: how far the film travels in total, in design px (more = it runs faster)
  //   settle:   seconds after the last ticket STARTS tilting until the film has fully stopped
  //   ease:     the slowing down (this one runs quickly at first and glides to a stop)
  rail: {
    distance: 1000,
    settle: 1.4, // a bit longer than before (1.0) so the film and hover wait for the slower tilt
    ease: [0.2, 0.55, 0.4, 1],
  },
  reducedDuration: 0.2,
}

// Hovering a ticket on the Skills page. Order when the cursor ENTERS a ticket:
//   1. it tilts up to standing straight  2. it enlarges (shadow grows)  3. the other tickets fade.
// Order when the cursor LEAVES: 1. it shrinks  2. the other tickets fade back in  3. it tilts back.
// All times are in seconds.
export const SKILLS_HOVER = {
  scale: 1.12, // how much bigger the hovered ticket gets (1 = no change)
  dimTo: 0.35, // opacity of the other tickets while one is hovered (0 = invisible, 1 = normal)
  tiltIn: { duration: 0.4, ease: [0.3, 0, 0.2, 1] }, // step 1: stand up straight
  enlarge: { duration: 0.3, ease: [0.3, 0, 0.2, 1] }, // step 2: starts right after step 1 ends
  dimIn: { duration: 0.3 }, // step 3: starts right after step 2 ends
  shrink: { duration: 0.25, ease: [0.4, 0, 0.2, 1] }, // leaving, step 1
  undim: { duration: 0.25, delay: 0.2 }, // leaving, step 2 (delay = wait after leaving)
  tiltBack: { type: 'spring', stiffness: 120, damping: 14, delay: 0.3 }, // leaving, step 3
  // The bigger shadow that makes the enlarged ticket look lifted off the page.
  shadowOn: 'drop-shadow(0px 30px 34px rgba(0, 0, 0, 0.75))',
  shadowOff: 'drop-shadow(0px 0px 0px rgba(0, 0, 0, 0))',
}

// Clicking a ticket on the Skills page: the ticket slides off, the page blurs, a big ticket rides in on a film strip,
// and everything reverses on close. All times are in seconds. See components/sections/Skills.jsx for the order.
//   EXIT_DIR: the side things LEAVE towards. 1 = right edge, -1 = left edge. Things always ARRIVE from the right.
export const EXIT_DIR = 1
export const SKILLS_MODAL = {
  exitPad: 120, // real px past the screen edge that the clicked ticket slides to
  exit: { duration: 0.6, ease: [0.5, 0, 0.75, 0] }, // open step 1: the clicked small ticket slides off
  overlayIn: { delay: 0.4, duration: 0.5 }, // the blur fades in while the ticket is still sliding off
  enter: {
    duration: 0.9, // open step 2: the strip (and the big ticket) ride in from the right
    ease: [0.22, 1, 0.36, 1], // the strip and the big ticket share this, so they move as one piece
  },
  film: { run: 900, duration: 1.6, ease: [0.2, 0.55, 0.4, 1] }, // film inside the big strip runs (design px) and glides to a stop
  content: { rise: 12, duration: 0.35, stagger: 0.05, outDuration: 0.25 }, // open step 3: text fades up one piece at a time
  leave: { delay: 0.25, duration: 0.5, ease: [0.5, 0, 0.75, 0] }, // close: text fades first, then strip + ticket slide out together
  overlayOut: { delay: 0.35, duration: 0.5 }, // the blur clears while the ticket is leaving
  returnSpring: { duration: 1.2, ease: [0.22, 1, 0.36, 1] }, // the small ticket (and its strip) glide back into their slot; raise duration to slow it more
  returnDuration: 1.3, // keep this a little longer than returnSpring.duration; clicks stay locked until it ends
  reducedDuration: 0.2, // reduced motion: everything is a plain fade of this length
}

export const CAROUSEL = { exit: 0.25, enter: 0.35, slideDistance: 80 } // old carousel plan, no longer used

// Projects section (film rail). See lib/rail.js and components/sections/Projects.jsx
export const PROJECTS = {
  rotate: 1.8, // seconds for the cards and the tape to move one step (higher = slower)
  smallScale: 0.43, // size of the two small cards compared with the main one (Figma: 358 / 836)
  smallOpacity: 1, // opacity of the two small cards (1 = solid, so the tape never shows through them)
  fadeOutBy: 1.6, // cards fade completely out by this slot distance, so nothing pops in or out
  // One step is shown in three parts (fractions of the step, 0 to 1):
  //   0 to moveStart : the old main card SHRINKS (and the card below is still waiting)
  //   moveStart to moveEnd : cards and tape SLIDE along the rail
  //   moveEnd to 1 : the new main card GROWS
  // Sizes change over the first/last `shrinkSpan` of a card's distance from the main slot (set it equal to moveStart).
  shrinkSpan: 0.25,
  moveStart: 0.25,
  moveEnd: 0.75,
  // Entrance (the film "train" coming in from the top-right). Order: title -> the rail forms from its top-right end
  // -> the cards ride in as a train along it.
  titleDelay: 0.3, // seconds after the section comes into view before the title and red line start to appear
  enterFrom: 3, // how far back along the rail the cards start, in slot steps (bigger = starts further off the page)
  enterDuration: 6, // seconds the train takes to arrive (bigger = slower)
  railDraw: 1.6, // seconds the film takes to form along the rail, starting from its top-right end
  trainDelay: 0.9, // the train sets off this long after the film starts to form (so it never gets ahead of it)
}

// The order things happen in when you LEAVE THE HERO for another section (seconds from the moment you leave).
// Doing them one group at a time keeps the first run smooth instead of everything moving at once.
//   step 1 (0s):      curtain, marquee, name block, scroll badge, socials  (their own durations above)
//   step 2 (navStart): side nav reorders, SEND A MESSAGE! ticket falls in
//   step 3 (contentStart): the page content fades in, piece by piece
export const ARRIVE = {
  navStart: 0.75,
  contentStart: 1.4,
}

// The lower-right SEND A MESSAGE! ticket when the section changes (design px / seconds):
//   scrolling DOWN: the ticket falls in from above and settles with a small bounce
//   scrolling UP:   the ticket is lifted up from below and floats into place
export const SEND_TICKET = {
  distance: 90,
  delay: 0.2, // wait a moment so it lands as the scroll arrives
  fall: { type: 'spring', stiffness: 220, damping: 13 },
  lift: { type: 'spring', stiffness: 120, damping: 16 },
}
export const MODAL = { pop: 0.3 }
export const HOVER = { fast: 0.2, eHoverFade: 0.25 }

export const E_HOVER_PHOTO_OPACITY = 0.1 // photo opacity while the E is hovered
export const TICKET_TILT_DEG = -4 // both tickets share this tilt
export const MARQUEE_SECONDS = 30 // one full loop
export const BADGE_ROTATE_SECONDS = 18 // one full turn

// If the browser has no "scrollend" event, assume a smooth scroll is finished after this long (ms)
export const SCROLL_SETTLE_MS = 900
