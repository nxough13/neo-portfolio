# SKILLS-REDESIGN-PLAN.md

Redesign of the **Skills section** of `neo-portfolio` (Vite + React + Tailwind + Motion).
Read this whole file before writing any code. Build **one phase at a time**, stop after each phase, and let the user test before moving on.

---

## 0. Rules for the AI assistant (Copilot)

- Only touch the files listed in section 6. Do **not** edit the Hero, About, Projects, Certificates sections, the fixed stage layer (curtains, marquee, side nav, socials, scroll badges, ticket buttons), `PLAN.md`, or anything in Figma.
- Do **not** add new dependencies. Use what is already installed (React, Tailwind, Motion). Lenis is removed; do not bring it back.
- Do **not** use `localStorage` / `sessionStorage`.
- Reuse the project's existing design tokens, the scale variable / design-px convention, the active-section hook, and `lib/timing.js`. Before writing any size, open `Hero.jsx` or `About.jsx` and check how they convert design px to real px. All px values below are **design px** in that same convention.
- Commit (or at least snapshot) the current `Skills.jsx` before starting. This plan **replaces** the old 12-icon Skills layout.
- All visible text must be real HTML text (never baked into an image).
- If something here conflicts with the existing code, stop and ask the user instead of guessing.

---

## 1. What we are building

A Skills section made of:

1. A **film-strip rail** with **three theater tickets** sitting on it: *Technical Skills*, *Tools & Design*, *Soft Skills*.
2. **Intro:** the rail slides in from the right to the left and "pushes" the tickets into place.
3. **Hover:** each ticket enlarges, and each one has a *different* hover effect.
4. **Click:** only the clicked ticket slides off the page. Then the page behind blurs, and a **large ticket** rides in on a full-width strip and shows that category's skills in detail (a custom modal with its own design and animation).
5. **Close:** the large ticket and strip slide out, the blur clears, and the small ticket returns to its slot.

### Direction rules (single source of truth)

- **Things leaving go left → right** (exit to the right).
- **Things arriving go right → left** (enter from the right).

Put this in one constant (`EXIT_DIR = +1`, meaning towards the right) in `lib/timing.js` so the user can flip it later if they read the direction differently.

---

## 2. Assets (the user generates these with ChatGPT)

Put them in `public/skills/`. Filenames are fixed so the code does not change.

| File | What it is | Notes |
|---|---|---|
| `ticket.webp` | Blank red cinema ticket, flat, no tilt, landscape ~2.2:1, scalloped cream edge, red inner panel, perforation line near the right, small stub with a black barcode | At least 2400 px wide, transparent background. No text on it |
| `ticket-2.webp`, `ticket-3.webp` | **Optional** variants (slightly different red / wear) | If missing, fall back to `ticket.webp` and use a CSS `filter` difference (see 4.2) |
| `strip.webp` | Straight horizontal film strip, sepia frames, cream sprocket holes, seamless left/right | At least 3000 px wide, transparent background. Repeatable horizontally |

Existing skill icons already in `public/skills/` (for example `cpp.png`, `canva.webp`) are reused as they are. **Do not rename them.** Find the exact icon paths in the current `Skills.jsx` before rewriting it.

Until the real images exist, create **temporary placeholders** (a red rounded rectangle for the ticket, a tan bar with CSS repeating-gradient sprocket holes for the strip) so every phase can be tested. Mark them with `// TEMP-ASSET` comments.

**After the real ticket image exists:** open it and measure the following, then store them as constants in `data/skills.js` (or `lib/ticketGeometry.js`) as percentages of the image width/height:

- red panel safe area (where text may go)
- perforation line x position
- stub area (contains the barcode, so keep text off it)
- notch positions (top and bottom at the perforation line)

The numbers in section 4 are the *intended* layout. Adjust them to the real image, but keep the structure.

---

## 3. Content (`src/data/skills.js`)

Levels are only **Adept** or **Learning**. Only **Python** is *Learning*.
Click on any skill chip opens a Google search for that skill in a new tab (existing behavior, keep it): `https://www.google.com/search?q=<skill name>`.

