// Owner: Claude. The picture on a project card (Projects page): just the cover with a very thin white glowing border.
// (The old film-strip border picture is no longer used here: FilmBorder.jsx, filmBorderMask.js and
// public/projects/film-border.webp can stay on disk for rollback, or be deleted.)
//
// Card sizes (design px). Web projects use the landscape card from Figma. A project with `coverRatio` in
// data/projects.js (the mobile app) gets a portrait card with that ratio, the same height as the landscape one.
import { u } from '../../lib/units'

export const MAIN_W = 836
export const MAIN_H = 475

/** Size of a project's MAIN card (design px). */
export function coverSize(project) {
  const ratio = project.coverRatio
  if (!ratio) return { w: MAIN_W, h: MAIN_H }
  // fit inside the landscape box, keeping the ratio
  return ratio >= MAIN_W / MAIN_H ? { w: MAIN_W, h: MAIN_W / ratio } : { w: MAIN_H * ratio, h: MAIN_H }
}

// Tune the look of the border here
const BORDER = 2 // thickness (design px). The small cards are scaled down, so it gets thinner there on its own
const GLOW = '0 0 calc(4 * var(--u)) rgba(255, 255, 255, 0.7), 0 0 calc(14 * var(--u)) rgba(255, 255, 255, 0.35)'

export default function ProjectCover({ cover, width, height, portrait = false }) {
  return (
    <img
      src={cover}
      alt=""
      draggable="false"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: u(width),
        height: u(height),
        boxSizing: 'border-box',
        objectFit: 'cover',
        display: 'block',
        border: `calc(${BORDER} * var(--u)) solid rgba(255, 255, 255, 0.9)`,
        borderRadius: u(portrait ? 30 : 12), // raise for rounder corners
        boxShadow: GLOW,
        pointerEvents: 'none',
      }}
    />
  )
}
