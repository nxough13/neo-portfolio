// Owner: Claude, see PLAN.md section 11.4 (Projects, "film rail" version)
// The Projects section. Layout matches Figma frame "Desktop - 6" (node 71:2), positions in design pixels.
//
// - Project covers ride on a curved red film-tape rail (lib/rail.js). Three are visible: the MAIN one (big, full
//   opacity), and two small dim ones (one top-right, one below).
// - Click the small one BELOW: the list turns clockwise (main shrinks and slides up to the top slot, the one below
//   grows into the main slot). Click the small one at the TOP: it turns the other way.
// - Click the MAIN one: the pop-up opens (ProjectModal). Arrow Left / Right also turn the list.
// - ONE number (`progress`, the list position) drives everything: card positions, sizes, opacity AND the sprocket
//   holes of the tape, so the tape always moves together with the cards. It is a MotionValue, so nothing re-renders
//   while it animates (the DOM is updated directly).
//
// Entrance, plays once when the section first comes into view, after the stage has finished its own movements:
//   1) title + red line  ->  2) the film forms along the rail, starting from its top-right end  ->  3) the project
//   cards ride in along it like a TRAIN (all small), and the main card grows when they have arrived.
//   Timings: PROJECTS (railDraw, trainDelay, enterDuration, enterFrom) in lib/timing.js.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'motion/react'
import Section from '../ui/Section'
import ChalkText from '../ui/ChalkText'
import ProjectModal from '../modal/ProjectModal'
import ProjectCover from './ProjectCover'
import { useStage } from '../../context/StageContext'
import { PROJECTS as PROJECT_LIST } from '../../data/projects'
import { pointAtLength, RAIL_LENGTH, SLOT, slotLength, slotPoint, SLOT_STEP, stepProgress } from '../../lib/rail'
import { u, fs } from '../../lib/units'
import { EASE, PROJECTS, SECTION } from '../../lib/timing'

const MAIN_W = 836
const MAIN_H = 475

/** Size of a project's MAIN card (design px). */
function coverSize(project) {
  const ratio = project.coverRatio
  if (!ratio) return { w: MAIN_W, h: MAIN_H }
  // fit inside the landscape box, keeping the ratio
  return ratio >= MAIN_W / MAIN_H ? { w: MAIN_W, h: MAIN_W / ratio } : { w: MAIN_H * ratio, h: MAIN_H }
}

// Card sizes come from coverSize: the MAIN card is 836 x 475 (Figma), a mobile project is portrait.
// The small cards are the same element scaled down (PROJECTS.smallScale) and tilted in 3D.
// TILT is how far a card is turned when it is in a SMALL slot (it eases to 0 as it becomes the main card).
//   perspective : lower = a stronger 3D look.  rotateY : turn left/right (positive = the right edge goes away).
//   rotateZ     : a little in-plane twist (negative = the right side rises). Set rotateY and rotateZ to 0 for no tilt.
const TILT = { perspective: 1600, rotateY: 12, rotateZ: -3.5 }

// Hover on a card (only once the entrance has finished): it grows a little. A SMALL card also straightens (no tilt) and
// grows more. These are extra scale factors: 0.04 = 4% bigger.
const HOVER = { main: 0.04, small: 0.14, seconds: 0.25 }

// The faint spotlight behind the MAIN card (the same one for every project, because the main card always sits in the same
// place). glow = the soft haze around the card, pool = the light on the floor under it. (The beam from the top was removed.)
// It fades in only AFTER the entrance has finished (all cards in position).
// Numbers are opacities (0 = off, 1 = full white). Want it stronger? Raise them a little at a time. Set all three to 0 to remove it.
const SPOT = { glow: 0.11, pool: 0.12 }

// Wraps a distance into the shortest way around a list of `n` projects: -n/2 ... +n/2
const wrap = (v, n) => v - n * Math.round(v / n)

// ---- the film tape -------------------------------------------------------------------------------------------------
// Drawn as SVG lines along the rail: red edges, a dark red body, darker picture windows, and sprocket holes on both
// sides. The windows and holes are DASHED lines; sliding the dash offset makes them travel along the rail.

