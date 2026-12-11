import { lazy, Suspense, useState } from 'react'
import { createPortal } from 'react-dom'

// MapLibre (~250 KB gzipped) only loads when someone opens a 3D view
const Ascent3DView = lazy(() => import('./Ascent3DView'))

/**
 * "View in 3D" link for a logged ascent. Pilot: shown only for ascents
 * that have a GPS route (`ascent.track`, written by scripts/track-from-fit.js).
 */
export default function Ascent3DButton({ peak, ascent }) {
  const [open, setOpen] = useState(false)
  if (!ascent.track || !peak.lat || !peak.lng) return null

  return (
    <>
      <button
        onClick={e => { e.stopPropagation(); setOpen(true) }}
        style={{
          fontSize: 11, color: 'var(--c-text-body)', background: 'none', border: 'none',
          padding: 0, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 2,
        }}
      >
        View in 3D
      </button>
      {/* Portal: the map panels sit inside transformed/overflow containers,
          which would clip a position:fixed overlay */}
      {open && createPortal(
        <Suspense fallback={null}>
          <Ascent3DView peak={peak} ascent={ascent} onClose={() => setOpen(false)} />
        </Suspense>,
        document.body,
      )}
    </>
  )
}
