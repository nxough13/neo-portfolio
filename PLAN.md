# Neo Portfolio: Build Plan

One scrollable desktop page with a theatre look: black stage, red velvet curtains, white lettering. This file is the source of truth for building it in VS Code with Copilot.

---

## 0. How to use this file

- Do **one task at a time**. Give Copilot the task plus the section of this file it needs.
- For every page, work in this order: **1) Structure** (components + data) → **2) Static design** (match Figma) → **3) Animation**.
- **Figma is read-only.** Never edit the Figma file. File key and node IDs are in Appendix A.
- Search the project for `PLACEHOLDER` (Ctrl+Shift+F) to find everything that still needs real content. The full list is in section 9.3.
- Tick the checkboxes as you finish tasks. Commit to Git after every finished task.
- Desktop first. The small-device screen is the **last** build task (Phase 11).

---

## 1. Goals

- Show a recruiter, in about 10 seconds, who Neo is, what he can do, and how to contact him.
- Look like a theatre stage: memorable, but readable.
- Be fast and stable on common laptop screens (1366×768 up to 1920×1080+).
- Be easy to update: projects, skills, socials, and certificates live in data files.

---

## 2. Locked decisions

| Topic | Decision |
|---|---|
| Structure | ONE scrollable page. Sections in order: Hero (main) → About → Skills → Projects → Certificates |
| Scrolling | Real (native) scrolling with **scroll snapping**. No scroll hijacking. Lenis is removed |
| Reference size | Figma frames are **1920×1024**. Everything scales from that (section 5) |
| Titles | Page titles and the big NEO use a **chalk / rough edge** effect (SVG filter) |
| Scene changes | Triggered by which section is on screen. Section animations play **once** per page load |
| Intro | Plays only when the page loads or reloads. The page always restarts at the Hero. Total about **2 seconds** |
| Persistent stage | Left curtain, side nav, scroll badge, and socials row stay on every section and animate between positions |
| Right curtain | Slides out when leaving the Hero, slides back in when returning |
| Hero-only items | Marquee, name block, right curtain. They slide/fade out when leaving the Hero and return when coming back |
| Contact form | **Front end only** for now (no sending). Backend later |
| Socials | Facebook, Instagram, GitHub, Gmail. **WhatsApp removed everywhere**. Discord handle is copy-to-clipboard ("Copied!") |
| Skill links | Each skill opens a **Google search** in a new tab |
| Certificates | Section is published with the text "on the center will be updated soon!" |
| Marquee font | Arial Rounded MT Bold is not web-licensed. Use a free lookalike (Nunito ExtraBold, or Varela Round) |
| Favicon | Simple **N**, red on black |
| Tab title | `Neo - Portfolio` |
| Small devices | Temporary simple screen, built **last**. Real mobile design comes later from Neo |
| Reduced motion | Respect the visitor's OS setting silently (no visible toggle) |

---

## 3. Tech stack

Already installed (see `package.json`): Vite, React, Tailwind v4 (`@tailwindcss/vite`), `motion`, ESLint.

- Import animations from `motion/react`.
- **Remove** `lenis` (conflicts with snap scrolling): `npm uninstall lenis`.
- No router needed (one page). No backend yet.
- Hosting: GitHub → Vercel (free).

---

## 4. Design tokens (from Figma)

Verify exact values in Figma Dev Mode (read only) when building each piece.

### 4.1 Colors

| Token | Value | Used for |
|---|---|---|
| `stage` | `#0a0505` | Page background (plus `page-bg.jpg` texture at about 54% opacity) |
| `white` | `#ffffff` | Main text, outlines |
| `muted` | white at 73% | Placeholder text in inputs |
| `red-marquee` | `#de0919` | Top marquee text + its 1px border |
| `red-active` | `#e71010` | Active nav item, project name |
| `red-label` | `#f80707` | Small labels ("First Name", "Email:") |
| `red-accent` | `#fa0000` | "<<<" arrows, project date |
| Curtain red | from the curtain images | Curtains only |

Keep the four reds exactly as in Figma first. Merge them into fewer reds later if you want (optional).

### 4.2 Fonts

