// Owner: Claude, see PLAN.md sections 9.4 and 11.5
// The Certificates page has two groups:
//   SKILL_COURSES = skill courses (finished ones show a check mark, "COMPLETED" and "Claimed on: <date>").
//                   A course that is not finished yet has no certificate: use status: 'in-progress' and drop image / claimedOn.
//   OTHER_CERTS   = every other certificate: the publication, the career session and the seminar / field trip certificates
//                   (NOT skill credentials). Shown in the order written below, 3 per page.
//
// A certificate has:
//   title      : the full title (the pop-up shows all of it)
//   shortTitle : optional shorter title for the small card only (use it when the full title is too long for the card)
//   kind       : the small red tag ('COURSE', 'PUBLICATION', 'WORKSHOP', 'SEMINAR')
//   organizer  : who gave it
//   date       : shown as written (full date, e.g. October 20, 2025)
//   note       : optional extra line shown only in the big viewer (e.g. a certificate code)
//   image      : the certificate picture in public/certificates/
//
// To add another certificate: drop the picture in public/certificates/ and add ONE entry below. Pages are made automatically.

// File names in public/certificates contain spaces, so every path goes through encodeURI
const cert = (file) => encodeURI(`/certificates/${file}`)

// Small WebP preview of a certificate picture (made by `npm run previews`, saved in public/certificates/previews/).
// The small cards use the preview; the big viewer keeps the original `image`.
const previewOf = (image) => image?.replace(/^\/certificates\//, '/certificates/previews/').replace(/\.[^./]+$/, '.webp')
const withPreview = (list) => list.map((item) => ({ ...item, preview: previewOf(item.image) }))

// onError handler for a preview <img>: if the preview file is missing, show the original instead (once)
export const fallbackTo = (src) => (event) => {
  const img = event.currentTarget
  if (img.dataset.fellBack) return
  img.dataset.fellBack = '1'
  img.src = src
}

const COURSES = [
  {
    id: 'sql',
    title: 'SQL and Relational Databases 101 (DB0101EN)',
    shortTitle: 'SQL and Relational Databases 101',
    kind: 'COURSE',
    organizer: 'IBM Skills Network, through Cognitive Class',
    status: 'done',
    claimedOn: 'December 2, 2026',
    date: 'December 2, 2026',
    image: cert('IBM Skills Network DB0101EN Certificate _ Cognitive Class__John_Neo_Bagon_page-0001.jpg'),
  },
  {
    id: 'web-design-basics',
    title: 'Web Designing Basics',
    kind: 'COURSE',
    organizer: 'Simplilearn SkillUP',
    status: 'done',
    claimedOn: 'December 2, 2026',
    date: 'December 2, 2026',
    note: 'Certificate code: 11112513',
    image: cert('Web_Design_Basics_John_Neo_Bagon.jpg'),
  },
]

const OTHERS = [
  {
    id: 'gmail-mfa-publication',
    title: 'Comparative Analysis on the Security of Gmail Accounts with and without Multifactor Authentication',
    shortTitle: 'Gmail Security With and Without Multifactor Authentication',
    kind: 'PUBLICATION',
    organizer: 'Open Access Journal of Multidisciplinary Research (OAJMR)',
    date: 'October 20, 2025',
    note: 'Peer-reviewed journal, Volume 1, Issue 7',
    image: cert('cert of Publication.png'),
  },
  {
    id: 'marketing-me-live',
    title: 'Marketing ME Live at Technological University of the Philippines – Taguig',
    kind: 'WORKSHOP',
    organizer: 'Jobs180.com',
    date: 'August 25, 2026',
    image: cert('Marketing ME LIVE.png'),
  },
  {
    id: 'blockchain-basics',
    title: 'The Trust Protocol: Understanding the Blockchain Basics',
    kind: 'SEMINAR',
    organizer: 'Manila Technician Institute Computer Society (MTICS) – TUP Taguig',
    date: 'March 6, 2026',
    image: cert('Blockchain Basics.png'),
  },
  {
    id: 'blocks-to-world',
    title: 'From Blocks to World: Building Beyond Imagination Through Game Development',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminar',
    date: 'October 12, 2026',
    image: cert('Ornate Green and Gold Participation Certificate.png'),
  },
  {
    id: 'beyond-connectivity',
    title: 'Beyond Connectivity: Empowering Smart Technologies Through IoT, 5G and Edge',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trip and Seminars',
    date: 'October 5, 2026',
    image: cert('TUP ICS Certificate of Participation.png'),
  },
  {
    id: 'cloud-verse',
    title: 'CLOUD-VERSE: Explore Beyond the Local Machine',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminars',
    date: 'September 7, 2026',
    image: cert('Cloud Verse Certificate of Participation.png'),
  },
  {
    id: 'behind-the-screen',
    title: 'Tech Talk 4.0: Behind the Screen – Data Privacy',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS (College of Engineering Technology)',
    date: 'September 14, 2026',
    image: cert('Technological University Certificate of Participation.png'),
  },
  {
    id: 'code-unchained',
    title: 'Code Unchained: Breaking Free in the World of App Development',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminars',
    date: 'October 14, 2026',
    image: cert('Code Unchained.png'),
  },
  {
    id: 'behind-every-connection',
    title: 'Behind Every Connection: Exploring Data Centers, Networking, and Visualization (Techtalk 4.0)',
    shortTitle: 'Behind Every Connection: Data Centers, Networking, and Visualization',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Fieldtrips and Seminars',
    date: 'September 21, 2026',
    image: cert('Behind Every connection.png'),
  },
]

export const SKILL_COURSES = withPreview(COURSES)
export const OTHER_CERTS = withPreview(OTHERS)