```js
export const SKILL_TICKETS = [
  {
    id: 'technical',
    number: '01',
    title: ['Technical', 'Skills'],
    groups: [
      {
        label: 'FRONT-END',
        items: [
          { name: 'HTML',       level: 'Adept',    icon: /* existing icon path */ },
          { name: 'CSS',        level: 'Adept',    icon: /* ... */ },
          { name: 'JavaScript', level: 'Adept',    icon: /* ... */ },
          { name: 'React',      level: 'Adept',    icon: /* ... */ },
        ],
      },
      {
        label: 'BACK-END & DATA',
        items: [
          { name: 'SQL',    level: 'Adept',    icon: /* ... */ },
          { name: 'Python', level: 'Learning', icon: /* ... */ },
          { name: 'C++',    level: 'Adept',    icon: /* ... */ },
        ],
      },
    ],
  },
  {
    id: 'tools',
    number: '02',
    title: ['Tools &', 'Design'],
    groups: [
      {
        label: 'DESIGN',
        items: [
          { name: 'Figma',  level: 'Adept', icon: /* ... */ },
          { name: 'Canva',  level: 'Adept', icon: /* ... */ },
          { name: 'CapCut', level: 'Adept', icon: /* ... */ },
        ],
      },
      {
        label: 'WORK TOOLS',
        items: [
          { name: 'GitHub', level: 'Adept', icon: /* ... */ },
          { name: 'Excel',  level: 'Adept', icon: /* ... */ },
        ],
      },
    ],
  },
  {
    id: 'soft',
    number: '03',
    title: ['Soft', 'Skills'],
    // no icons, no levels, no groups
    cards: [
      { title: 'Quick Learner',          note: 'PLACEHOLDER: Picks up new tools and frameworks fast by building real projects.' },
      { title: 'Team Player',            note: 'PLACEHOLDER: Works well in group and capstone projects, sharing both the work and the credit.' },
      { title: 'Attention to Detail',    note: 'PLACEHOLDER: Builds front-ends that match the design down to spacing, fonts and alignment.' },
      { title: 'Resilient & Adaptable',  note: 'PLACEHOLDER: Keeps going when plans change, bugs show up, or deadlines move.' },
    ],
  },
];
```

Derive the count shown on each ticket (`07`, `05`, `04`) from the data (count items or cards), never hard-code it.

> The four soft skill **notes are drafts** written by Claude. The user will replace them with real examples. Keep them in the placeholder list (section 9).

---

## 4. Design spec

**Fonts (already in the project):** Instrument Serif (big titles), IBM Plex Mono Bold (small labels, numbers), Days One (body, skill names, level pills).
**Colors:** black page, red tickets, **all text white** (secondary text may use 80% white). Do not add gold or glow effects.

Use **container query units** (`container-type: inline-size` on the ticket, sizes in `cqw`) for any text placed on a ticket, so the same text layout scales between the small and the large ticket without separate code. Values below are given as design px at the small width (320) and large width (1000), with the `cqw` equivalent.

### 4.1 Main Skills view (idle)

- The existing fixed stage stays as is: curtain on the left, the chalk **SKILLS** title top-right, side nav, socials, scroll badges, the Send a Message ticket.
- **Rail:** a group containing the strips and the three tickets. It moves as one object during the intro.
- **Strips (behind the tickets):** three copies of `strip.webp` stacked at the lower right, each rotated about **-4°**, width about **120% of the stage** so the right end runs off screen. The left ends are covered by the tickets. Approximate vertical centers: **60%, 72%, 84%** of the stage height. Match the Figma frame "Desktop - 7" by eye afterwards; the user will review a screenshot and Claude will fine-tune.
- **Tickets:** width **320 px** (about 22% of stage width), aspect ratio of the image, fanned diagonally from lower-left to upper-right so they overlap slightly, left to right: Technical, Tools & Design, Soft. Approximate centers: **(46%, 70%)**, **(57%, 58%)**, **(68%, 46%)**. Base rotations: **-14°, -10°, -6°** (adjust to match Figma). Later tickets are on top of earlier ones (z-order 1, 2, 3) so the fan reads left to right.
- Each ticket drops a soft shadow (`drop-shadow(0 10px 18px rgba(0,0,0,.55))`).

### 4.2 Small ticket face (text on the ticket)

