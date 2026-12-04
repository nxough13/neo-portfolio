<div align="center">

<img src="public/favicon.svg" width="72" alt="N" />

# N E O &nbsp;·&nbsp; P O R T F O L I O

**🎟️ Deployed link : [https://neobagon.vercel.app](https://neobagon.vercel.app)**

![JOHN NEO BAGON](https://img.shields.io/badge/JOHN_NEO_BAGON-DE0919?style=for-the-badge&labelColor=0A0505)
![JOHN NEO BAGON](https://img.shields.io/badge/JOHN_NEO_BAGON-0A0505?style=for-the-badge&labelColor=DE0919)
![JOHN NEO BAGON](https://img.shields.io/badge/JOHN_NEO_BAGON-DE0919?style=for-the-badge&labelColor=0A0505)

![React](https://img.shields.io/badge/React_19-0A0505?style=flat-square&logo=react&logoColor=DE0919)
![Vite](https://img.shields.io/badge/Vite-0A0505?style=flat-square&logo=vite&logoColor=DE0919)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-0A0505?style=flat-square&logo=tailwindcss&logoColor=DE0919)
![Motion](https://img.shields.io/badge/Motion-0A0505?style=flat-square&logo=framer&logoColor=DE0919)
![Vercel](https://img.shields.io/badge/Vercel-0A0505?style=flat-square&logo=vercel&logoColor=DE0919)

<br />

<img src="public/og-image.jpg" alt="Opening night: the portfolio hero" width="820" />

<br />

*The curtains open. The show is about to begin.*

</div>

<br />

```text
╔══════════════════════════════════════════════════════╗
║  ★  O P E N I N G   N I G H T   ★                    ║
║ ──────────────────────────────────────────────────── ║
║   JOHN NEO P. BAGON                                  ║
║   Aspiring Web Developer  |  IT Student              ║
║                                                      ║
║   ADMIT ONE  ·  ONE STAGE  ·  FIVE ACTS              ║
╚══════════════════════════════════════════════════════╝
```

## 🎬 About the project

My personal portfolio, built as a theater stage: a plain black backdrop, red velvet curtains, a spotlight, and everything you click is either a **ticket** or a **film strip**. It is a single scrollable page where each section is one full screen, and a fixed "stage layer" (curtains, marquee, side nav, socials, scroll badge) stays put while the content changes.

I designed every screen in Figma first, then built the code to match it.

&nbsp;

## 🎞️ The five acts

```text
▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯
```

| Act | Section | What's on stage |
| :-: | :-- | :-- |
| **I** | **Hero** | Curtain-opening intro, giant **NEO** lettering, my photo, "Open Resume" ticket |
| **II** | **About** | Name header, bio, hover lists (school, tools, languages, hobbies), ticket-style school and location boxes, OJT availability |
| **III** | **Skills** | Three theater tickets on a gold film strip. Click one and it rides back in as a pop-up ticket |
| **IV** | **Projects** | Rotating film-reel style list: one main project, smaller tilted previews, and a "Now Showing" cinema-screen pop-up |
| **V** | **Certificates** | Skill-course certificates and "Other Certificates", shown as cards |

```text
▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯
```

&nbsp;

## 🎟️ Components we used

```text
┌──────────────────────────────────────────────────────┐
│  TICKETS      ·  STRIPS      ·  CHALK      ·  CURTAIN │
└──────────────────────────────────────────────────────┘
```

| Component | Where | Description |
| :-- | :-- | :-- |
| 🎟️ **Tickets** | `ui/TicketButton`, `stage/SendMessageButton`, `skills/SkillTicket` | Slightly tilted SVG tickets for "Open Resume" and "Send a Message!", plus the three skill tickets |
| 🎞️ **Film strips** | `skills/SkillsRail`, `sections/FilmBorder` | The gold strip the skill tickets slide along and the strip the project cards follow |
| 📰 **Marquee strip** | `stage/Marquee` | The red looping strip across the top, alternating Playfair Display and Style Script |
| ✍️ **Chalk text** | `ui/ChalkText`, `ui/ChalkFilter` | Chalk-edged titles using an SVG filter, plus the chalk "pick a skill" hint |
| 🎭 **Curtains** | `stage/Curtains` | Red velvet curtains that slide in as the 2-second intro |
| 🔴 **Scroll badge** | `stage/ScrollBadge` | Circular rotating SVG badge that points to the next section, with a matching "scroll up" one on inner pages |
| 🧭 **Side nav** | `stage/SideNav` | Fixed list where the active section moves to the top and turns red |
| 🪟 **Modals** | `modal/*`, `skills/SkillModal` | Contact form, project "Now Showing" screen, and the pop-up skill tickets |

&nbsp;

## 🛠️ Built with

| | |
| :-- | :-- |
| **Framework** | React 19 + Vite |
| **Styling** | Tailwind CSS 4 (design tokens in `src/index.css`) |
| **Animation** | Motion |
| **Scrolling** | Native scroll snapping (one section per screen) |
| **Fonts** | Instrument Serif, IBM Plex Mono, Days One, Playfair Display, Style Script, Abel, Inter |
| **Design** | Figma |
| **Hosting** | Vercel |

**Palette**

| Stage | Marquee red | Active red | Label red |
| :-: | :-: | :-: | :-: |
| `#0A0505` | `#DE0919` | `#E71010` | `#F80707` |

&nbsp;

## 🚀 Run it locally

```bash
# clone
git clone https://github.com/nxough13/neo-portfolio.git
cd neo-portfolio

# install and start the dev server
npm install
npm run dev
```

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

&nbsp;

## 📁 Project structure

```text
neo-portfolio/
├── public/                 images, curtains, skill icons, film strip, certificates
├── src/
│   ├── components/
│   │   ├── stage/          fixed layer: curtains, marquee, side nav, socials, scroll badge
│   │   ├── sections/       Hero, About, Skills, Projects, Certificates
│   │   ├── skills/         tickets, strip, skill pop-ups
│   │   ├── modal/          contact and project modals
│   │   └── ui/             tickets, chalk text, shared pieces
│   ├── data/               about, skills, projects, certificates, socials
│   ├── hooks/              active section, intro, mobile check
│   ├── lib/                timing, units, scroll helpers
│   ├── mobile/             separate phone layout (screens up to 900px)
│   └── index.css           tokens and global styles
├── PLAN.md                 the full build plan
└── index.html
```

> 📱 On screens up to 900px wide the site switches to a separate mobile layout in `src/mobile/`.

&nbsp;

## 📬 Let's connect

[![GitHub](https://img.shields.io/badge/GitHub-nxough13-0A0505?style=for-the-badge&logo=github&logoColor=DE0919)](https://github.com/nxough13)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-jneough07-0A0505?style=for-the-badge&logo=linkedin&logoColor=DE0919)](https://www.linkedin.com/in/jneough07/)

<br />

<div align="center">

```text
▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯▮▯
```

![JOHN NEO BAGON](https://img.shields.io/badge/JOHN_NEO_BAGON-DE0919?style=for-the-badge&labelColor=0A0505)
![JOHN NEO BAGON](https://img.shields.io/badge/JOHN_NEO_BAGON-0A0505?style=for-the-badge&labelColor=DE0919)
![JOHN NEO BAGON](https://img.shields.io/badge/JOHN_NEO_BAGON-DE0919?style=for-the-badge&labelColor=0A0505)

**🎟️ Deployed link : [https://neobagon.vercel.app](https://neobagon.vercel.app)**

*Thank you for coming to the show.*

</div>
