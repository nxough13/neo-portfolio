// Owner: Claude
// Makes the small WebP previews for the Certificates page.
//   input : every .png / .jpg / .jpeg in public/certificates/   (the originals are NOT touched, the viewer still uses them)
//   output: public/certificates/previews/<same name>.webp       (640 px wide, quality 80)
// The site picks the preview for the small cards and falls back to the original if a preview is missing (src/data/certificates.js).
//
// Run it once, and again whenever you add a certificate:
//   npm install --save-dev sharp
//   npm run previews
//
// To compare quality: open one big certificate (3 MB ones are the best test) next to its preview and check the smallest
// text and the signatures. If they look too soft, raise QUALITY below (or set LOSSLESS = true, bigger files).

import { mkdir, readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const WIDTH = 640 // shown at about 250 design px, so 640 stays sharp on retina screens
const QUALITY = 80
const LOSSLESS = false

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const inDir = path.join(root, 'public', 'certificates')
const outDir = path.join(inDir, 'previews')

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`

await mkdir(outDir, { recursive: true })

const files = (await readdir(inDir)).filter((name) => /\.(png|jpe?g)$/i.test(name))
let before = 0
let after = 0

for (const name of files) {
  const src = path.join(inDir, name)
  const out = path.join(outDir, `${name.replace(/\.[^.]+$/, '')}.webp`)
  await sharp(src)
    .resize({ width: WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY, lossless: LOSSLESS, effort: 5 })
    .toFile(out)
  const [a, b] = [(await stat(src)).size, (await stat(out)).size]
  before += a
  after += b
  console.log(`${name}\n   ${kb(a)}  ->  ${kb(b)}`)
}

console.log(`\n${files.length} previews made in public/certificates/previews/  (${kb(before)} of originals -> ${kb(after)})`)
