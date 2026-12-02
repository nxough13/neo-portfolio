// Owner: Claude, see PLAN.md sections 9.4 and 11.5
// The Certificates page has two groups:
//   SKILL_COURSES = skill courses. While a course is not finished it has no certificate: the card shows a lock, "IN PROGRESS"
//                   and a "Course in Progress" label. When you finish it, change that course to
//                       status: 'done', claimedOn: 'December 2, 2026'
//                   and the label becomes "Claimed on: December 2, 2026" (the card shows a check mark and "COMPLETED").
//   OTHER_CERTS   = every other certificate: the publication, the workshop and the seminar / field trip certificates
//                   (NOT skill credentials). Shown in the order written below, 3 per page.
//
// A certificate card has:
//   title      : the full title (the pop-up shows all of it)
//   shortTitle : optional shorter title for the small card only (use it when the full title is too long for the card)
//   kind       : the small red tag on the card ('PUBLICATION', 'WORKSHOP', 'SEMINAR')
//   organizer  : who gave it
//   date       : shown as written (full date, e.g. October 20, 2025)
//   image      : the certificate picture in public/certificates/
//
// To add another certificate: drop the picture in public/certificates/ and add ONE entry below. Pages are made automatically.

// File names in public/certificates contain spaces, so every path goes through encodeURI
const cert = (file) => encodeURI(`/certificates/${file}`)

export const SKILL_COURSES = [
  // PLACEHOLDER: add the course provider (and expected finish date if you want it shown) for both courses
  { id: 'sql', title: 'SQL', status: 'in-progress' },
  { id: 'responsive-web', title: 'Responsive Web Design', status: 'in-progress' },
]

export const OTHER_CERTS = [
  {
    id: 'gmail-mfa-publication',
    title: 'Comparative Analysis on the Security of Gmail Accounts with and without Multifactor Authentication',
    shortTitle: 'Gmail Security With and Without Multifactor Authentication',
    kind: 'PUBLICATION',
    organizer: 'Open Access Journal of Multidisciplinary Research (OAJMR)',
    date: 'October 20, 2025',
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
    id: 'cloud-verse',
    title: 'CLOUD-VERSE: Explore Beyond the Local Machine',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminars',
    date: 'September 7, 2026',
    image: cert('Cloud Verse Certificate of Participation.png'),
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
    id: 'behind-the-screen',
    title: 'Behind the Screen – Data Privacy',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminar',
    date: 'September 14, 2026',
    image: cert('Technological University Certificate of Participation.png'),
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
    id: 'behind-every-connection',
    title: 'Behind Every Connection: Exploring Data Centers, Networking, and Visualization',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminars',
    date: 'September 21, 2026',
    image: cert('Behind Every connection.png'),
  },
  {
    id: 'code-unchained',
    title: 'Code Unchained: Breaking Free in the World of App Development',
    kind: 'SEMINAR',
    organizer: 'TUP Taguig – ICS Field Trips and Seminars',
    date: 'October 14, 2026',
    image: cert('Code Unchained.jpg'),
  },
]