| Role | Font | Notes |
|---|---|---|
| Big titles, NEO, ticket text, boxes | **Instrument Serif** | Titles 128px, NEO 550px, ticket 40px, boxes 40px, modal heading 64px, "3rd Year, 3rd Semester" 32px |
| Menu, name header, project name | **IBM Plex Mono** Bold | Menu 24px, tracking 3.84px. Active 40px. About header 64px. Project name 40px, tracking 6.4px |
| Body text, labels, socials, skill names, levels | **Days One** | 24px, tracking 3.84px. Skill levels 20px, tracking 3.2px. Slight 0.9px blur + soft shadow in Figma |
| Marquee | ~~Arial Rounded MT Bold~~ → **Nunito 800** (or Varela Round) | 40px |
| Hero name + role | **Liter** | 24px. Check it exists on Google Fonts, otherwise use Inter |
| Project date | **Abel** | 28px |

Load all through one Google Fonts `<link>` in `index.html` with `display=swap`, plus `preconnect`. Set a fallback stack for each.

### 4.3 Chalk edge effect

The titles (NEO and each section title) have a rough, grainy edge.
- Build it as an SVG filter (`feTurbulence` + `feDisplacementMap`, small scale) defined once and applied with `filter: url(#chalk)`.
- Apply only to big text. Do not apply to body text.
- Keep it as a reusable `<ChalkText>` component.
- Check it looks like the Figma screenshots. If it looks too noisy, lower the displacement scale.

---

## 5. Scaling system (no Figma redo needed)

The 1920×1024 design is the reference. Everything is sized in **design pixels** multiplied by one CSS variable.

```css
:root {
  /* one design pixel, in real pixels */
  --u: min(100vw / 1920, 100svh / 1024);
}
```

Usage: `width: calc(352 * var(--u));`, `font-size: max(calc(24 * var(--u)), 12px);`

Rules:
1. Each section is `100svh` tall. Inside it, a **stage box** `calc(1920 * var(--u)) × calc(1024 * var(--u))` is centered. All Figma coordinates are placed inside it (absolute, in design px).
2. Items that belong to the screen edges (curtains, page background) are pinned to the **viewport**, not the stage box, so there are never gaps. Curtain images use `height: 100%`, `object-fit: cover`, `object-position: top`.
3. Set a **minimum font size of 12px** so labels stay readable on small laptops.
4. Test at: 1920×1080, 1536×864, 1366×768, 1280×720, 2560×1440.
5. Do not use `vh` for fonts; use `--u`.

Helper (optional): `const u = (n) => \`calc(${n} * var(--u))\`` for inline styles.

---

## 6. Scrolling and snapping

```css
html { scroll-snap-type: y mandatory; scroll-behavior: smooth; }
.section { height: 100svh; scroll-snap-align: start; scroll-snap-stop: always; position: relative; }
```

- On load: `history.scrollRestoration = 'manual'; window.scrollTo(0, 0);` so a reload always starts at the Hero.
- **Active section**: `IntersectionObserver` on the 5 sections, threshold about 0.6. Store `activeSection` in context.
- **Programmatic jumps** (nav click, scroll badge, "Go to the top"): `scrollIntoView({ behavior: 'smooth' })`. Set `targetSection` immediately and ignore observer updates until scrolling stops (`scrollend` event, with a 700ms fallback timer). This stops the nav flickering through the sections in between.
- Lock page scroll while the modal is open (`overflow: hidden` on `html`), then release.
- Everything that conflicts with snapping is removed: Lenis, custom wheel handlers, `scroll-padding` hacks.
- Small laptops: if a section's content is taller than the viewport, scale it down using `--u`, never let it scroll inside a section.

---

## 7. Architecture

### 7.1 Two layers

1. **Stage layer** (`position: fixed; inset: 0; pointer-events: none`): curtains, marquee, name block, side nav, scroll badge, socials row, "Send a Message!" button. Children that need clicks get `pointer-events: auto`. It reads `activeSection` and animates.
2. **Content layer** (normal page flow): the 5 sections with their own content (NEO, photo, ticket on the Hero; titles and content on the others).

### 7.2 Shared state (React context)

| State | Meaning |
|---|---|
| `activeSection` | `hero`, `about`, `skills`, `projects`, `certificates` |
| `introDone` | `false` until the 2s intro finishes |
| `modalOpen` | contact modal visibility |
| `isLast` | derived: `activeSection === 'certificates'` (badge becomes "GO TO THE TOP") |

### 7.3 z-index map