/*
// Claude's original flat vector rail and fallback, kept for easy rollback.
// Lanes: a lane is the centre line (0) or a line some design px to the side of it. Each lane is drawn ONCE in <defs>
// and every layer below reuses it with <use>, so the page stays light.
const LANES = { c: 0, hA: 28.5, hB: -28.5, sA: 23, sB: -23, tA: 34.5, tB: -34.5, x1: -12, x2: 7, x3: 16 }
const LANE_PATHS = Object.entries(LANES).map(([id, offset]) => ({ id, d: railPath(offset) }))

// The moving layers, bottom to top. They are all dashed lines, so sliding their dash offset slides them along the rail.
// One film frame is 96 long (76 picture + 20 divider). `shift` moves a pattern along the tape; keeping the patch
// patterns' lengths a multiple of 96 keeps each patch inside its own frame, so frames look different from each other.
// Want it plainer or busier? Delete or add lines here. This is the whole "texture" of the tape.
const LAYERS = [
  // picture windows
  { lane: 'c', stroke: '#2a0509', width: 44, dash: '76 20' }, // every frame
  { lane: 'c', stroke: '#0c0204', width: 44, dash: '76 212', shift: 96 }, // dark, exposed frame (1 in 3)
  { lane: 'c', stroke: '#5c0d14', width: 44, dash: '76 308', shift: 192 }, // lighter, blank frame (1 in 4)
  { lane: 'c', stroke: 'rgba(255, 120, 90, 0.22)', width: 26, dash: '60 420', shift: 296 }, // faint bright picture patch
  { lane: 'c', stroke: '#000', width: 30, dash: '50 334', shift: 205 }, // dark picture patch
  // thin green line beside each row of holes (like the film photo)
  { lane: 'sA', stroke: '#3b7a4a', width: 1.6, dash: '46 12 8 12', opacity: 0.7 },
  { lane: 'sB', stroke: '#3b7a4a', width: 1.6, dash: '46 12 8 12', opacity: 0.7, shift: 30 },
  // long scratches
  { lane: 'x1', stroke: 'rgba(255, 255, 255, 0.22)', width: 0.8, dash: '180 90 40 320' },
  { lane: 'x2', stroke: 'rgba(255, 255, 255, 0.18)', width: 0.7, dash: '90 210 20 140', shift: 40 },
  { lane: 'x3', stroke: 'rgba(255, 255, 255, 0.2)', width: 0.9, dash: '300 160 60 480', shift: 120 },
  // dust specks (dots)
  { lane: 'x1', stroke: 'rgba(255, 190, 170, 0.4)', width: 2.6, dash: '0.1 97', cap: 'round', shift: 13 },
  { lane: 'x3', stroke: 'rgba(0, 0, 0, 0.55)', width: 3, dash: '0.1 151', cap: 'round', shift: 60 },
  { lane: 'x2', stroke: 'rgba(255, 200, 180, 0.3)', width: 2, dash: '0.1 211', cap: 'round', shift: 33 },
  // printed edge markings (like the numbers and barcodes on the edge of real film)
  { lane: 'tA', stroke: '#140203', width: 2.4, dash: '2 2 5 3 1 4 7 2 3 5 1 2 9 6', opacity: 0.8 },
  { lane: 'tB', stroke: '#140203', width: 2.4, dash: '2 2 5 3 1 4 7 2 3 5 1 2 9 6', opacity: 0.8, shift: 21 },
  // sprocket holes (rounded)
  { lane: 'hA', stroke: '#0a0505', width: 8, dash: '5 19', cap: 'round' },
  { lane: 'hB', stroke: '#0a0505', width: 8, dash: '5 19', cap: 'round' },
]

// Plain vector tape: only used as a fallback if public/film-tape.webp is missing (see FilmTape below).
function FilmTapeVector({ progress, reveal, enteringRef }) {
  const moving = useRef([])
  const svgRef = useRef(null)
  // The vector tape cannot form from one end, so while the rail forms it simply fades in as a whole
  const fade = (v) => {
    if (svgRef.current) svgRef.current.style.opacity = String(enteringRef.current ? v : 1)
  }
  const setRef = (i) => (el) => {
    moving.current[i] = el
  }
  const apply = (p) => {
    // the tape slides only during the middle part of each step, together with the cards (all the time while the train comes in)
    const slide = (enteringRef.current ? p : stepProgress(p, PROJECTS.moveStart, PROJECTS.moveEnd)) * SLOT_STEP
    moving.current.forEach((el, i) => el && el.setAttribute('stroke-dashoffset', (slide - (LAYERS[i].shift ?? 0)).toFixed(2)))
  }
  useLayoutEffect(() => {
    apply(progress.get())
    fade(reveal.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useMotionValueEvent(progress, 'change', apply)
  useMotionValueEvent(reveal, 'change', fade)

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox="0 0 1920 1024"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}
    >
      <defs>
        {LANE_PATHS.map((lane) => (
          <path key={lane.id} id={`rail-${lane.id}`} d={lane.d} />
        ))}
      </defs>
      <g fill="none" strokeLinejoin="round">
        <use href="#rail-c" stroke="#e01a24" strokeWidth="78" />
        <use href="#rail-c" stroke="#7d0d16" strokeWidth="72" />
        {LAYERS.map((layer, i) => (
          <use
            key={i}
            ref={setRef(i)}
            href={`#rail-${layer.lane}`}
            stroke={layer.stroke}
            strokeWidth={layer.width}
            strokeDasharray={layer.dash}
            strokeLinecap={layer.cap ?? 'butt'}
            opacity={layer.opacity ?? 1}
          />
        ))}
      </g>
    </svg>
  )
}
*/

// ---- the film tape, photo version ----------------------------------------------------------------------------------
// public/film-tape.webp is made from a real film strip photo (the sprocket holes are see-through). It is bent along the
// rail by drawing it in thin slices on a canvas, every slice turned to follow the curve. While the cards move, the
// picture is slid along the rail by the same amount, so the film really travels. It redraws only while moving.
// If the image file is missing, the vector tape above is shown instead.

const TAPE_W = 110 // how wide the film is (design px). Raise it for a chunkier strip, lower it for a thinner one (the sprocket holes scale with it)
const SLICE = 3 // width of one slice (design px). Smaller = smoother bends, more drawing work
const OVERLAP = 1.2 // each slice is drawn a little wider, so no hairline gaps show on the outside of a bend
const CANVAS_W = 2100 // the canvas is bigger than the 1920 x 1024 page so the tape can run off its edges
const CANVAS_H = 1260

// Where every slice sits on the rail and which way it points (the rail never changes, so this is worked out once)
const SLICES = Array.from({ length: Math.ceil(RAIL_LENGTH / SLICE) + 1 }, (_, i) => {
  const s = i * SLICE
  const before = pointAtLength(s - 1.5)
  const after = pointAtLength(s + 1.5)
  const here = pointAtLength(s)
  const angle = Math.atan2(after.y - before.y, after.x - before.x)
  return { s, x: here.x, y: here.y, cos: Math.cos(angle), sin: Math.sin(angle) }
}).filter((sl) => sl.x > -150 && sl.x < CANVAS_W + 150 && sl.y > -150 && sl.y < CANVAS_H + 150)

// While the rail forms, the film starts at its top-right end (the last slice) and its front end runs back along the
// rail to the start. The last FRONT_FADE design px before the front end fade in, so it forms softly.
const FRONT_FROM = SLICES[SLICES.length - 1].s + 1
const FRONT_FADE = 240

