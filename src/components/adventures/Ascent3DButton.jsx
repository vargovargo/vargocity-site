import { lazy, Suspense } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { PARAM, ascent3dParams, findAscentFor3d } from '../../lib/ascent3dLinks'

// MapLibre (~250 KB gzipped) only loads when someone opens a 3D view
const Ascent3DView = lazy(() => import('./Ascent3DView'))

/**
 * "View in 3D" link for a logged ascent, shown only for ascents with a GPS
 * route (`ascent.track`, written by scripts/track-from-fit.js). Opening puts
 * the view in the URL, so the address bar is always a shareable link and the
 * browser's Back button closes it. <Ascent3DOverlay> does the rendering.
 */
export default function Ascent3DButton({ peak, ascent }) {
  const [, setSearchParams] = useSearchParams()
  if (!ascent.track || !peak.lat || !peak.lng) return null

  function open(e) {
    e.stopPropagation()
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.delete('date')
      for (const [k, v] of Object.entries(ascent3dParams(peak, ascent))) next.set(k, v)
      return next
    }, { state: { opened3dInApp: true }, preventScrollReset: true })
  }

  return (
    <button
      onClick={open}
      style={{
        fontSize: 11, color: 'var(--c-text-body)', background: 'none', border: 'none',
        padding: 0, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 2,
      }}
    >
      View in 3D
    </button>
  )
}

/** Renders the 3D view named by ?3d=… (mount once, on the Adventures page). */
export function Ascent3DOverlay() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const match = findAscentFor3d(searchParams.get(PARAM), searchParams.get('date'))
  if (!match) return null

  function close() {
    // Opened from a button on this page: step back so Back/Forward stay tidy.
    // Arrived via a shared link: just drop the params.
    if (location.state?.opened3dInApp) {
      navigate(-1)
    } else {
      setSearchParams(prev => {
        const next = new URLSearchParams(prev)
        next.delete(PARAM)
        next.delete('date')
        return next
      }, { replace: true, preventScrollReset: true })
    }
  }

  // Portal: keeps the fixed overlay clear of transformed/overflow containers
  return createPortal(
    <Suspense fallback={null}>
      <Ascent3DView
        key={`${match.peak.name}-${match.ascent.date}`}
        peak={match.peak}
        ascent={match.ascent}
        onClose={close}
      />
    </Suspense>,
    document.body,
  )
}