| Layer | z |
|---|---|
| Page background texture | 0 |
| Section content | 10 |
| Hero: NEO letters | 11 |
| Hero: photo | 12 |
| Hero: E hover zone | 13 |
| Curtains | 30 |
| Marquee | 35 |
| Nav, badge, socials, Send button, name block | 40 |
| Modal overlay | 100 |

---

## 8. Folder structure

```
src/
  main.jsx
  App.jsx                    // layers + context provider
  index.css                  // tokens, fonts, scale var, snap
  context/
    StageContext.jsx
  hooks/
    useActiveSection.js
    useIntro.js
    useReducedMotionSafe.js
  lib/
    timing.js                // all durations and easings in one place
    scroll.js                // scrollToSection, scrollToTop
    googleSearch.js
  data/
    skills.js
    projects.js
    certificates.js
    socials.js
    about.js
  components/
    stage/
      Curtains.jsx
      Marquee.jsx
      NameBlock.jsx
      SideNav.jsx
      ScrollBadge.jsx
      SocialsBar.jsx
      SendMessageButton.jsx
    ui/
      TicketButton.jsx       // SVG ticket
      ChalkText.jsx
      ChalkFilter.jsx        // the SVG filter defs
      SectionTitle.jsx
    sections/
      Hero.jsx
      About.jsx
      Skills.jsx
      Projects.jsx
      Certificates.jsx
    modal/
      ContactModal.jsx
    SmallScreenNotice.jsx    // built LAST
public/                      // all images (see 9)
```

---

## 9. Assets and data

### 9.1 Existing in `public/`

`page-bg.jpg`, `left-curtain.png`, `right-curtain.png`, `neo.png`, and skill icons: `c++.png`, `capcut.png`, `css.png`, `excel.png`, `figma.png`, `github.png`, `html.png`, `javascript.png`, `python.png`, `react.png`, `sql.png` (plus Canva if missing; add `canva.png`).

### 9.2 Asset tasks

- [ ] Rename `c++.png` → `cpp.png` (a `+` in a file name breaks URLs).
- [ ] Skill icons are 57 to 162 KB each and are shown at about 100px. Re-export at 200×200 as WebP (target under 30 KB each).
- [ ] Convert `neo.png` and curtains to WebP if the result looks the same.
- [ ] Remove starter files: `icons.svg`, `src/assets/*`, `src/App.css`.
- [ ] New `favicon.svg`: black rounded square with a red serif N.
- [ ] Social icons for the modal (Facebook, Instagram, Discord): not in `public/` yet. Use simple inline SVGs for now (PLACEHOLDER).

### 9.3 Placeholder registry

Every placeholder is marked in code with the comment `// PLACEHOLDER: <what>`. Search for `PLACEHOLDER` to find them.

| # | Placeholder | File | Replace with |
|---|---|---|---|
| 1 | Facebook / Instagram / GitHub URLs | `data/socials.js` | Your real profile links |
| 2 | Gmail link | `data/socials.js` | `mailto:` or Gmail compose link (decide later) |
| 3 | Discord handle | `data/socials.js` | `@natsuu.u` (copy-to-clipboard) |
| 4 | `resume.pdf` | `public/resume.pdf` | Your finished resume |
| 5 | 7 projects: names, images, descriptions, tools, links, dates | `data/projects.js` | Real project info + screenshots in `public/projects/` |
| 6 | Hover lists: hobbies, tools, languages, frameworks | `data/about.js` | Final lists (must match the Skills page) |
| 7 | About bio text | `data/about.js` | Final 2-sentence bio |
| 8 | Certificates | `data/certificates.js` | Empty array now; add items later |
| 9 | "on the center will be updated soon!" wording | `Certificates.jsx` | Final wording |
| 10 | Social icons (3) | `components/modal/` | Your exported icons or final SVGs |
| 11 | Preview image | `public/og-image.jpg` | 1200×630 screenshot of the finished Hero |
| 12 | Marquee font lookalike | `index.css` | Keep or swap |
| 13 | Form submit | `ContactModal.jsx` | Real backend (later) |
| 14 | Small-device screen | `SmallScreenNotice.jsx` | Your mobile design (later) |

### 9.4 Data shapes