function FilmTapeCanvas({ progress, reveal, texture, enteringRef, active }) {
  const canvasRef = useRef(null)

  const draw = useCallback(
    (p) => {
      const canvas = canvasRef.current
      if (!canvas || !canvas.width) return
      const ctx = canvas.getContext('2d')
      const sc = canvas.width / CANVAS_W // real pixels per design pixel
      const k = texture.h / TAPE_W // picture pixels per design pixel
      const texLen = texture.w / k // length of one picture loop, in design px
      const entering = enteringRef.current
      const slide = (entering ? p : stepProgress(p, PROJECTS.moveStart, PROJECTS.moveEnd)) * SLOT_STEP
      // While the rail forms (`reveal` goes 0 to 1) only the film behind its moving front end exists, fading in softly
      const rev = entering ? reveal.get() : 1
      const front = FRONT_FROM * (1 - rev)
      const srcW = (SLICE + 2 * OVERLAP) * k
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      for (const sl of SLICES) {
        if (sl.s < front) continue
        ctx.globalAlpha = rev < 1 ? Math.min(1, (sl.s - front) / FRONT_FADE) : 1
        const sx = ((((sl.s + slide - OVERLAP) % texLen) + texLen) % texLen) * k
        ctx.setTransform(sc * sl.cos, sc * sl.sin, -sc * sl.sin, sc * sl.cos, sc * sl.x, sc * sl.y)
        ctx.drawImage(texture.image, sx, 0, srcW, texture.h, -OVERLAP, -TAPE_W / 2, SLICE + 2 * OVERLAP, TAPE_W)
      }
      ctx.globalAlpha = 1
    },
    [texture, enteringRef, reveal],
  )

  // Match the canvas to its on-screen size (sharp on high-density screens) and redraw when it changes
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      draw(progress.get())
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [draw, progress])

  useMotionValueEvent(progress, 'change', draw)
  useMotionValueEvent(reveal, 'change', () => draw(progress.get()))

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: u(CANVAS_W),
          height: u(CANVAS_H),
          pointerEvents: 'none',
          opacity: 0.95, // same as the strips on the Skills page. Lower it if you want the tape to sit further back behind the cards
          filter: 'drop-shadow(0 calc(10 * var(--u)) calc(12 * var(--u)) rgba(0, 0, 0, 0.78))', // soft dark shadow only (the red glow is gone with the red tape)
        }}
      />
      <FilmGrainOverlay active={active} />
    </>
  )
}

function FilmGrainOverlay({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    let frameId
    let lastDraw = 0
    let tick = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(canvas.clientWidth * dpr)
      const height = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
    }

    const noise = (seed) => {
      const value = Math.sin(seed * 127.1 + tick * 311.7) * 43758.5453
      return value - Math.floor(value)
    }

    const draw = (time) => {
      if (time - lastDraw > 140) {
        lastDraw = time
        tick += 1
        const scale = canvas.width / CANVAS_W
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.setTransform(scale, 0, 0, scale, 0, 0)
        ctx.globalCompositeOperation = 'screen'

        for (let i = 0; i < 72; i += 1) {
          const point = SLICES[Math.floor(noise(i + 1) * SLICES.length)]
          const across = (noise(i + 93) - 0.5) * TAPE_W * 0.72
          const x = point.x - point.sin * across
          const y = point.y + point.cos * across
          const size = 0.45 + noise(i + 201) * 1.15
          ctx.globalAlpha = 0.08 + noise(i + 307) * 0.16
          ctx.fillStyle = i % 4 === 0 ? '#d9b27a' : '#f5d6bd'
          ctx.fillRect(x, y, size, size)
        }

        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }
      frameId = requestAnimationFrame(draw)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    frameId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frameId)
      observer.disconnect()
    }
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: u(CANVAS_W),
        height: u(CANVAS_H),
        pointerEvents: 'none',
      }}
    />
  )
}

/*
// Claude's original texture loader, kept for easy comparison and rollback.
function FilmTape({ progress, reveal, enteringRef }) {
  const [texture, setTexture] = useState(null) // null = still loading, false = could not load
  useEffect(() => {
    let cancelled = false
    const img = new Image()
    img.onload = () => {
      if (cancelled) return
      // Draw the picture twice side by side, so a slice that runs past its end simply carries on
      const doubled = document.createElement('canvas')
      doubled.width = img.naturalWidth * 2
      doubled.height = img.naturalHeight
      const dctx = doubled.getContext('2d')
      dctx.drawImage(img, 0, 0)
      dctx.drawImage(img, img.naturalWidth, 0)
      setTexture({ image: doubled, w: img.naturalWidth, h: img.naturalHeight })
    }
    img.onerror = () => {
      if (!cancelled) setTexture(false)
    }
    img.src = '/film-tape.webp'
    return () => {
      cancelled = true
    }
  }, [])

  if (texture === null) return null
  return texture ? (
    <FilmTapeCanvas progress={progress} reveal={reveal} texture={texture} enteringRef={enteringRef} />
  ) : (
    <FilmTapeVector progress={progress} reveal={reveal} enteringRef={enteringRef} />
  )
}
*/

