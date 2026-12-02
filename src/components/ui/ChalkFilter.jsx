// Owner: Claude, see PLAN.md section 4.3
// The chalk / rough-edge look, made with SVG filters. Render this ONCE (it is in App.jsx).
// Three strengths: "chalk" for section titles, "chalk-lg" for the huge NEO, "chalk-sm" for small text
// (the Hero name and role): a much lighter version so 24px letters stay readable.
// To tune the look: change `scale` (how rough the edge is) and `grain` (how many specks).

export default function ChalkFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {[
          { id: 'chalk', scale: 4, seed: 3, grain: '5 0 0 0 -0.9' },
          { id: 'chalk-lg', scale: 8, seed: 5, grain: '5 0 0 0 -0.9' },
          { id: 'chalk-sm', scale: 1.8, seed: 7, grain: '8 0 0 0 -0.9' }, // fewer, smaller specks
        ].map(({ id, scale, seed, grain }) => (
          <filter key={id} id={id} x="-5%" y="-5%" width="110%" height="110%">
            {/* 1. Wobble the edges of the letters */}
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" result="rough" />
            {/* 2. Punch tiny chalk-dust holes in the letters */}
            <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed={seed + 5} result="grain" />
            <feColorMatrix
              in="grain"
              type="matrix"
              values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${grain}`}
              result="grainAlpha"
            />
            <feComposite in="rough" in2="grainAlpha" operator="in" />
          </filter>
        ))}
      </defs>
    </svg>
  )
}