```js
// skills.js (row-major order, matches Figma)
{ name: 'Canva', icon: '/canva.webp', level: 'Comfortable to Use', search: 'Canva' }
// level is exactly one of: 'Comfortable to Use' | 'Used in Project' | 'Currently Learning'
// the link is built from `search`: https://www.google.com/search?q=...

// projects.js
{ name, image, description, tools: [], yearSem, date, liveUrl, githubUrl }

// socials.js
{ id: 'facebook', label: 'facebook', href, external: true }
```

Skill levels from Figma: Canva, CapCut, GitHub, Figma, SQL = **Comfortable to Use**. Excel, HTML, C++, CSS, React, JavaScript = **Used in Project**. Python = **Currently Learning**.

---

## 10. Component specs

Coordinates are Figma design pixels (1920×1024 frame). Verify in Figma.

### 10.1 Stage layer

**Curtains**
- Left curtain: 352px wide, full height, pinned left. Always visible.
- Right curtain: Hero only. Slides in from the right, slides out to the right.
- Images: `left-curtain.png`, `right-curtain.png`. `pointer-events: none`.

**Marquee** (Hero only)
- Full-width bar, 60px tall, black fill, 1px `red-marquee` border.
- Text: `JOHN NEO BAGON •` repeated, `red-marquee`, 40px, rounded font. Only the name, nothing else.
- Auto scrolls left, endless loop (duplicate the content and animate `translateX(0 → -50%)`, about 30s linear).
- Not clickable. Hidden from screen readers (`aria-hidden`).
- Slides up and out when leaving the Hero.

**Name block** (Hero only)
- "John Neo P. Bagon" and "Aspiring Web Developer - IT Student", Liter 24px, bottom-left (about x50, y790).
- Not clickable. Fades out when leaving the Hero.

**Side nav** (every section)
- Thin red vertical line (x244) with four items at x273, y643: ABOUT, SKILLS, PROJECTS, CERTIFICATES.
- Default (Hero): all white, 24px, **none highlighted**, in main order.
- Active item: moves to the **top**, turns `red-active`, grows to 40px. Others follow in the **main order** (not rotated). Examples: Skills active → SKILLS, ABOUT, PROJECTS, CERTIFICATES. Certificates active → CERTIFICATES, ABOUT, SKILLS, PROJECTS.
- There is **one nav** in one fixed place. When the section changes, items animate to their new order (Motion `layout`), with the font size and color tweening. It is not removed and re-created.
- Click = scroll to that section. `aria-current="true"` on the active item. Keyboard accessible.
- Tip: use `layout="position"` and animate `font-size` separately to avoid stretched text.

**Scroll badge** (every section)
- Built as **SVG** (not an image). `viewBox 0 0 100 100`.
  - Ring text on a circle path with `textPath`: `SCROLL DOWN • SCROLL DOWN •` (fit with `textLength`).
  - The ring (text and circle) rotates clockwise, endless (about 18s per turn, linear).
  - The white vertical line in the middle does **not** rotate.
- Size about 231×235. Hero: bottom-right (x1541, y789). Other sections: top-left (x370, y−7).
- Slides between those two positions (about 0.6s ease-in-out) when entering or leaving the Hero.
- Click = scroll to the next section. On the last section the text changes to `GO TO THE TOP • GO TO THE TOP •` and the line flips to point up. Click = back to Hero.
- It is a real `<button>` with `aria-label` that changes ("Scroll down" / "Go to the top").
- Rotation continues through everything. Starts when the intro reveals it.

**Socials row** (every section)
- Items: facebook, instagram, github, gmail. Days One 24px, tracking 3.84px, links open in a new tab (`rel="noopener noreferrer"`).
- Hero: centered at the bottom. Other sections: bottom-left (x about 50). Slides horizontally between the two positions.
- No box. For readability use a soft black shadow/glow behind the text (stacked `text-shadow` or a blurred dark radial gradient behind the row). The grey strip in Figma is **not** used.

**Send a Message! button**
- Uses the same ticket style and tilt as Open Resume. Same hover effect.
- Hero: directly below the Open Resume ticket.
- Other sections: fixed in the lower-right area, fades in when leaving the Hero.
- Click opens the contact modal.
- Check for overlap with the scroll badge on the Hero (see section 16).

### 10.2 UI pieces