/*
// Previous version: project-cover frames. Kept for rollback, but no longer used.
function createFilmTexture(images) {
  const scale = 3
  const frameStep = 96
  const width = Math.max(1, images.length) * frameStep * scale
  const height = TAPE_W * scale
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const base = ctx.createLinearGradient(0, 0, 0, height)
  base.addColorStop(0, '#100307')
  base.addColorStop(0.1, '#501018')
  base.addColorStop(0.5, '#71151d')
  base.addColorStop(0.9, '#4b0d14')
  base.addColorStop(1, '#100307')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  images.forEach((image, index) => {
    const x = index * frameStep * scale
    const frameX = x + 10 * scale
    const frameY = 17 * scale
    const frameWidth = 76 * scale
    const frameHeight = 66 * scale

    ctx.fillStyle = '#190408'
    ctx.fillRect(frameX, frameY, frameWidth, frameHeight)

    if (image) {
      const sourceRatio = image.naturalWidth / image.naturalHeight
      const targetRatio = frameWidth / frameHeight
      let sx = 0
      let sy = 0
      let sw = image.naturalWidth
      let sh = image.naturalHeight
      if (sourceRatio > targetRatio) {
        sw = sh * targetRatio
        sx = (image.naturalWidth - sw) / 2
      } else {
        sh = sw / targetRatio
        sy = (image.naturalHeight - sh) / 2
      }
      ctx.drawImage(image, sx, sy, sw, sh, frameX, frameY, frameWidth, frameHeight)
    }

    ctx.fillStyle = index % 3 === 1 ? 'rgba(126, 16, 24, 0.54)' : 'rgba(86, 5, 14, 0.62)'
    ctx.fillRect(frameX, frameY, frameWidth, frameHeight)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
    ctx.fillRect(frameX, frameY, frameWidth, frameHeight)

    ctx.strokeStyle = index % 2 ? 'rgba(213, 52, 48, 0.75)' : 'rgba(91, 8, 15, 0.95)'
    ctx.lineWidth = 2 * scale
    ctx.strokeRect(frameX, frameY, frameWidth, frameHeight)

    // Film perforations have a dark inset and a muted ivory edge.
    for (let holeX = x + 3 * scale; holeX < x + frameStep * scale; holeX += 14 * scale) {
      for (const holeY of [3 * scale, 87 * scale]) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'
        ctx.fillRect(holeX + scale, holeY + scale, 6 * scale, 11 * scale)
        ctx.fillStyle = '#b7a89c'
        ctx.fillRect(holeX, holeY, 6 * scale, 11 * scale)
        ctx.fillStyle = 'rgba(255, 246, 232, 0.55)'
        ctx.fillRect(holeX + scale, holeY + scale, 3 * scale, 8 * scale)
      }
    }

    // A soft highlight and darker edge markings add depth without covering the frame image.
    const gloss = ctx.createLinearGradient(0, 0, 0, height)
    gloss.addColorStop(0, 'rgba(0, 0, 0, 0.58)')
    gloss.addColorStop(0.16, 'rgba(255, 108, 93, 0.12)')
    gloss.addColorStop(0.48, 'rgba(255, 150, 126, 0.16)')
    gloss.addColorStop(0.7, 'rgba(255, 76, 62, 0.04)')
    gloss.addColorStop(0.88, 'rgba(0, 0, 0, 0.34)')
    gloss.addColorStop(1, 'rgba(0, 0, 0, 0.72)')
    ctx.fillStyle = gloss
    ctx.fillRect(x, 0, frameStep * scale, height)

    ctx.fillStyle = 'rgba(255, 183, 159, 0.23)'
    ctx.fillRect(x, 14 * scale, frameStep * scale, scale)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)'
    ctx.fillRect(x, 85 * scale, frameStep * scale, 2 * scale)
  })

  return { image: canvas, w: width, h: height }
}

// New rail texture: use every project cover in sequence and draw it as a dark red film contact sheet.
function FilmTape({ progress, reveal, enteringRef }) {
  const [texture, setTexture] = useState(null)
  useEffect(() => {
    let cancelled = false
    Promise.all(
      PROJECT_LIST.map(
        (project) =>
          new Promise((resolve) => {
            const image = new Image()
            image.onload = () => resolve(image)
            image.onerror = () => resolve(null)
            image.src = project.cover
          }),
      ),
    ).then((images) => {
      if (!cancelled) setTexture(createFilmTexture(images))
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!texture) return null
  return <FilmTapeCanvas progress={progress} reveal={reveal} texture={texture} enteringRef={enteringRef} />
}
*/

// Generate a longer film-negative loop with varied exposures, grain, scratches, and two alternating color treatments.
function createFilmTexture() {
  const scale = 3
  const frameStep = 96
  const frameCount = 24
  const width = frameCount * frameStep * scale
  const height = TAPE_W * scale
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const strip = ctx.createLinearGradient(0, 0, 0, height)
  strip.addColorStop(0, '#100307')
  strip.addColorStop(0.13, '#541019')
  strip.addColorStop(0.5, '#72161d')
  strip.addColorStop(0.87, '#4b0d14')
  strip.addColorStop(1, '#100307')
  ctx.fillStyle = strip
  ctx.fillRect(0, 0, width, height)

  const random = (seed) => {
    const value = Math.sin(seed * 127.1 + 78.233) * 43758.5453
    return value - Math.floor(value)
  }

  for (let index = 0; index < frameCount; index += 1) {
    const x = index * frameStep * scale
    const frameX = x + 10 * scale
    const frameY = 25 * scale
    const frameWidth = 76 * scale
    const frameHeight = 50 * scale
    const warmFrame = index % 2 === 0
    const exposure = random(index + 11)

    const base = ctx.createLinearGradient(frameX, frameY, frameX + frameWidth, frameY + frameHeight)
    base.addColorStop(0, warmFrame ? '#100508' : '#26070b')
    base.addColorStop(0.45, warmFrame ? `rgb(${48 + exposure * 28}, 8, 12)` : `rgb(${80 + exposure * 34}, 14, 17)`)
    base.addColorStop(1, '#100407')
    ctx.fillStyle = base
    ctx.fillRect(frameX, frameY, frameWidth, frameHeight)

    const glowX = frameX + (0.25 + random(index + 23) * 0.5) * frameWidth
    const glowY = frameY + (0.25 + random(index + 31) * 0.5) * frameHeight
    const glow = ctx.createRadialGradient(glowX, glowY, 1, glowX, glowY, frameWidth * 0.68)
    glow.addColorStop(0, warmFrame ? 'rgba(125, 29, 27, 0.3)' : 'rgba(156, 37, 29, 0.26)')
    glow.addColorStop(1, 'rgba(3, 1, 2, 0.62)')
    ctx.fillStyle = glow
    ctx.fillRect(frameX, frameY, frameWidth, frameHeight)

    // Fine, deterministic specks and scratches give each frame its own aged-negative texture.
    for (let speck = 0; speck < 110; speck += 1) {
      const sx = frameX + random(index * 211 + speck * 3 + 1) * frameWidth
      const sy = frameY + random(index * 307 + speck * 5 + 2) * frameHeight
      const size = 0.35 + random(index * 401 + speck * 7 + 4) * 1.2
      ctx.globalAlpha = 0.04 + random(index * 503 + speck * 11 + 8) * 0.13
      ctx.fillStyle = speck % 3 === 0 ? '#e38a70' : '#090304'
      ctx.fillRect(sx, sy, size, size)
    }
    ctx.globalAlpha = 1

    if (index % 3 === 1) {
      ctx.strokeStyle = 'rgba(236, 130, 99, 0.18)'
      ctx.lineWidth = scale * 0.35
      ctx.beginPath()
      ctx.moveTo(frameX + frameWidth * random(index + 79), frameY + 2 * scale)
      ctx.lineTo(frameX + frameWidth * random(index + 83), frameY + frameHeight - 2 * scale)
      ctx.stroke()
    }

    ctx.strokeStyle = warmFrame ? 'rgba(150, 31, 35, 0.8)' : 'rgba(205, 55, 45, 0.58)'
    ctx.lineWidth = 2 * scale
    ctx.strokeRect(frameX, frameY, frameWidth, frameHeight)

    for (let holeX = x + 3 * scale; holeX < x + frameStep * scale; holeX += 14 * scale) {
      for (const holeY of [3 * scale, 87 * scale]) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)'
        ctx.fillRect(holeX + scale, holeY + scale, 4.5 * scale, 8 * scale)
        ctx.fillStyle = '#b7a89c'
        ctx.fillRect(holeX, holeY, 4.5 * scale, 8 * scale)
        ctx.fillStyle = 'rgba(255, 246, 232, 0.36)'
        ctx.fillRect(holeX + scale, holeY + scale, 2 * scale, 5 * scale)
      }
    }

    const edgeShade = ctx.createLinearGradient(0, 0, 0, height)
    edgeShade.addColorStop(0, 'rgba(0, 0, 0, 0.7)')
    edgeShade.addColorStop(0.15, 'rgba(0, 0, 0, 0.04)')
    edgeShade.addColorStop(0.5, 'rgba(255, 118, 93, 0.08)')
    edgeShade.addColorStop(0.84, 'rgba(0, 0, 0, 0.12)')
    edgeShade.addColorStop(1, 'rgba(0, 0, 0, 0.76)')
    ctx.fillStyle = edgeShade
    ctx.fillRect(x, 0, frameStep * scale, height)
    ctx.fillStyle = 'rgba(255, 183, 159, 0.16)'
    ctx.fillRect(x, 14 * scale, frameStep * scale, 0.55 * scale)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.46)'
    ctx.fillRect(x, 85 * scale, frameStep * scale, 2 * scale)
  }

  return { image: canvas, w: width, h: height }
}