Layout inside the red panel, left-aligned, padding about 12% from the panel's left edge:

| Element | Style | Position |
|---|---|---|
| Ticket number, e.g. `NO. 01` | IBM Plex Mono Bold, 9 px (**2.8cqw**), letter-spacing .25em, white 80% | top-left of the panel |
| Title, two lines, e.g. `Technical` / `Skills` | Instrument Serif, 30 px (**9.4cqw**), line-height 1, white | vertically centered in the panel |
| Count, e.g. `07 SKILLS` | IBM Plex Mono Bold, 10 px (**3.1cqw**), letter-spacing .25em, white | below the title, 8 px gap |

- No text on the stub (the barcode is there).
- A thin cream hairline under the number (1 px, 30% white, 40% of panel width) is optional.
- The three tickets can differ slightly in image tone: if `ticket-2/3.webp` do not exist, apply `filter: hue-rotate(-6deg) saturate(1.05)` on ticket 2 and `filter: brightness(.94) saturate(1.1)` on ticket 3.

### 4.3 Hover (each ticket different)

Hover is enabled only in the `idle` state. Raise the hovered ticket's z-index above all others. Use Motion springs.

| Ticket | Effect |
|---|---|
| 1 Technical | scale **1.10**, rotation eases from -14° to **-9°** (straightens), lifts **y -10**, shadow grows. Spring: stiffness 260, damping 18 |
| 2 Tools & Design | scale **1.12**, small **wiggle** (rotation keyframes -10° → -12° → -8° → -10° over 0.5 s), lifts **y -8** |
| 3 Soft | scale **1.10**, slides **up and to the right along its tilt** (x +10, y -14), `brightness(1.08)`, rotation settles to **-3°** |

On hover end, return to the base values with the same spring. Cursor: pointer. Reduced motion: no scale or rotation, only a brightness change.

### 4.4 Large ticket (the modal)

- Same `ticket.webp`, displayed at **1000 px wide** (about 70% of stage width, at most 92vw), aspect ratio kept (about 455 px tall), centered on the screen. **No tilt.**
- It sits on a **full-width strip** (`strip.webp`, width 110vw, vertically centered on the ticket, behind it, so the strip appears to pass through the ticket from both sides). Left end of the strip goes past the left screen edge.
- Safe content area on the red panel (design px at 1000 wide): **x 70 → 720, y 70 → 385**. Re-measure against the real image.

**Header (y 70 → 130):**
- Title on one line, e.g. `Technical Skills`, Instrument Serif **52 px (5.2cqw)**, white, left.
- Right side of the header: `01 / 03` and below it `07 SKILLS`, IBM Plex Mono Bold **13 px (1.3cqw)**, letter-spacing .2em, right-aligned.
- Hairline divider at y ≈ 140: 1 px, white 40%, full content width.

**Technical and Tools tickets (group layout):**
- Each group has a label (IBM Plex Mono Bold **11 px**, letter-spacing .25em, white 80%) followed by a row of chips 8 px below.
- Group 1 label at y ≈ 160, chips y ≈ 182 → 254. Group 2 label at y ≈ 285, chips y ≈ 307 → 379.
- **Chip:** 150 × 72, 14 px gap, radius 10, background transparent, 1 px border white 25%.
  - Icon **40 × 40** at the left (12 px padding).
  - Skill name: Days One **14 px**, white, to the right of the icon.
  - Level pill under the name: Days One **9 px**, uppercase, letter-spacing .15em, padding 3 × 8, fully rounded.
    - `ADEPT`: solid cream (`#F3E7CF`) background, dark red (`#7A1010`) text.
    - `LEARNING`: transparent, 1 px white border, white text.
  - Hover: lifts **y -3**, background white 12%, border white 60%. Clicking opens the Google search.
- Max chips per row is 4 (Technical group 1). A row with fewer chips is left-aligned.

**Soft Skills ticket (card layout, no icons, no levels, no group labels):**
- 2 × 2 grid of cards, each **315 × 100**, 16 px gap, same border style as chips.
- Card content: number `01`–`04` (IBM Plex Mono Bold 11 px, white 60%), title in Days One **16 px** white, note in Days One **11 px**, line-height 1.4, white 80%, max 2 lines.
- Cards are not clickable (no hover lift, normal cursor).