**TicketButton (SVG)**
- A ticket shape: rounded rectangle with semicircle notches on both short sides, a dashed divider and a small **stub** area at one end. 1px white outline, black fill.
- Text in Instrument Serif 40px ("Open Resume" / "Send a Message!").
- Whole ticket tilted slightly (start with `-4deg`, one variable shared by both tickets).
- Hover: tilt eases toward 0, ticket lifts about 4px, fill turns white and text black (proposal; adjust to taste). Same for both tickets.
- Focus ring visible. Open Resume = `<a href="/resume.pdf" target="_blank">`. Send a Message! = `<button>`.

**ChalkText / SectionTitle**
- 128px Instrument Serif, white, chalk filter. Top-right. Not clickable.
- Skills: red vertical line to the left of the title. Projects and Certificates: red horizontal line below it.

---

## 11. Section specs

### 11.1 Hero (main page)

Layers inside the Hero (back to front): background → big **N E O** (white, 550px, centered) → **photo** (`neo.png`, about 797px, bottom center) → **E hover zone** → Open Resume ticket + Send a Message! ticket.

- NEO letters are separate spans so they can animate in one by one.
- **E hover effect:** an invisible hit area slightly larger than the letter E. While the pointer is inside (or after tapping/clicking the E), the photo fades to **10% opacity** (about 0.25s). Leaving restores 100%. Only the E triggers it. The photo has `pointer-events: none`.
- Photo bottom edge fades into black with a CSS mask.
- Open Resume ticket at about x1420, y626 (240×88 before tilt).
- NEO, the photo, and the tickets scroll away naturally when the page scrolls. They are not fixed.

### 11.2 About

- Title "ABOUT" (fades in).
- Header row, all fade in together (0.3s): **21 · JOHN NEO · PACHECO · BAGON**, with labels *Age, First Name, Middle Name, Last Name* in `red-label`. IBM Plex Mono Bold 64px.
- Bio paragraph (about x601, y389, 618px wide, Days One 24px, line height 1.4). Final text is a placeholder.
- Thin red vertical line, then the hover list: **HOBBIES, TOOLS, LANGUAGES, FRAMEWORKS** (underlined, each with a red `<<<`) and **SOCIAL CONTACTS** (not underlined).
  - Hover or tap reveals the list for that label. Show one at a time. Suggested: the list slides out to the left of the label. Touch: tap toggles.
  - SOCIAL CONTACTS shows the socials (with Discord copy) or opens the contact modal (decide in Phase 4).
- Two outlined boxes: **BSIT, TUP - Taguig Campus** and **Taguig City, Philippines** (1px white, about 400×68).
- Fade order: title + header (together) → bio → hover labels → school and location boxes (fade + slide up).

### 11.3 Skills

- Title "SKILLS" with the red vertical line.
- 4×3 grid, left to right, top to bottom:
  Canva, Excel, HTML, C++ / CapCut, GitHub, CSS, React / Figma, SQL, JavaScript, Python.
- Columns at x ≈ 593, 930, 1267, 1604. Rows at y ≈ 266, 491, 703.
- Each item: 125px black circle with white stroke, icon about 100px inside, name below (Days One 24px; JavaScript is 20px in Figma, make all the same), level text to the right of the circle (20px).
- Each item is one link: opens a Google search in a new tab. Hover: circle scales slightly (about 1.06) and the stroke brightens.
- Animation on entering the section: title and line fade → circles + names fade (0.3s) → level texts fade (0.3s).

### 11.4 Projects

- Title "PROJECTS" with the red line below.
- Card: 998×603, 1px white outline, 25px radius, at about x701, y277. Left: image (555×356). Under it: project name (IBM Plex Mono Bold 40px, red), "3rd Year, 3rd Semester" (Instrument Serif 32px), date (Abel 28px, red). Right column (about x1308, y302, 368px wide): description, "Tools/ Frameworks:" list, then links **Live** and **GitHub** (white, underlined, no blue).
- Arrow buttons on the left and right edges of the card (about x659 and x1699, y579). Keyboard: left/right arrow keys. Touch: swipe.
- Counter **"1/7"**, uses `projects.length`. Position is a proposal: centered under the card.
- Change animation (about 0.6s total): the current content **shrinks toward its center and fades** (about 0.25s), then the new content **slides in** from the side of the arrow clicked (about 0.35s). The card outline stays still.
- Entering the section: the whole card with its contents fades in at once (0.5s).
- No autoplay.

### 11.5 Certificates

- Title "CERTIFICATES" with the red line below.
- Center text: "on the center will be updated soon!" (PLACEHOLDER wording).
- If `certificates.js` has items later, a grid of cards replaces the message (design needed then).
- This is the last section: the scroll badge shows "GO TO THE TOP".
- The Send a Message! ticket is at the lower right like on the other sections.