// The tape is now the SAME gold film strip photo as the Skills page (public/skills/strip.webp), so both pages match.
// STRIP_CROP cuts one seamless loop out of that image: from the middle of one frame divider to the middle of the divider
// 5 frames later. The sprocket holes sit in the same place at both cuts, so the loop has no visible joint when it
// repeats. If you ever replace strip.webp with a different image, update these numbers (or delete the crop).
const STRIP_SRC = '/skills/strip.webp'
const STRIP_CROP = { x: 295, y: 179, w: 1318, h: 347 } // pixels inside strip.webp (2172 x 724)

function FilmTape({ progress, reveal, enteringRef, active }) {
  const [texture, setTexture] = useState(null) // null = still loading
  useEffect(() => {
    let cancelled = false
    const img = new Image()
    img.onload = () => {
      if (cancelled) return
      const { x, y, w, h } = STRIP_CROP
      // Draw the cut-out loop twice side by side, so a slice that runs past the end of the loop simply carries on
      const looped = document.createElement('canvas')
      looped.width = w * 2
      looped.height = h
      const lctx = looped.getContext('2d')
      lctx.drawImage(img, x, y, w, h, 0, 0, w, h)
      lctx.drawImage(img, x, y, w, h, w, 0, w, h)
      setTexture({ image: looped, w, h })
    }
    // Fallback: if strip.webp is missing, use the old generated red tape so the page still works
    img.onerror = () => {
      if (!cancelled) setTexture(createFilmTexture())
    }
    img.src = STRIP_SRC
    return () => {
      cancelled = true
    }
  }, [])

  if (!texture) return null
  return (
    <FilmTapeCanvas
      progress={progress}
      reveal={reveal}
      texture={texture}
      enteringRef={enteringRef}
      active={active}
    />
  )
}

// ---- one project card ----------------------------------------------------------------------------------------------

// ---- the film border around each cover -----------------------------------------------------------------------------
// Each card gets a hand-drawn black-and-white film-strip border drawn ON TOP of its cover: see FilmBorder.jsx, which
// uses the picture public/projects/film-border.webp.

// ---- cards lean into the curve -------------------------------------------------------------------------------------
// While a card travels, it leans the way the rail turns, so it looks like it rides the tape. In the three slots it is
// perfectly flat. Between them it turns by LEAN_GAIN x (how much the rail's direction differs from a straight
// blend of the slot directions), never more than LEAN_MAX degrees. Set LEAN_MAX to 0 to switch the lean off.
const LEAN_GAIN = 0.3
const LEAN_MAX = 10 // degrees
const railAngle = (len) => {
  const a = pointAtLength(len - 6)
  const b = pointAtLength(len + 6)
  return Math.atan2(b.y - a.y, b.x - a.x)
}
const ANGLE_BOTTOM = railAngle(slotLength(-1))
const ANGLE_MAIN = railAngle(slotLength(0))
const ANGLE_TOP = railAngle(slotLength(1))
// r = slot number (-1 bottom, 0 main, +1 top, fractions while moving). Returns the lean in degrees (clockwise is positive).
function leanDeg(r) {
  const k = Math.max(-1, Math.min(1, r))
  const flat = k < 0 ? ANGLE_MAIN + (ANGLE_MAIN - ANGLE_BOTTOM) * k : ANGLE_MAIN + (ANGLE_TOP - ANGLE_MAIN) * k
  const deg = ((railAngle(slotLength(r)) - flat) * 180) / Math.PI * LEAN_GAIN
  return Math.max(-LEAN_MAX, Math.min(LEAN_MAX, deg))
}

