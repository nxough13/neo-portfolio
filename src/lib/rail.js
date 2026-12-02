// Owner: Claude, see PLAN.md section 11.4 (Projects, "film rail" version)
// The curved film-tape rail the project cards ride on. Everything is in Figma design pixels (1920 x 1024 canvas).
//
// ONE source of truth: a smooth curve through CONTROL points. The three visible card slots are control points, so a
// card sitting in a slot is exactly on the rail. Both the drawn tape and the card positions read from this file.
// To reshape the rail, move the CONTROL points (keep BOTTOM / MAIN / TOP where the cards should sit).

// Everything on the rail is moved left by this much (design px) so the cards use the empty space on the left.
// Change this one number to move the whole group (cards + tape) left or right. 0 = the first Figma position.
// (Projects redesign, Figma "Desktop - 9": positions are the exact Figma ones now, so no shift.)
const SHIFT_LEFT = 0
const sx = (x) => x - SHIFT_LEFT

// Card slots: the CENTRE of each card (from Figma "Desktop - 9": main 836x475 at 652,338; the two small ones sit
// stacked on the right, 358x203 at about x 1554, y 346 (top) and y 596 (bottom)).
export const SLOT = {
  bottom: { x: sx(1733), y: 698 },
  main: { x: sx(1070), y: 575.5 },
  top: { x: sx(1731.5), y: 446.5 },
}

// Control points, in travel order: enters from below the page, passes the bottom slot, loops past the main slot,
// then sweeps right through the top slot and leaves past the right edge.
// New shape: a "C" that opens to the right. It comes in from the right edge, passes the bottom slot, sweeps left to the
// main slot (the far left point of the C), then sweeps back right through the top slot and leaves past the right edge.
const CONTROL = [
  [2150, 790], // 0 starts off the page on the right
  [1930, 730], // 1
  [SLOT.bottom.x, SLOT.bottom.y], // 2 bottom slot
  [1480, 722], // 3 lower arm of the C
  [1250, 695], // 4
  [1110, 640], // 5
  [SLOT.main.x, SLOT.main.y], // 6 main slot (left tip of the C)
  [1115, 510], // 7
  [1250, 452], // 8 upper arm of the C
  [1480, 428], // 9
  [1660, 432], // 10
  [SLOT.top.x, SLOT.top.y], // 11 top slot
  [1900, 470], // 12
  [2010, 495], // 13 leaves the page on the right
  // The rail carries on far to the right, off the page. This is where the entrance "train" waits and comes in from.
  [2200, 530], // 14
  [2420, 570], // 15
  [2640, 610], // 16
  [2860, 650], // 17
  [3080, 690], // 18
  [3300, 730], // 19
  [3520, 770], // 20
  [3740, 810], // 21
  [3960, 850], // 22
]
const BOTTOM_INDEX = 2
const MAIN_INDEX = 6
const TOP_INDEX = 11

const STEPS = 48 // samples between two control points (higher = smoother)

// ---- sample the curve (Catmull-Rom spline) into a polyline with running length ----------------------------------

const point = (i) => CONTROL[Math.max(0, Math.min(CONTROL.length - 1, i))]

function splinePoint(i, t) {
  const p0 = point(i - 1)
  const p1 = point(i)
  const p2 = point(i + 1)
  const p3 = point(i + 2)
  const t2 = t * t
  const t3 = t2 * t
  const calc = (a, b, c, d) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
  return [calc(p0[0], p1[0], p2[0], p3[0]), calc(p0[1], p1[1], p2[1], p3[1])]
}

const xs = []
const ys = []
for (let i = 0; i < CONTROL.length - 1; i += 1) {
  for (let s = 0; s < STEPS; s += 1) {
    const [x, y] = splinePoint(i, s / STEPS)
    xs.push(x)
    ys.push(y)
  }
}
xs.push(CONTROL[CONTROL.length - 1][0])
ys.push(CONTROL[CONTROL.length - 1][1])

const lens = [0]
for (let i = 1; i < xs.length; i += 1) {
  lens.push(lens[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]))
}

export const RAIL_LENGTH = lens[lens.length - 1]

// Distance along the rail (from its start) of the three slots
export const SLOT_LEN = {
  bottom: lens[BOTTOM_INDEX * STEPS],
  main: lens[MAIN_INDEX * STEPS],
  top: lens[TOP_INDEX * STEPS],
}

// Average distance between two neighbouring slots. The sprocket pattern moves this far per card step.
export const SLOT_STEP = (SLOT_LEN.top - SLOT_LEN.bottom) / 2

/** The point that is `len` away from the start of the rail (clamped to the rail). */
export function pointAtLength(len) {
  const l = Math.max(0, Math.min(RAIL_LENGTH, len))
  let lo = 0
  let hi = lens.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (lens[mid] <= l) lo = mid
    else hi = mid
  }
  const span = lens[hi] - lens[lo] || 1
  const k = (l - lens[lo]) / span
  return { x: xs[lo] + (xs[hi] - xs[lo]) * k, y: ys[lo] + (ys[hi] - ys[lo]) * k }
}

/**
 * Where a card sits on the rail, from its "slot number" r:
 *   r = -1 bottom slot, 0 main slot, +1 top slot. Fractions in between are cards that are on the move.
 *   Beyond +-1 the card carries on along the rail (it is already invisible by then).
 */
export function slotLength(r) {
  const { bottom, main, top } = SLOT_LEN
  if (r <= -1) return bottom + (r + 1) * (main - bottom)
  if (r < 0) return main + r * (main - bottom)
  if (r <= 1) return main + r * (top - main)
  return top + (r - 1) * (top - main)
}

export const slotPoint = (r) => pointAtLength(slotLength(r))

/**
 * Turns the list position `p` into the position the cards and tape actually SLIDE to. Inside each whole step the
 * sliding only happens between `startAt` and `endAt` (fractions 0 to 1), so the cards first change size, then slide,
 * then settle. At whole numbers it returns the same number.
 */
export function stepProgress(p, startAt, endAt) {
  const base = Math.floor(p)
  const t = Math.min(1, Math.max(0, (p - base - startAt) / (endAt - startAt)))
  return base + t * t * (3 - 2 * t)
}

// ---- SVG paths for drawing the tape --------------------------------------------------------------------------------

const fmt = (n) => n.toFixed(1)

/** Path "d" for the centre line (offset = 0) or a line `offset` design px to the side of it (for the sprocket holes). */
export function railPath(offset = 0) {
  let d = ''
  for (let i = 0; i < xs.length; i += 1) {
    let x = xs[i]
    let y = ys[i]
    if (offset !== 0) {
      const a = Math.max(0, i - 1)
      const b = Math.min(xs.length - 1, i + 1)
      const tx = xs[b] - xs[a]
      const ty = ys[b] - ys[a]
      const len = Math.hypot(tx, ty) || 1
      x += (-ty / len) * offset
      y += (tx / len) * offset
    }
    d += `${i === 0 ? 'M' : 'L'}${fmt(x)} ${fmt(y)}`
  }
  return d
}