### 11.6 Contact modal

- Opens from either Send a Message! ticket. Pop animation: scale from about 0.8 to 1 with a small bounce, 0.3s, together with its contents.
- Size about 1030×626, black, 29px radius, dark overlay behind.
- Heading "Let us connect and build together!" (Instrument Serif 64px). Subtitle in Days One.
- Left: "Email: johnbagon4@gmail.com" line, inputs (2px white border, 17px radius): Subject, Your email, Message, plus a **Send** button (ticket style or outlined). Front end only: validate required fields, prevent default, show a small "demo only" message. PLACEHOLDER for real sending.
- Right: "Other Platforms:" with rows: Facebook (opens link), Instagram (opens link), Discord (copies `@natsuu.u`, shows "Copied!" for about 1.5s).
- Close: X button top-right, click outside, and the Escape key.
- Accessibility: `role="dialog"`, `aria-modal`, focus moves into the modal and returns to the button on close, focus is trapped inside, page scroll locked.

---

## 12. Animation spec

Put every duration and easing in `lib/timing.js`. Typical easing: `[0.65, 0, 0.35, 1]` (ease-in-out). Pop effect: spring (`stiffness ~300, damping ~14`).

### 12.1 Intro (about 2 seconds, plays on load only)

Start state: only the page background is visible.

| Time | What happens |
|---|---|
| 0.0–1.1s | Left curtain slides in from the left, right curtain from the right (at the same time). Marquee slides down from the top |
| 0.8–1.1s | Name block fades in. Scroll badge fades in and starts rotating |
| 1.0–1.4s | N, E, O appear one by one → Open Resume ticket → Send a Message! ticket → nav |
| 1.3–1.7s | Photo pops in: starts small, zooms to size with a little bounce |
| 1.6–2.0s | Socials row fades in (with its dark shadow) |

Set `introDone = true` at the end. Until then, section scrolling is disabled (`overflow: hidden`) so the visitor cannot scroll mid-intro.

### 12.2 Persistent elements when the section changes

| From → to | Stage reaction |
|---|---|
| Hero → any other | Right curtain slides out right. Marquee slides up and out. Name block fades out. Badge slides from bottom-right to top-left. Socials slide from center to left. Nav reorders (selected item to the top, red, bigger). Lower-right Send button fades in |
| Any other → Hero | Reverse of the above: right curtain slides in, marquee slides down, name block fades in, badge slides to bottom-right, socials slide to center, nav items return to main order with none highlighted |
| Between non-Hero sections | Only the nav reorder. On Certificates the badge text/line switch to "GO TO THE TOP" |
| Anything → Certificates | Same as above, plus the badge switch |

Returning to the Hero does **not** replay the intro. Things just slide or fade back. Items that never leave (left curtain, nav, badge, socials) do nothing extra.

### 12.3 Section entrance animations

Use `whileInView` with `viewport={{ once: true, amount: 0.6 }}` so each plays **once**. Order and timing are in section 11.

### 12.4 Hover and click effects

| Element | Effect |
|---|---|
| Ticket buttons | See 10.2 |
| Nav items | Brighten and small shift (proposal) |
| Skill circles | Scale about 1.06, brighter stroke |
| Socials | Underline + full opacity |
| Carousel arrows | Slight scale |
| About hover labels | List reveals; `<<<` shifts |
| E on the Hero | Photo to 10% (see 11.1) |

### 12.5 Reduced motion (silent)

If the OS setting is on (`useReducedMotion()`): skip the intro movement (simple 0.2s fades), no photo bounce, no marquee or badge rotation, carousel uses a plain crossfade. Everyone else gets the full effects.

---

## 13. Development phases

Per page, always: **Structure → Static design → Animation.** "Done when" is the check before moving on.

### Phase 0: Prep and cleanup
- [ ] Commit the current state: `git add . && git commit -m "snapshot before rebuild"`.
- [ ] `npm uninstall lenis`. - !!! already deleted no need to do so. !!!
- [ ] Delete unused files: `src/App.css`, `src/assets/*`, `public/icons.svg`, old `src/components/Hero.jsx` and `Nav.jsx`.
- [ ] Reset `src/index.css` and `src/App.jsx` to empty shells.
- [ ] Create the folders from section 8.
- [ ] Do the asset tasks from 9.2.
- **Done when:** `npm run dev` shows a plain dark page with no errors and `npm run lint` passes.