function ProjectCard({ project, index, count, progress, target, entered, enteringRef, onPress, onHover }) {
  const ref = useRef(null)
  const { w: cw, h: ch } = coverSize(project)
  const portrait = Boolean(project.coverRatio)
  const hover = useMotionValue(0) // 0 = not hovered, 1 = hovered (eased)
  // x, y = where the card's centre goes (design px); t = 0 flat (main) ... 1 fully tilted (small)
  const cardTransform = (x, y, lean, scale, t) => {
    const hv = hover.get()
    const grown = scale * (1 + (HOVER.main + (HOVER.small - HOVER.main) * t) * hv) // small cards grow more
    const tilt = t * (1 - hv) // hovering straightens the tilt
    return (
      `translate(calc(${(x - cw / 2).toFixed(2)} * var(--u)), calc(${(y - ch / 2).toFixed(2)} * var(--u))) ` +
      `rotate(${lean.toFixed(2)}deg) ` +
      `perspective(calc(${TILT.perspective} * var(--u))) rotateY(${(TILT.rotateY * tilt).toFixed(2)}deg) rotateZ(${(TILT.rotateZ * tilt).toFixed(2)}deg) ` +
      `scale(${grown.toFixed(4)})`
    )
  }

  // Place the card for list position `p`. A step is shown in three parts (see PROJECTS in lib/timing.js): the old main
  // card shrinks, then cards slide along the rail, then the new main card grows. So the SIZE follows the plain position
  // (`rawR`), while WHERE the card is follows the delayed position (`r`).
  // r = which slot it is in: -1 bottom, 0 main, +1 top (fractions while moving).
  const apply = (p) => {
    const el = ref.current
    if (!el) return

    // The entrance: the cards come in as a TRAIN along the rail (no looping), all small. Only the three cards that
    // end up in a slot are shown; the card that ends in the main slot grows when the train has almost arrived.
    // `e` = how far back along the rail the train still is (the list position runs from -enterFrom up to 0).
    if (enteringRef.current) {
      const e = -p
      const rRest = wrap(index, count) // the slot this card ends in
      const aRest = Math.abs(rRest)
      if (aRest > 1.5) {
        el.style.visibility = 'hidden'
        return
      }
      const { x, y } = slotPoint(rRest + e)
      const kk = Math.min(aRest / PROJECTS.shrinkSpan, 1)
      const smallness = kk * kk * (3 - 2 * kk) // 0 for the card that ends in the main slot, 1 for the other two
      const g = Math.min(1, Math.max(0, 1 - e / 0.6))
      const grow = g * g * (3 - 2 * g) // 0 until the train has almost arrived, then 1
      const scale = PROJECTS.smallScale + (1 - PROJECTS.smallScale) * (1 - smallness) * grow
      el.style.transform = cardTransform(x, y, leanDeg(rRest + e), scale, 1 - (1 - smallness) * grow)
      el.style.opacity = '1'
      el.style.zIndex = String(Math.round(100 - aRest * 10))
      el.style.visibility = 'visible'
      return
    }

    const rawA = Math.abs(wrap(index - p, count))
    const r = wrap(index - stepProgress(p, PROJECTS.moveStart, PROJECTS.moveEnd), count)
    const { x, y } = slotPoint(r)
    const k = Math.min(rawA / PROJECTS.shrinkSpan, 1)
    const t = k * k * (3 - 2 * k) // 0 = main size, 1 = small size
    const scale = 1 - (1 - PROJECTS.smallScale) * t
    const opacity =
      rawA <= 1
        ? 1 - (1 - PROJECTS.smallOpacity) * t
        : PROJECTS.smallOpacity * Math.max(0, 1 - (rawA - 1) / (PROJECTS.fadeOutBy - 1))
    el.style.transform = cardTransform(x, y, leanDeg(r), scale, t)
    el.style.opacity = opacity.toFixed(3)
    el.style.zIndex = String(Math.round(100 - rawA * 10))
    el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible'
  }
  useLayoutEffect(() => {
    apply(progress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useMotionValueEvent(progress, 'change', apply)
  useMotionValueEvent(hover, 'change', () => apply(progress.get()))

  // Where this card will be once the current move ends: only the main and the two small ones can be clicked.
  const d = Math.round(wrap(index - target, count))
  const clickable = entered && Math.abs(d) <= 1
  const isMain = d === 0

  const setHover = (on) => {
    animate(hover, on ? 1 : 0, { duration: HOVER.seconds, ease: 'easeOut' })
    onHover?.(on) // lets the page show the project's name next to a small card
  }
  // a card that stops being clickable (it moved away) must not stay enlarged
  useEffect(() => {
    if (!clickable) animate(hover, 0, { duration: 0.2 })
  }, [clickable, hover])

  return (
    <button
      ref={ref}
      type="button"
      className="project-card"
      aria-label={isMain ? `Open ${project.title}` : `Show ${project.title}`}
      aria-hidden={clickable ? undefined : 'true'}
      tabIndex={clickable ? 0 : -1}
      onClick={() => onPress(d)}
      onPointerEnter={() => clickable && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => clickable && setHover(true)}
      onBlur={() => setHover(false)}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: u(cw),
        height: u(ch),
        padding: 0,
        overflow: 'visible', // the glow spills past the card's edges, so the card itself must not clip
        pointerEvents: clickable ? 'auto' : 'none',
        cursor: clickable ? 'pointer' : 'default',
        willChange: 'transform, opacity',
      }}
    >
      {/* the cover with its thin white glowing border */}
      <ProjectCover cover={project.cover} width={cw} height={ch} portrait={portrait} />
      {isMain && (
        <span aria-hidden="true" className="project-view-cue">View project ↗</span>
      )}
    </button>
  )
}

// ---- the name + year/semester of the MAIN project --------------------------------------------------------------------
// Name sits just above the main card's top-left, with the type tag and the finished date right under it (one block).
// Each project has its own label; it fades with the same distance-from-main number that shrinks the card, so it fades
// out as the main card shrinks and fades in when the new main card has grown. The whole group of labels stays hidden
// until the entrance animation has finished (see the labels group in Projects below).
// The caption is ONE block above the main card: the name, and under it a row with the type tag and "Finished on: <date>".
const LABEL = { nameInset: 11, nameH: 56, metaH: 44 }

function ProjectLabel({ project, index, count, progress }) {
  const ref = useRef(null)
  const left = SLOT.main.x - MAIN_W / 2 // always the landscape box, so a portrait (mobile) project's text lines up with the others
  const top = SLOT.main.y - MAIN_H / 2

  const apply = (p) => {
    const el = ref.current
    if (!el) return
    const k = Math.min(Math.abs(wrap(index - p, count)) / PROJECTS.shrinkSpan, 1)
    const o = 1 - k * k * (3 - 2 * k)
    el.style.opacity = o.toFixed(3)
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
  }
  useLayoutEffect(() => {
    apply(progress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useMotionValueEvent(progress, 'change', apply)

  return (
    <div ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0, willChange: 'opacity' }}>
      <p
        style={{
          position: 'absolute',
          left: u(left + LABEL.nameInset),
          top: u(top - LABEL.nameH - LABEL.metaH),
          height: u(LABEL.nameH),
          margin: 0,
          fontFamily: 'var(--font-display)', // same font as the "Send a Message!" ticket
          fontWeight: 400,
          fontSize: fs(48),
          lineHeight: u(LABEL.nameH),
          color: 'var(--color-active-red)',
          whiteSpace: 'nowrap',
        }}
      >
        {project.title}
      </p>
      <div
        style={{
          position: 'absolute',
          left: u(left + LABEL.nameInset),
          top: u(top - LABEL.metaH),
          height: u(LABEL.metaH),
          display: 'flex',
          alignItems: 'center',
          columnGap: u(20),
          whiteSpace: 'nowrap',
        }}
      >
        <span
          style={{
            padding: `${u(3)} ${u(16)}`,
            border: '1px solid rgba(255,255,255,0.7)',
            borderRadius: u(999),
            fontFamily: 'var(--font-label)',
            fontSize: fs(15),
            letterSpacing: u(3),
            lineHeight: 1.5,
            textTransform: 'uppercase',
            color: '#fff',
          }}
        >
          {project.type}
        </span>
        <span style={{ fontFamily: 'var(--font-date)', fontSize: fs(28), lineHeight: 1, color: 'rgba(255,255,255,0.8)' }}>
          Finished on: <span style={{ color: 'var(--color-accent-red)' }}>{project.date}</span>
        </span>
      </div>
    </div>
  )
}

// ---- the section ---------------------------------------------------------------------------------------------------

export default function Projects() {
  const { activeSection } = useStage()
  const reduceMotion = useReducedMotion()
  const count = PROJECT_LIST.length
  const progress = useMotionValue(-PROJECTS.enterFrom) // list position. Starts far back, so the train waits off the page
  const reveal = useMotionValue(0) // how much of the film has formed along the rail (0 = none, 1 = all)
  const enteringRef = useRef(true) // true until the entrance has finished
  const startedRef = useRef(false)
  const entranceRef = useRef(null)
  const [entered, setEntered] = useState(false)
  const [target, setTarget] = useState(0) // list position it is moving to (a whole number)
  const [openIndex, setOpenIndex] = useState(null) // project shown in the pop-up
  const [hoverIndex, setHoverIndex] = useState(null) // small card under the mouse (its name is shown beside it)
  const setHover = useCallback((i, on) => setHoverIndex((cur) => (on ? i : cur === i ? null : cur)), [])

  // The entrance, in order: (1) the title appears, (2) the film forms along the rail starting from its top-right end,
  // (3) the cards ride in as a train along it. `progress` runs from far back (-enterFrom) to its resting place (0).
  const startEntrance = useCallback(() => {
    if (startedRef.current) return
    startedRef.current = true
    const finish = () => {
      enteringRef.current = false
      setEntered(true)
    }
    if (reduceMotion) {
      finish()
      reveal.set(1)
      progress.set(0)
      return
    }
    const railStart = PROJECTS.titleDelay + SECTION.titleFade + 0.1 // right after the title has appeared
    const railControls = animate(reveal, 1, {
      delay: railStart,
      duration: PROJECTS.railDraw,
      ease: [0.4, 0, 0.2, 1],
    })
    const trainControls = animate(progress, 0, {
      delay: railStart + PROJECTS.trainDelay,
      duration: PROJECTS.enterDuration,
      ease: [0.45, 0, 0.25, 1], // eases in, runs, then eases out, like a train pulling in
      onComplete: finish,
    })
    entranceRef.current = { stop: () => { railControls.stop(); trainControls.stop() } }
  }, [progress, reveal, reduceMotion])
  useEffect(() => () => entranceRef.current?.stop(), [])

  // Move to the target (after the entrance). Clicking again mid-move just carries on from where it is.
  useEffect(() => {
    if (!entered) return undefined
    // 'linear' on purpose: each part of a step (shrink, slide, grow) already eases itself, so the time is split evenly
    const controls = animate(progress, target, reduceMotion ? { duration: 0.2 } : { duration: PROJECTS.rotate, ease: 'linear' })
    return () => controls.stop()
  }, [target, progress, reduceMotion, entered])

  const step = useCallback((dir) => setTarget((t) => t + dir), [])

  // d = where the clicked card is now: 0 main (open it), -1 the one below (turn one way), +1 the one on top (the other way)
  const onPress = (index) => (d) => {
    if (!entered) return
    if (d === 0) setOpenIndex(index)
    else step(d)
  }

  // Arrow Left / Right turn the list while this section is on screen (Up / Down are left to the page scroll)
  useEffect(() => {
    if (!entered || activeSection !== 'projects' || openIndex !== null) return undefined
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowRight') step(-1)
      if (e.key === 'ArrowLeft') step(1)
      // Enter (when nothing else has focus) opens the main project, like clicking it
      if (e.key === 'Enter' && e.target === document.body) setOpenIndex(((target % count) + count) % count)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [entered, activeSection, openIndex, step, target, count])

  const closeModal = useCallback(() => setOpenIndex(null), [])

  // Next / previous project from inside the pop-up (no need to close it). The rail behind turns by the same step, so the
  // main card is already the right project when the pop-up is closed.
  const goModal = useCallback(
    (dir) => {
      setOpenIndex((i) => (i === null ? i : (((i + dir) % count) + count) % count))
      step(dir)
    },
    [count, step],
  )

  // Entrance steps: `start` = seconds after the title delay (PROJECTS.titleDelay)
  const rise = reduceMotion ? 0 : SECTION.slideUpDistance
  const stepOf = (start, duration, y = 0) => ({
    hidden: { opacity: 0, y: reduceMotion ? 0 : y },
    show: {
      opacity: 1,
      y: 0,
      transition: reduceMotion ? { duration: 0.2 } : { delay: PROJECTS.titleDelay + start, duration, ease: EASE },
    },
  })
  const titleStep = stepOf(0, SECTION.titleFade, rise)
  const mainIndex = ((target % count) + count) % count // which project is the main one (for the 01 / 05 counter)

  const group = { position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'opacity, transform' }

  return (
    <Section id="projects" label="Projects">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        onViewportEnter={startEntrance}
        style={{ position: 'absolute', inset: 0 }}
      >
        {/* 1) title + red line under it */}
        <motion.div variants={titleStep} style={group}>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: u(1244),
              top: u(205),
              width: u(489),
              height: u(4),
              background: '#a30d16', // PLACEHOLDER: same red as the nav line; check the exact red in Figma Dev Mode (thickness set to 4)
            }}
          />
          <ChalkText
            as="h2"
            style={{
              position: 'absolute',
              left: u(1614.5),
              top: u(30),
              transform: 'translateX(-50%)',
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: fs(128),
              lineHeight: 'normal',
              color: '#fff',
              whiteSpace: 'nowrap',
            }}
          >
            PROJECTS
          </ChalkText>
        </motion.div>

        {/* 1b) faint spotlight behind the main card: a beam from above, a soft haze, and a pool of light on the floor */}
        <motion.div
          initial={false}
          animate={{ opacity: entered ? 1 : 0 }}
          transition={reduceMotion ? { duration: 0.2 } : { duration: 1.4, ease: 'easeOut', delay: entered ? 0.15 : 0 }}
          style={group}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: u(SLOT.main.x - 620),
              top: u(SLOT.main.y - 360),
              width: u(1240),
              height: u(720),
              background: `radial-gradient(ellipse at center, rgba(255,255,255,${SPOT.glow}) 0%, rgba(255,255,255,${SPOT.glow * 0.36}) 45%, rgba(255,255,255,0) 70%)`,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: u(SLOT.main.x - 480),
              top: u(SLOT.main.y + MAIN_H / 2 + 6),
              width: u(960),
              height: u(120),
              background: `radial-gradient(ellipse at center, rgba(255,255,255,${SPOT.pool}) 0%, rgba(255,255,255,0) 70%)`,
            }}
          />
        </motion.div>

        {/* 2) the film rail (behind). It is always there; while the train comes in, only the part behind its front end is drawn */}
        <div style={group}>
          <FilmTape
            progress={progress}
            reveal={reveal}
            enteringRef={enteringRef}
            active={entered && activeSection === 'projects' && !reduceMotion}
          />
        </div>

        {/* 3) the project cards (in front of the rail) */}
        <div style={group}>
          {PROJECT_LIST.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              count={count}
              progress={progress}
              target={target}
              entered={entered}
              enteringRef={enteringRef}
              onPress={onPress(index)}
              onHover={(on) => setHover(index, on)}
            />
          ))}
        </div>

        {/* 4) name + year/semester of the main project. Hidden until the entrance (rail + train + main card) has finished, then fades in */}
        <div style={{ ...group, opacity: entered ? 1 : 0, transition: reduceMotion ? 'none' : 'opacity 0.5s ease' }}>
          {PROJECT_LIST.map((project, index) => (
            <ProjectLabel key={project.id} project={project} index={index} count={count} progress={progress} />
          ))}

          {/* 01 / 05: which project is the main one, and how many there are. Sits centred just below the main card */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: u(SLOT.main.x - 110),
              top: u(SLOT.main.y + MAIN_H / 2 + 22), // raise the +22 to push it further below the card
              width: u(220),
              textAlign: 'center',
              fontFamily: 'var(--font-plex)',
              fontWeight: 700,
              fontSize: fs(20),
              letterSpacing: u(4),
              lineHeight: u(40),
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            {String(mainIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </div>

          {/* the name of a small card, shown while the mouse is on it (above the top card, below the bottom one) */}
          {hoverIndex !== null &&
            (() => {
              const d = Math.round(wrap(hoverIndex - target, count))
              if (Math.abs(d) !== 1) return null
              const above = d === 1
              const slot = above ? SLOT.top : SLOT.bottom
              return (
                <motion.div
                  key={hoverIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    position: 'absolute',
                    left: u(slot.x - 170),
                    width: u(340),
                    top: above ? u(slot.y - 116 - 14 - 46) : u(slot.y + 116 + 14),
                    height: u(46),
                    textAlign: 'center',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      padding: `0 ${u(24)}`,
                      border: '1px solid rgba(255,255,255,0.6)',
                      borderRadius: u(999),
                      background: 'rgba(0,0,0,0.78)',
                      fontFamily: 'var(--font-display)',
                      fontSize: fs(30),
                      lineHeight: u(44),
                      color: '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {PROJECT_LIST[hoverIndex].title}
                  </span>
                </motion.div>
              )
            })()}
        </div>
      </motion.div>

      <AnimatePresence>
        {openIndex !== null && (
          <ProjectModal
            key="project-modal" // one stable key: moving to another project swaps the content inside, it does not reopen the pop-up
            project={PROJECT_LIST[openIndex]}
            index={openIndex}
            count={count}
            onPrev={() => goModal(-1)}
            onNext={() => goModal(1)}
            onClose={closeModal}
          />
        )}
      </AnimatePresence>
    </Section>
  )
}
