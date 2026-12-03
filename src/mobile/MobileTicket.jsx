// Owner: Claude
// The theatre ticket button for phones: same shape as components/ui/TicketButton.jsx (notches + dashed stub),
// but sized in real pixels instead of the desktop scale. Pass as="a" for a link.

const STUB = 24
const NOTCH = 7
const CORNER = 5

function ticketPath(w, h) {
  const m = h / 2
  const c = CORNER
  const r = NOTCH
  return [
    `M${c},0`,
    `H${w - c}`,
    `Q${w},0 ${w},${c}`,
    `V${m - r}`,
    `A${r},${r} 0 0 0 ${w},${m + r}`,
    `V${h - c}`,
    `Q${w},${h} ${w - c},${h}`,
    `H${c}`,
    `Q0,${h} 0,${h - c}`,
    `V${m + r}`,
    `A${r},${r} 0 0 0 0,${m - r}`,
    `V${c}`,
    `Q0,0 ${c},0`,
    'Z',
  ].join(' ')
}

export default function MobileTicket({
  as: Tag = 'button',
  width = 210,
  height = 54,
  fontSize = 24,
  tilt = -4,
  children,
  className = '',
  style,
  ...rest
}) {
  const stubX = width - STUB
  return (
    <Tag className={`m-ticket ${className}`} style={{ width, height, '--tilt': `${tilt}deg`, ...style }} {...rest}>
      <svg viewBox={`0 0 ${width} ${height}`} className="m-ticket__svg" aria-hidden="true">
        <path d={ticketPath(width, height)} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1={stubX} y1={11} x2={stubX} y2={height - 11} strokeWidth="1" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="m-ticket__text" style={{ width: stubX, fontSize }}>
        {children}
      </span>
    </Tag>
  )
}