### Phase 1: Foundations
- [ ] Tokens in `@theme` (colors, fonts), Google Fonts link in `index.html`.
- [ ] Global CSS: `--u` scale variable, snap rules, page background, selection and focus styles.
- [ ] `StageContext` (activeSection, introDone, modalOpen) and `useActiveSection`.
- [ ] Five empty full-screen sections with ids and a debug outline.
- [ ] `ChalkFilter` + `ChalkText` (test on a sample title).
- [ ] `lib/timing.js`.
- **Done when:** scrolling snaps through five sections, the active section is correct, it works at 1920×1080 and 1366×768, and the chalk title looks right.

### Phase 2: Hero
**2A Structure:** `Curtains`, `Marquee`, `NameBlock`, `NeoTitle` (3 letters), photo, `TicketButton` (two uses), `SocialsBar`, `ScrollBadge` (SVG, rotating), `SideNav` (static order). Data files for socials.
**2B Design:** match Figma at 1920×1024 (place the Figma screenshot over the page to compare). Add the E hover effect. Add the dark shadow behind the socials. Check at the other test sizes.
**2C Animation:** the 2-second intro timeline (12.1).
- **Done when:** the Hero matches Figma, the E hover works with mouse and tap, the intro plays in about 2s, and a reload always restarts it.

### Phase 3: Stage behavior across sections
- [ ] Nav reorder + highlight + click-to-scroll.
- [ ] Badge slide between positions, click-to-next, "GO TO THE TOP" on the last section.
- [ ] Socials slide between center and left.
- [ ] Right curtain, marquee, and name block exit and return.
- [ ] Send a Message! button placement (Hero vs fixed lower-right).
- [ ] Programmatic scroll handling (section 6).
- **Done when:** clicking any nav item or the badge moves through the sections with the right reactions, and going back to the Hero reverses everything without flicker.

### Phase 4: About
Structure (data in `about.js`, hover list component) → design (match Figma) → animation (fade order in 11.2).
- **Done when:** it matches Figma, the hover lists work with mouse and tap, and the fades play once.

### Phase 5: Skills
Structure (`skills.js`, `SkillItem`) → design (circles, icons, levels) → animation (circles then levels).
- **Done when:** all 12 items are in the right positions, links open Google searches in a new tab, and sizes are consistent.

### Phase 6: Projects
Structure (`projects.js` with 7 placeholders, carousel state) → design (card, counter, arrows) → animation (change animation, section fade).
- **Done when:** arrows, keys, and swipe work, the counter is correct, and the shrink-then-slide animation is smooth.

### Phase 7: Certificates
Title, line, placeholder message, empty-state logic, last-section badge behavior.
- **Done when:** the message shows, the badge says "GO TO THE TOP", and clicking it returns to the Hero.

### Phase 8: Contact modal
Structure (`ContactModal`, form, platform rows, copy-to-clipboard) → design → animation (pop, close).
- **Done when:** both buttons open it, X, outside click, and Escape close it, focus is trapped, scroll is locked, and the Discord row shows "Copied!".

### Phase 9: Polish
- [ ] Chalk effect on every big title.
- [ ] Hover and focus states everywhere.
- [ ] Reduced-motion versions of each animation.
- [ ] Favicon, `<title>Neo - Portfolio</title>`, meta description, theme color, Open Graph tags.
- [ ] Alt text, `aria` labels, tab order check.
- **Done when:** a keyboard-only run through the site works and nothing looks unfinished.

### Phase 10: Testing and performance
- [ ] Sizes: 2560×1440, 1920×1080, 1536×864, 1366×768, 1280×720.
- [ ] Browsers: Chrome, Edge, Firefox (Safari if possible).
- [ ] Lighthouse (desktop): Performance 85+, Accessibility 90+, Best Practices 90+.
- [ ] Images optimized, no layout jumps, intro under about 2.2s on a normal connection.
- [ ] Every placeholder from 9.3 is listed and known.

### Phase 11: Small-device screen (LAST)
Only after everything above works.
- [ ] Below about 900px width, render `SmallScreenNotice` **instead of** the stage: name, photo, a short intro, an "Open Resume" link, and the socials. Black and red theme, no complex animation.
- [ ] Do not load the heavy stage code or large images on small screens.
- **Done when:** a phone shows a clean simple page. This is temporary until your mobile design.

