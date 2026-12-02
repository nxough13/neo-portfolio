// Owner: Claude. The film-strip border on a project card (Projects page), drawn ON TOP of the card's cover.
//
// The border is a picture: public/projects/film-border.webp (1536 x 1024, transparent middle). The cover is placed
// so it fills the picture's empty middle, and a mask (filmBorderMask.js) stops the cover from poking out past the
// ribbon's outer edge. The picture is a little bigger than the card on purpose: the ribbon spills outside the card.
//
// Things you can tune:
//   BLEED   how far (design px) the cover reaches under the ribbon, past the opening. A bigger number hides more of
//           the cover's edges under the film and crops the cover a little more. Too small shows gaps between the
//           cover and the ribbon.
//   ART     where the empty middle is inside film-border.webp (in that picture's pixels). Only change this if the
//           picture is replaced with a different drawing.
import { useState } from 'react'
import { u } from '../../lib/units'
import FILM_BORDER_MASK from './filmBorderMask'

const BORDER_SRC = '/projects/film-border.webp'
const ART = { w: 1536, h: 1024, x0: 99, y0: 84, x1: 1456, y1: 897 } // x0..x1, y0..y1 = the empty middle of the picture
const BLEED = 10

// Set to false to hide the white film-strip border: each cover then shows as a clean, plain picture.
// Set back to true to bring the border back (nothing else needs to change).
const SHOW_BORDER = false

// Clean mode only: draw the film-strip picture BEHIND the cover (the cover sits on top, so the ribbon only peeks out
// around its edges), at this opacity. Set BORDER_BEHIND to false to remove it again.
const BORDER_BEHIND = true
const BORDER_BEHIND_OPACITY = 0.8

export default function FilmBorder({ cover, width, height }) {
  const [missing, setMissing] = useState(false) // true if film-border.webp can't be loaded

  // Clean mode: just the cover (with an optional faded film strip behind it), no ribbon-shaped cut-out
  if (!SHOW_BORDER) {
    const bx = width / (ART.x1 - ART.x0)
    const by = height / (ART.y1 - ART.y0)
    return (
      <>
        {BORDER_BEHIND && !missing && (
          <img
            src={BORDER_SRC}
            alt=""
            draggable="false"
            className="film-border-art"
            onError={() => setMissing(true)}
            style={{
              position: 'absolute',
              left: u(-ART.x0 * bx),
              top: u(-ART.y0 * by),
              width: u(ART.w * bx),
              height: u(ART.h * by),
              maxWidth: 'none',
              display: 'block',
              opacity: BORDER_BEHIND_OPACITY,
              pointerEvents: 'none',
            }}
          />
        )}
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
            objectFit: 'cover',
            display: 'block',
            borderRadius: u(28), // smooth rounded corners. Raise for rounder, lower for squarer
            pointerEvents: 'none',
          }}
        />
      </>
    )
  }

  // The picture is scaled so its empty middle is exactly the size of the card
  const sx = width / (ART.x1 - ART.x0)
  const sy = height / (ART.y1 - ART.y0)
  const box = {
    position: 'absolute',
    left: u(-ART.x0 * sx),
    top: u(-ART.y0 * sy),
    width: u(ART.w * sx),
    height: u(ART.h * sy),
  }
  const mask = `url(${FILM_BORDER_MASK})`

  return (
    <>
      {/* the cover, under the ribbon, cut to the ribbon's outline */}
      <span
        aria-hidden="true"
        style={{
          ...box,
          background: '#140e08', // dark film base, so nothing light shows through between cover and ribbon
          WebkitMaskImage: mask,
          maskImage: mask,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
        }}
      >
        <img
          src={cover}
          alt=""
          draggable="false"
          style={{
            position: 'absolute',
            left: u(ART.x0 * sx - BLEED),
            top: u(ART.y0 * sy - BLEED),
            width: u(width + 2 * BLEED),
            height: u(height + 2 * BLEED),
            maxWidth: 'none',
            objectFit: 'cover',
            display: 'block',
          }}
        />
        {/* soft shade toward the edges of the cover, under the ribbon */}
        <span
          style={{
            position: 'absolute',
            left: u(ART.x0 * sx - BLEED),
            top: u(ART.y0 * sy - BLEED),
            width: u(width + 2 * BLEED),
            height: u(height + 2 * BLEED),
            boxShadow: `inset 0 0 ${u(26)} rgba(0, 0, 0, 0.4)`,
            pointerEvents: 'none',
          }}
        />
      </span>
      {/* the film border, ON TOP of the cover */}
      {!missing && (
        <img
          src={BORDER_SRC}
          alt=""
          draggable="false"
          className="film-border-art" // the shadow and the hover glow for this picture are in index.css (.film-border-art)
          onError={() => setMissing(true)}
          style={{
            ...box,
            maxWidth: 'none',
            display: 'block',
            pointerEvents: 'none',
          }}
        />
      )}
    </>
  )
}
