// Owner: Claude (temporary dev tool, delete in Phase 10)
// Small box in the bottom-left corner that shows the active section and the window size.
// It only appears while running `npm run dev`.

import { useEffect, useState } from 'react'
import { useStage } from '../../context/StageContext'

export default function DebugBadge() {
  const { activeSection } = useStage()
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })

  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        left: 8,
        bottom: 8,
        zIndex: 200,
        padding: '4px 8px',
        font: '12px monospace',
        color: '#7CFC00',
        background: 'rgba(0,0,0,0.75)',
        pointerEvents: 'none',
      }}
    >
      {activeSection} | {size.w}x{size.h}
    </div>
  )
}