### Phase 12: Deploy and final checks
- [ ] Push to GitHub (clear README, tidy commits).
- [ ] Import the repo into Vercel, deploy, open the live link on your phone and a second computer.
- [ ] Create the 1200×630 preview image from the finished Hero, add it as `public/og-image.jpg`, and test the link preview (Facebook Sharing Debugger).
- [ ] Add the live link to the resume.
- [ ] Re-check every external link and the resume PDF.

### After launch (not part of this plan)
- Your mobile design, then build it.
- Real contact form backend.
- Real projects, certificates, and final bio.
- About page: rewrite the bio from the finished resume (wrap key phrases in `**...**` in `data/about.js` to highlight them).
- About page: decide whether to add OJT specifics (start date / availability, required hours, expected graduation, on-site or remote preference). Not decided yet.
- Put the real GitHub profile link in `data/socials.js` (currently a placeholder) and the finished resume at `public/resume.pdf`.

---

## 14. Acceptance checklist (whole site)

- [ ] Matches Figma at 1920×1024.
- [ ] Holds up at 1366×768.
- [ ] Intro about 2s, only on load, always starts at the Hero.
- [ ] Snap scrolling feels natural with a mouse wheel and a touchpad.
- [ ] Nav order and highlight rules are correct on every section.
- [ ] Badge rotates all the time, the line stays still, text and line switch on the last section.
- [ ] E hover works only for E.
- [ ] Modal closes three ways and traps focus.
- [ ] No console errors, lint passes, build passes (`npm run build`).

---

## 15. Deployment notes

- Build: `npm run build`. Preview locally: `npm run preview`.
- Vercel settings: framework Vite, output `dist`.
- Keep `resume.pdf` in `public/` so `/resume.pdf` works.

---

## 16. Open design checks (decide while building)

1. **Overlap risk on the Hero:** the Send a Message! ticket sits under Open Resume (about y740–830) and the scroll badge sits at x1541–1772, y789+. They may overlap. Fix by moving the tickets up about 40px or the badge lower. Check visually.
2. **About hover list:** where the revealed list appears (suggested: slides out to the left of the label). Final lists must match the Skills page.
3. **Carousel counter position:** not in Figma. Suggested under the card, centered.
4. **Ticket details:** notch size, stub content, tilt angle, hover effect are proposals.
5. **SOCIAL CONTACTS:** shows the socials list or opens the modal.
6. **Certificates message** wording.
7. **Gmail link type** (`mailto:` or Gmail compose).
8. **Reds:** four slightly different reds from Figma; merge later if wanted.

---

## Appendix A: Figma references (read only)

File key: `sqYmHJiZuWJgyg6GYHoU4I` (file name `neo-portfolio`)

| Frame | Node ID |
|---|---|
| Desktop - 1 (Hero) | `1:2` |
| Desktop - 2 (About) | `16:102` |
| Desktop - 3 (Skills) | `22:2` |
| Desktop - 4 (Projects) | `25:432` |
| Desktop - 5 (Certificates) | `25:547` |
| Frame 3 (Contact modal) | `25:566` |

Not in Figma, defined here: all animations, hover states, the Send a Message! ticket, the carousel counter, and the small-device screen.

## Appendix B: Copilot prompt templates

**Component task**
> Using `PLAN.md` section 10.1 (Scroll badge) and section 5 (scaling), build `src/components/stage/ScrollBadge.jsx` in React with Tailwind v4 and `motion/react`. Structure only, no animation yet. Use design-pixel sizes with `calc(N * var(--u))`. Do not change other files.

**Design task**
> Style `Hero.jsx` to match the Figma layout described in `PLAN.md` section 11.1 at 1920×1024. Use tokens from section 4. Only change CSS/Tailwind classes, not logic. Add a temporary overlay so I can compare with the Figma screenshot.

**Animation task**
> Add the intro timeline from `PLAN.md` section 12.1 using `motion/react`. Put durations in `lib/timing.js`. Respect `useReducedMotion()`. Do not change layout or styles.

**Rules to paste in every prompt**
> Follow `PLAN.md`. Change only the files I name. No new dependencies without asking. Mark anything unfinished with `// PLACEHOLDER: ...`.
