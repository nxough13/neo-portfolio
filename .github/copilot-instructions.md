# Copilot instructions: Neo Portfolio

Read this file first, then `PLAN.md` (project root). `PLAN.md` is the source of truth for how the site looks, behaves, and is built. If this file and `PLAN.md` disagree, ask the user.

## What this project is

A personal portfolio website for **John Neo P. Bagon** (goes by Neo), a 4th-year BSIT student applying for OJT in web development / tech support. It will be sent to recruiters, so it must be clean, fast, and never look broken.

- ONE scrollable desktop page: Hero (main) → About → Skills → Projects → Certificates.
- Theme: a theatre stage. Black background, red velvet curtains, white lettering. **No gold, no glows, no light rays.**
- Designed in Figma at **1920×1024**. The Figma file is read-only reference (file key in `PLAN.md` Appendix A). Never edit it.
- The user reads code well but does not memorize syntax. Keep code simple and comment it in plain language.

## Stack

- Vite + React (JavaScript, no TypeScript), Tailwind CSS v4 (`@tailwindcss/vite`, tokens in `@theme` inside `src/index.css`, **no `tailwind.config.js`**).
- Animations: the `motion` package. Import from `motion/react`.
- No router, no backend, no state library (React context only).
- `lenis` is being removed. Do not use smooth-scroll libraries; the page uses native scroll snapping.
- Commands: `npm run dev`, `npm run lint`, `npm run build`. Lint and build must pass before you say a task is done.

## Hard rules

1. **Only change the files the user names.** If another file needs a change, say so and ask first.
2. **No new dependencies** without asking.
3. **Sizes use the scale variable:** `--u` = one Figma pixel (`calc(N * var(--u))`). Do not use raw `px` or `vh` for layout and fonts (minimum font size 12px). See `PLAN.md` section 5.
4. **Native scroll snapping only.** No scroll hijacking, no wheel handlers, no smooth-scroll libraries.
5. **Never edit Figma, and never delete anything that is not on the user's task list.**
6. Mark anything unfinished or fake with `// PLACEHOLDER: <what it needs>` so it can be found by searching `PLACEHOLDER`.
7. **Skip anything the plan says was removed:** WhatsApp (everywhere), the gold lighting, the old hero buttons ("Who's Neo?", "View Resume" in the old hero), Lenis.
8. Respect `prefers-reduced-motion` (see `PLAN.md` 12.5). Keep buttons as real `<button>`/`<a>` with focus styles and labels.
9. Colors and fonts come from the tokens in `PLAN.md` section 4. Do not invent new ones.
10. Keep components small, one per file, PascalCase file names, functional components with hooks.

## Who writes what (hybrid workflow)

The user is building this with two assistants:

- **Claude** (in the claude.ai chat, with access to this folder) writes the complex, plan-critical code: scroll/snap and active-section logic, the stage layer (side nav reorder, scroll badge, socials slide, curtains, marquee), the SVG badge and ticket, the intro timeline, the E-hover effect, the carousel, the modal, and the chalk filter.
- **Copilot (you)** handles mechanical work: cleanup and deleting listed files, running terminal commands, resizing/converting images, filling data files, fixing lint/build errors, and small spacing/color tweaks.

Rules for this split:
- Files written by Claude start with the header comment `// Owner: Claude, see PLAN.md`. **Before changing one of those files beyond a small bug fix, ask the user.** Do not rewrite or "simplify" them.
- Only one assistant edits a file at a time.
- After a task, give a short summary: what changed, which files, and the commands to run to check it.

## Folder structure (target)

```
src/
  main.jsx  App.jsx  index.css
  context/StageContext.jsx
  hooks/  lib/  data/
  components/stage/   (Curtains, Marquee, NameBlock, SideNav, ScrollBadge, SocialsBar, SendMessageButton)
  components/ui/      (TicketButton, ChalkText, ChalkFilter, SectionTitle)
  components/sections/ (Hero, About, Skills, Projects, Certificates)
  components/modal/   (ContactModal)
public/               all images
```

Full details: `PLAN.md` section 8.

## Asset paths (final, overrides PLAN.md 9.1 where different)

- Skill icons: `public/skills/<name>.webp`, 200×200 (names: `canva`, `excel`, `html`, `cpp`, `capcut`, `github`, `css`, `react`, `figma`, `sql`, `javascript`, `python`).
- Photo: `public/neo.webp`. Curtains: `public/left-curtain.webp`, `public/right-curtain.webp` (only convert if they look identical).
- Background: `public/page-bg.jpg` (stays as is).
- Original files are kept in `assets-original/` at the project root (not inside `public/`), never deleted.
- **`canva.png` is missing from `public/`.** The user must export it from Figma. Do not invent an icon.

## Current phase and status

Update this section as work progresses.

- [ ] **Phase 0: Prep and cleanup** (Copilot). Current task.
- [ ] Phase 1: Foundations (Claude)
- [ ] Phases 2 to 12: see `PLAN.md` section 13

### Phase 0 task list (Copilot)

1. Make a Git snapshot first: `git add . && git commit -m "snapshot before rebuild"`.
2. `npm uninstall lenis`.
3. Delete only these: `src/App.css`, everything inside `src/assets/`, `public/icons.svg`, `src/components/Hero.jsx`, `src/components/Nav.jsx`.
4. Reset `src/index.css` to only `@import "tailwindcss";` plus `body { margin: 0; background: #0a0505; }`.
5. Reset `src/App.jsx` to a minimal component that renders an empty `<main />`. Make sure `src/main.jsx` still imports `./index.css` and does not import anything deleted.
6. Create the empty folders from the structure above (`context`, `hooks`, `lib`, `data`, `components/stage`, `components/ui`, `components/sections`, `components/modal`). Add a `.gitkeep` file in each so Git keeps them.
7. Images: move originals to `assets-original/`, then create the optimized versions at the paths in "Asset paths" above. Skip `canva` (missing). Tell the user which files were converted and the before/after sizes.
8. Replace `public/favicon.svg` with a black rounded square containing a red (`#e71010`) serif letter N.
9. Run `npm run lint` and `npm run build`; fix any errors caused by the cleanup only.
10. Report back with a summary. **Do not start Phase 1.**

**Done when:** `npm run dev` shows a plain dark page with no errors, and lint and build pass.
