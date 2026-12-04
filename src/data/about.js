// Owner: Claude, see PLAN.md sections 9.4 and 11.2
// Everything the About section shows. Edit the text here, not in About.jsx.
// The lists must match the Skills page (PLAN.md 9.3 #6), so only things shown there are listed.

import { SKILL_TICKETS } from './skills'

export const ABOUT = {
  age: 21,
  firstName: 'JOHN NEO',
  middleName: 'PACHECO',
  lastName: 'BAGON',

  // PLACEHOLDER: final bio, to be rewritten from the finished resume.
  // Wrap a phrase in **double asterisks** to highlight it (drawn in red, see .about-key in index.css).
  bio: "Hello World! **Neo** here, a BSIT Student who wants to pursue **Game and Web Development**, and in the future - a Machine Learning Engineer since AI + your App is a great combination. In my College experience I worked mostly on software development - both frontend and backend, and using different languages, tools and frameworks based on our curriculum. My manual coding is at a beginner-to-intermediate level, so I use **AI tools** to build faster while I keep strengthening it. Now I'm trying to **learn Python's syntax**, learn more creative frontend designs, and rank up my skills.",

  school: 'BSIT, TUP - Taguig Campus',
  schoolFull: 'Technological University of the Philippines - Taguig', // shown when the school ticket is hovered / tapped
  schoolUrl: 'https://www.google.com/search?q=' + encodeURIComponent('Technological university of the philippines - taguig'),
  location: 'Taguig City, Philippines',
  locationUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Taguig City'),
}

// The hover labels on the right. `top` is the Figma y position (design pixels).
// SOCIAL CONTACTS has no list here: it shows the socials row (see About.jsx).
// LANGUAGES and TOOLS are read from the Skills page (data/skills.js), so they stay in sync on their own, and clicking a
// name there jumps to that skill on the Skills page. Only LANGUAGES is typed by hand: everything else on the Technical
// ticket (React, Node.js, MongoDB...) and every Tools & Design skill goes under TOOLS.
const LANGUAGE_NAMES = ['HTML', 'CSS', 'JavaScript', 'Python', 'C++', 'PHP', 'SQL']
// LANGUAGES is shown in labelled rows too (same look as TOOLS). Every name here must also be in LANGUAGE_NAMES.
const LANGUAGE_ROWS = [
  { label: 'WEB', items: ['HTML', 'CSS', 'JavaScript'] },
  { label: 'PROGRAMMING', items: ['Python', 'C++', 'PHP'] },
  { label: 'DATABASE', items: ['SQL'] },
]
// OJT DETAILS: edit the text here. One string per row item, so a row stays on one line.
const OJT_ROWS = [
  { label: 'STATUS', items: ['Looking for OJT (Internship)'] },
  { label: 'START', items: ['January 2027'] },
  { label: 'HOURS', items: ['500 hours'] },
  { label: 'SETUP', items: ['Onsite only'] },
  { label: 'AREAS', items: ['Taguig, Makati, Pasig, and nearby areas'] },
]
const namesOf = (ticketId) => {
  const ticket = SKILL_TICKETS.find((t) => t.id === ticketId)
  return [...(ticket?.groups ?? []).flatMap((g) => g.items), ...(ticket?.other ?? [])].map((item) => item.name)
}
const TOOL_NAMES = [
  ...namesOf('tools'),
  ...namesOf('technical').filter((name) => !LANGUAGE_NAMES.includes(name)),
]

// TOOLS is shown in labelled rows so it is easy to scan. Put a skill under the row it belongs to; any skill added to the
// Skills page that is not listed here still shows up, in a last OTHER row.
const TOOL_ROWS = [
  { label: 'DESIGN', items: ['Figma', 'Canva', 'CapCut', 'GitHub', 'Excel'] },
  { label: 'FRONT-END', items: ['React', 'TypeScript', 'Vite', 'jQuery', 'Tailwind CSS', 'Redux'] },
  { label: 'BACK-END', items: ['Node.js', 'Express', 'Flask', 'FastAPI'] },
  { label: 'DATABASE', items: ['MongoDB', 'MySQL'] },
  { label: 'CLOUD', items: ['Firebase', 'Cloudinary'] },
  { label: 'PAYMENTS & AI', items: ['PayMongo', 'YOLOv8'] },
  { label: 'MOBILE', items: ['React Native', 'Expo'] },
]
const placed = TOOL_ROWS.flatMap((row) => row.items)
const leftOver = TOOL_NAMES.filter((name) => !placed.includes(name))
const TOOL_GROUPS = (leftOver.length ? [...TOOL_ROWS, { label: 'OTHER', items: leftOver }] : TOOL_ROWS)
  .map((row) => ({ ...row, items: row.items.filter((name) => TOOL_NAMES.includes(name)) })) // drop names removed from the Skills page
  .filter((row) => row.items.length > 0)

export const ABOUT_LISTS = [
  {
    id: 'hobbies',
    label: 'HOBBIES',
    top: 406,
    items: ['Games', 'Anime', 'Music'], // plain list of the names (the layout below is what is drawn)
    // `outline` is drawn as typed: a string is one line, { label, items } is a line with a bulleted list under it
    outline: [{ label: 'Games:', items: ['Dota 2', 'Genshin', 'Valorant'] }, 'Anime', 'Music'],
  },
  {
    id: 'tools',
    label: 'TOOLS',
    top: 466,
    items: TOOL_NAMES,
    groups: TOOL_GROUPS, // when present, About.jsx draws the labelled rows instead of one wrapping line
  },
  {
    id: 'languages',
    label: 'LANGUAGES',
    top: 526,
    items: LANGUAGE_NAMES,
    groups: LANGUAGE_ROWS,
  },
  {
    id: 'ojt',
    label: 'OJT DETAILS',
    top: 583,
    items: OJT_ROWS.flatMap((row) => row.items),
    groups: OJT_ROWS, // labelled rows, same look as TOOLS and LANGUAGES (plain text, nothing here links to the Skills page)
  },
]

// VIEW RESUME sits under the three hover lists above. If you add or remove a list, move this up or down by 60 and
// change the red line's height in About.jsx by the same amount. It is a plain link (no list): it opens the resume in a new tab.
export const RESUME_TOP = 643
// Your resume lives in public/certificates/. The Hero's OPEN RESUME ticket and the About page's VIEW RESUME link both read this one value.
// The file name has no spaces, so no encoding is needed. If you ever replace the PDF, keep this exact file name (or change it here).
export const RESUME_URL = '/certificates/Resume_John_Neo_Bagon.pdf'