**Stub (right of the perforation line, contains the barcode):**
- Do not put text over the barcode.
- **Close button** at the bottom of the stub: circular **44 px**, 1.5 px dark-red border, `×` in dark red (`#7A1010`), cream-tinted hover. Label `CLOSE` underneath in IBM Plex Mono Bold 10 px, dark red, letter-spacing .25em.
- Hover on the close button: rotate the `×` 90° and fill with dark red / cream icon.

### 4.5 Blur overlay

- A full-screen fixed element, **above everything** including the stage layer, scroll badges and tickets.
- `backdrop-filter: blur(12px)` plus `background: rgba(0,0,0,.45)`.
- **Animate only the overlay's opacity (0 → 1)**, not the blur radius (cheaper).
- `@supports not (backdrop-filter: blur(1px))`: use `background: rgba(0,0,0,.85)` and no blur.
- Clicking the overlay closes the modal.

---

## 5. State machine and timings

States: `hidden → intro → idle → exiting → entering → open → closing → returning → idle`.
Keep the state in one `useReducer` inside `Skills.jsx`. **All clicks and hovers are ignored unless the state is `idle` (or `open` for the close actions).** Add every duration below to `lib/timing.js` as named constants.

| Step | State | What happens | Timing |
|---|---|---|---|
| Intro | `intro` | Rail (strips + tickets) slides from `x: 110vw` to `0`. Ease `[0.22, 1, 0.36, 1]`. Each ticket has its own small delay (0, 0.06, 0.12 s) and a slight spring overshoot, so they look pushed. Plays each time the Skills section becomes active (use the same trigger as the other sections' entrance animations) | 0.9 s |
| Open 1 | `exiting` | Clicked ticket slides off to the **right** edge (`EXIT_DIR`). Compute the distance from its bounding box: `window.innerWidth - rect.left + 120`. Ease-in `[0.5, 0, 0.75, 0]`. The other two tickets stay in place | 0.6 s |
| Open 2 | `entering` | Overlay fades in (starts at 0.4 s into Open 1, lasts 0.5 s). Then the modal rail (strip + large ticket) enters from the right to the center. Ease `[0.22, 1, 0.36, 1]`, with a small settle (spring) on the ticket | 0.9 s |
| Open 3 | `open` | Ticket content fades and rises (`y: 12 → 0`): header first, then groups or cards, then chips with a **0.05 s stagger** | 0.6 s |
| Close 1 | `closing` | Content fades out (0.25 s). Then modal rail + large ticket slide out to the **right** (`EXIT_DIR`), the large ticket scaling down to about 0.35 as it leaves. Ease-in | 0.75 s |
| Close 2 | `returning` | Overlay fades out (starts mid Close 1). Small ticket re-enters from the right and springs into its slot | 0.6 s |

Total open about 2 s, close about 1.4 s.

Implementation hints:
- Sequence with `await animate(...)` (Motion's `useAnimate`) inside `openTicket(id)` and `closeTicket()`, dispatching the state at the right moments, rather than one huge declarative variant tree.
- Store the clicked ticket's `getBoundingClientRect()` and `id` in state. It is needed for the exit distance and for returning to the same slot.
- Render the modal with a **portal** to `document.body`.
- Do not unmount the three small tickets while the modal is open. Only the clicked one is moved off.
- Respect `prefers-reduced-motion`: replace all slides, scales and springs with 0.2 s opacity fades. Skip hover movement.

### z-index

| Layer | z-index |
|---|---|
| Existing stage layer and sections | keep existing values |
| Small tickets and strips | lowest in the Skills section (inside its container) |
| Blur overlay | 100 |
| Modal strip | 110 |
| Large ticket | 120 |

If the existing contact modal or other fixed elements use a higher z-index, ask the user before changing anything.

### Scroll lock

The page uses snap scrolling. When state leaves `idle` (starting at `exiting`), lock scrolling on the real scroll container (find it first), and block wheel / touch / key scrolling. Unlock only when the state returns to `idle`. Check whether a `useScrollLock` hook already exists before writing one.

### Accessibility

- Each small ticket is a `<button>` with `aria-label="Open Technical Skills"` (etc.) and `aria-haspopup="dialog"`.
- Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to the modal title.
- On open, move focus to the close button. Trap Tab inside the modal. On close, return focus to the ticket that opened it.
- `Esc` closes the modal (only when state is `open`).

---

## 6. Files

Create or modify only these (adjust the folder names to match the project's real structure):

```
src/data/skills.js                         (rewrite per section 3)
src/lib/timing.js                          (add skills timings + EXIT_DIR)
src/components/sections/Skills.jsx         (rewrite: state machine + layout)
src/components/skills/SkillsRail.jsx       (strips + three tickets, intro animation)
src/components/skills/SkillTicket.jsx      (small ticket button: face + hover)
src/components/skills/SkillModal.jsx       (portal: overlay, modal strip, large ticket, close)
src/components/skills/SkillChip.jsx        (icon + name + level pill, opens Google search)
src/components/skills/SoftSkillCard.jsx    (numbered card)
src/hooks/useScrollLock.js                 (only if none exists)
src/index.css                              (only the ticket / chip / overlay styles, grouped under a "Skills redesign" comment)
public/skills/ticket.webp, strip.webp      (assets, provided by the user)
```

---

## 7. Build phases

Stop after each phase and wait for the user's test. **Suggested owner** is a recommendation (the user's hybrid workflow: Claude for the complex animation logic, Copilot for mechanical work).

| # | Phase | Owner | Done when |
|---|---|---|---|
| A | **Assets:** place images in `public/skills/`, convert to WebP, create temporary placeholders if the real images are not ready, measure the ticket geometry | Copilot | Images load at the expected paths; geometry constants exist |
| B | **Data:** write `data/skills.js` exactly as in section 3 and remove old unused skill data | Copilot | Counts derive correctly (07 / 05 / 04) |
| C | **Static layout:** rail, three strips, three tickets with the face text (4.1, 4.2), no animation | Copilot, then Claude reviews | Matches the Figma fan layout by eye; text scales correctly |
| D | **Intro:** rail slides in, tickets staggered (state `intro` → `idle`) | Claude | Smooth, no jump when it ends, replays on re-entering the section |
| E | **Hover:** the three different effects (4.3) | Copilot or Claude | Each ticket feels different; hover works only in `idle` |
| F | **Open / close choreography:** state machine, exit, overlay, modal rail, large ticket, return, scroll lock (sections 5) | Claude | Full open and close works, no clicks during animation, no scroll while open |
| G | **Modal content:** header, groups and chips, soft cards, stub close button (4.4), content stagger | Copilot, then Claude reviews | All three tickets show correct content; chips open Google search |
| H | **Polish:** focus trap, Esc, reduced motion, blur performance check, timing tweaks | Claude | Test list in section 8 passes |

---

## 8. Test checklist (per phase and at the end)

- Clicking quickly or repeatedly during animation does nothing strange.
- Hovering the other tickets while the modal is open does nothing.
- Snap scrolling is locked while open and works again after close.
- Esc, the close button and clicking outside the ticket all close the modal.
- Opening each of the three tickets in a row works, and the small ticket always returns to its own slot.
- Leaving the Skills section and coming back replays the intro correctly.
- The blur covers the curtain, nav, socials, scroll badges and the Send a Message ticket.
- No layout shift at the end of any animation.
- Performance: open and close stay smooth on the user's laptop (Lenovo IdeaPad 330S with integrated graphics). If the blur stutters, reduce the blur to 6px or use the dark fallback overlay.
- Reduced-motion mode works.

---

## 9. Placeholders and open items

- [ ] The four soft skill `note` lines in `data/skills.js` are drafts. The user will replace them with real examples.
- [ ] `ticket.webp` and `strip.webp` are generated by the user. Temporary placeholders until then.
- [ ] Ticket geometry constants (safe area, stub, notches) must be re-measured from the real image.
- [ ] Ticket positions, rotations and strip positions are estimates from the Figma frame. Claude will fine-tune after a screenshot.
- [ ] Direction rule (exit left → right, enter right → left) is Claude's reading of the design notes. Flip `EXIT_DIR` if wrong.
- [ ] Mobile and small-screen behavior is **not** part of this plan. It will be handled with the rest of the site's temporary small-device screen.