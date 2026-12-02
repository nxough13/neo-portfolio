// Skills redesign data. Keep the categories and icons here rather than in the UI components.
// The soft-skill notes are drafts; replace them with real examples later.

import { PROJECTS } from './projects'

// The titles of the projects that use a tool, read straight from data/projects.js (the `tools` lists), so the two never drift apart.
// A note in brackets is ignored, so "Firebase (FCM)" counts as "Firebase".
const toolKey = (name) => name.replace(/\s*\(.*?\)\s*/g, '').trim().toLowerCase()
export function projectsUsing(name) {
  return PROJECTS.filter((project) => project.tools?.some((tool) => toolKey(tool) === toolKey(name))).map((project) => project.title)
}

// Same skill? (ignores capital letters and spaces at the ends)
export const sameSkill = (a, b) => Boolean(a && b) && a.trim().toLowerCase() === b.trim().toLowerCase()

// Where does a skill live on the Skills page? Used by the About page hover lists, which jump straight to it.
// Returns { ticketIndex, other } (other = it is in the "Other Technical Skills" view), or null if it is not listed.
export function findSkill(name) {
  for (const [ticketIndex, ticket] of SKILL_TICKETS.entries()) {
    if (ticket.groups?.some((group) => group.items.some((item) => sameSkill(item.name, name)))) return { ticketIndex, other: false }
    if (ticket.other?.some((item) => sameSkill(item.name, name))) return { ticketIndex, other: true }
  }
  return null
}

export const SKILL_TICKETS = [
  {
    id: 'technical',
    number: '01',
    title: ['Technical', 'Skills'],
    // One group (one label), shown as two rows of four. Ordered by level: Adept, Used, Basic, Learning.
    // The level notes (Comfortable using it, Built projects with it, ...) live in components/skills/SkillChip.jsx and show on hover.
    groups: [
      {
        label: 'LANGUAGES & FRAMEWORKS',
        items: [
          { name: 'HTML', level: 'Adept', icon: '/skills/html.webp' },
          { name: 'CSS', level: 'Adept', icon: '/skills/css.webp' },
          { name: 'SQL', level: 'Adept', icon: '/skills/sql.webp' },
          { name: 'JavaScript', level: 'Used', icon: '/skills/javascript.webp' },
          { name: 'React', level: 'Used', icon: '/skills/react.webp' },
          { name: 'Node.js', level: 'Used', icon: '/skills/nodejs.svg' },
          { name: 'C++', level: 'Basic', icon: '/skills/cpp.webp' },
          { name: 'Python', level: 'Learning', icon: '/skills/python.webp' },
        ],
      },
    ],
    // The "Other Technical Skills" view: everything used in the projects that is not in the groups above. Text only, all "Used".
    // Add a name here and it shows up in the pop-up on its own.
    other: [
      'Express',
      'MongoDB',
      'MySQL',
      'jQuery',
      'Flask',
      'FastAPI',
      'TypeScript',
      'Vite',
      'PayMongo',
      'YOLOv8',
      'Tailwind CSS',
      'React Native',
      'Expo',
      'Redux',
      'Firebase',
      'Cloudinary',
    ].map((name) => ({ name, level: 'Used' })),
  },
  {
    id: 'tools',
    number: '02',
    title: ['Tools &', 'Design'],
    groups: [
      {
        label: 'DESIGN',
        items: [
          { name: 'Figma', level: 'Adept', icon: '/skills/figma.webp' },
          { name: 'Canva', level: 'Adept', icon: '/skills/canva.webp' },
          { name: 'CapCut', level: 'Adept', icon: '/skills/capcut.webp', invertIcon: true },
        ],
      },
      {
        label: 'WORK TOOLS',
        items: [
          { name: 'GitHub', level: 'Adept', icon: '/skills/github.webp', invertIcon: true },
          { name: 'Excel', level: 'Adept', icon: '/skills/excel.webp' },
        ],
      },
    ],
  },
  {
    id: 'soft',
    number: '03',
    title: ['Soft', 'Skills'],
    cards: [
      {
        title: 'Willing to Learn',
        note: 'Eager to learn, to be taught and trained on something new to me and explore areas out of my comfort zone.',
        // PLACEHOLDER: replace with a real example from the user.
      },
      {
        title: 'Resourcefulness',
        note: 'Tries to look at every sources as much as possible, knows who to ask, and pieces together the information to learn.',
        // PLACEHOLDER: replace with a real example from the user.
      },
      {
        title: 'Attention to Detail',
        note: 'Catch misconfigurations, small typos, or minimal errors before committing and causing gaps.',
        // PLACEHOLDER: replace with a real example from the user.
      },
      {
        title: 'Patience',
        note: 'Calm and helpful when assisting frustrated users or troubleshooting system errors.',
        // PLACEHOLDER: replace with a real example from the user.
      },
    ],
  },
]

export function getSkillTicketCount(ticket) {
  const groupedSkillCount = (ticket.groups ?? []).reduce((total, group) => total + group.items.length, 0)
  return groupedSkillCount + (ticket.cards?.length ?? 0)
}

// Approximate geometry measured from public/ticket-skills.png, in fractions of the full image dimensions.
// Approximate safe text area from the real ticket image; keep labels off the stub.
export const TICKET_GEOMETRY = {
  safeArea: { left: 0.16, top: 0.22, width: 0.62, height: 0.54 },
  perforationX: 0.813,
  stub: { left: 0.82, width: 0.15 },
  notches: [
    { x: 0.813, y: 0.05 },
    { x: 0.813, y: 0.95 },
  ],
}
