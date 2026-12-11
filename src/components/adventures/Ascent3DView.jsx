import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import mlcontour from 'maplibre-contour'
import 'maplibre-gl/dist/maplibre-gl.css'
import { climbedPeaks } from '../../data/spsUtils'
import { ascent3dUrl } from '../../lib/ascent3dLinks'
// MapLibre 6 ships its worker as a separate ES module; let Vite bundle it
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

maplibregl.setWorkerUrl(maplibreWorkerUrl)

// ── Terrain source ────────────────────────────────────────────────────────────
// Mapterhorn: open global terrain tiles (Terrarium-encoded WebP, 512px).
// Direct use of tiles.mapterhorn.com is permitted and not rate-limited
// (mapterhorn.com/faq). In the Sierra the tiles go to z16 (~1 m lidar);
// z15 is plenty for a hike-scale view and halves the tile count.
const DEM_URL = 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'
const DEM_MAXZOOM = 15
const ATTRIBUTION = '<a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">© Mapterhorn</a>'

const HILLSHADE_METHODS = ['standard', 'basic', 'combined', 'igor', 'multidirectional']
const DEFAULT_HILLSHADE = 'igor'

const FEET_PER_METER = 3.28084
const BASE_URL = import.meta.env.BASE_URL || '/'

// One DemSource for the whole app: it registers global maplibre protocols and
// computes contour tiles in a shared web worker.
let demSource = null
function getDemSource() {
  if (!demSource) {
    demSource = new mlcontour.DemSource({
      url: DEM_URL,
      encoding: 'terrarium',
      maxzoom: DEM_MAXZOOM,
      sparse: true,     // fall back to a lower zoom wherever high-res data is missing
      worker: true,
      cacheSize: 100,
    })
    demSource.setupMaplibre(maplibregl)
  }
  return demSource
}

// Read theme tokens at runtime: map styles are JSON and can't use var(--…)
function themeColors() {
  const css = getComputedStyle(document.documentElement)
  const v = name => css.getPropertyValue(name).trim()
  return {
    bg: v('--c-bg'),
    text: v('--c-text'),
    body: v('--c-text-body'),
    muted: v('--c-text-muted'),
    light: v('--c-text-light'),
    border: v('--c-border'),
    accent: v('--c-accent'),
    surface: v('--c-surface'),
  }
}

function hillshadeMethodFromUrl() {
  const m = new URLSearchParams(window.location.search).get('shade')
  return HILLSHADE_METHODS.includes(m) ? m : DEFAULT_HILLSHADE
}

function buildStyle(c, hillshadeMethod) {
  const contours = getDemSource()
  return {
    version: 8,
    sources: {
      // Terrain and hillshade use separate sources (MapLibre's recommendation)
      terrain: {
        type: 'raster-dem', tiles: [DEM_URL], encoding: 'terrarium',
        tileSize: 512, maxzoom: DEM_MAXZOOM, attribution: ATTRIBUTION,
      },
      hillshade: {
        type: 'raster-dem', tiles: [DEM_URL], encoding: 'terrarium',
        tileSize: 512, maxzoom: DEM_MAXZOOM,
      },
      contours: {
        type: 'vector',
        tiles: [
          contours.contourProtocolUrl({
            multiplier: FEET_PER_METER,
            // zoom: [minor, major] in feet. Coarser when zoomed out so
            // the lines don't merge into a grey wash.
            thresholds: {
              10: [500, 2000],
              11: [200, 1000],
              12: [200, 1000],
              13: [100, 500],
            },
            elevationKey: 'ele',
            levelKey: 'level',
            contourLayer: 'contours',
          }),
        ],
        maxzoom: 16,
      },
    },
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': c.bg } },
      {
        id: 'hillshade',
        type: 'hillshade',
        source: 'hillshade',
        paint: {
          'hillshade-method': hillshadeMethod,
          'hillshade-shadow-color': c.body,
          'hillshade-highlight-color': c.surface,
          'hillshade-accent-color': c.muted,
          'hillshade-exaggeration': 0.6,
        },
      },
      {
        id: 'contours-minor',
        type: 'line',
        source: 'contours',
        'source-layer': 'contours',
        filter: ['==', ['get', 'level'], 0],
        paint: { 'line-color': c.text, 'line-opacity': 0.14, 'line-width': 0.6 },
      },
      {
        id: 'contours-major',
        type: 'line',
        source: 'contours',
        'source-layer': 'contours',
        filter: ['>', ['get', 'level'], 0],
        paint: { 'line-color': c.text, 'line-opacity': 0.32, 'line-width': 1.1 },
      },
    ],
  }
}

// Initial compass bearing (degrees) from point a to point b, both [lng, lat]
function bearingBetween([lng1, lat1], [lng2, lat2]) {
  const toRad = d => d * Math.PI / 180
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2))
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1))
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360
}

// Other peaks summited on the same outing (they share the route file)
function companionPeaks(peak, ascent) {
  if (!ascent.track) return []
  const seq = p => p.ascents.find(a => a.track === ascent.track)?.sequence ?? 0
  return climbedPeaks
    .filter(p => p.name !== peak.name && p.lat && p.lng && p.ascents.some(a => a.track === ascent.track))
    .sort((a, b) => seq(a) - seq(b))
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })
}

export default function Ascent3DView({ peak, ascent, onClose }) {
  const containerRef = useRef(null)
  const [webglOk] = useState(() => {
    try {
      const canvas = document.createElement('canvas')
      return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    } catch {
      return false
    }
  })
  const [trackMissing, setTrackMissing] = useState(false)
  const [shareState, setShareState] = useState(null) // null | 'copied' | 'failed'

  // Tab title names the peak while the view is open
  useEffect(() => {
    const prev = document.title
    document.title = `${peak.name} in 3D — vargocity`
    return () => { document.title = prev }
  }, [peak.name])

  async function share() {
    const url = ascent3dUrl(peak, ascent)
    const title = `${peak.name} in 3D`
    // Phones: the system share sheet. Desktop: copy to clipboard.
    if (navigator.share && window.matchMedia?.('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }) } catch { /* dismissed */ }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareState('copied')
    } catch {
      setShareState('failed')
      window.prompt('Copy this link:', url)
    }
    setTimeout(() => setShareState(null), 2000)
  }

  // Close on Escape; stop the page scrolling underneath
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  useEffect(() => {
    if (!webglOk) return
    let map
    let orbitFrame = null
    let cancelled = false
    const c = themeColors()

    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: buildStyle(c, hillshadeMethodFromUrl()),
        center: [peak.lng, peak.lat],
        zoom: 13,
        pitch: 62,
        bearing: -20,
        maxPitch: 80,
        attributionControl: { compact: true },
      })
    } catch (e) {
      console.warn('[Ascent3DView] map failed to start', e)
      return
    }
    // Expose for debugging / screenshot scripts in dev
    if (import.meta.env.DEV) window.__ascentMap = map

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right')
    map.addControl(new maplibregl.TerrainControl({ source: 'terrain', exaggeration: 1.3 }), 'top-right')

    // Slow orbit until the visitor touches the map (skipped for reduced motion)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    function stopOrbit() {
      if (orbitFrame) cancelAnimationFrame(orbitFrame)
      orbitFrame = null
    }
    function orbit() {
      map.setBearing(map.getBearing() + 0.04)
      orbitFrame = requestAnimationFrame(orbit)
    }
    for (const ev of ['mousedown', 'touchstart', 'wheel']) {
      map.getCanvasContainer().addEventListener(ev, stopOrbit, { passive: true })
    }

    map.on('load', async () => {
      map.setTerrain({ source: 'terrain', exaggeration: 1.3 })

      let track = null
      if (ascent.track) {
        try {
          const res = await fetch(BASE_URL + ascent.track.replace(/^\//, ''))
          if (res.ok) track = await res.json()
        } catch { /* fall through to peak-only view */ }
      }
      if (cancelled) return

      if (track) {
        map.addSource('track', { type: 'geojson', data: track })
        map.addLayer({
          id: 'track-casing', type: 'line', source: 'track',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': c.surface, 'line-width': 5, 'line-opacity': 0.9 },
        })
        map.addLayer({
          id: 'track', type: 'line', source: 'track',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: { 'line-color': c.accent, 'line-width': 2.5 },
        })
        const [w, s, e, n] = track.bbox
        // Keep the summit in frame even if the track stops short of it
        const bounds = new maplibregl.LngLatBounds([w, s], [e, n]).extend([peak.lng, peak.lat])
        // Look from the trailhead toward the summit: the climb as you saw it.
        // Extra top padding because pitch foreshortens the far (summit) side.
        const bearing = bearingBetween(track.geometry.coordinates[0], [peak.lng, peak.lat])
        map.fitBounds(bounds, {
          padding: { top: 140, bottom: 40, left: 60, right: 60 },
          pitch: 62, bearing, duration: 0,
        })
      } else {
        setTrackMissing(Boolean(ascent.track))
      }

      // Summit dot as a map layer (not an HTML Marker) so it sits on the
      // terrain surface rather than at sea level while tiles are loading
      // Multi-peak days: every summit of the outing gets a dot, this one larger
      const summitPoint = (p, main) => ({
        type: 'Feature', properties: { main }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
      })
      map.addSource('summit', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: [
            ...companionPeaks(peak, ascent).map(p => summitPoint(p, false)),
            summitPoint(peak, true),
          ],
        },
      })
      map.addLayer({
        id: 'summit', type: 'circle', source: 'summit',
        paint: {
          'circle-radius': ['case', ['get', 'main'], 6, 4],
          'circle-color': c.accent,
          'circle-stroke-width': 2, 'circle-stroke-color': c.surface,
          'circle-pitch-alignment': 'viewport',
        },
      })

      if (!reduceMotion) map.once('idle', () => { if (!cancelled) orbit() })
    })

    map.on('error', e => {
      // Missing high-zoom tiles are expected (sparse coverage); only log others
      if (e?.error?.status !== 404) console.warn('[Ascent3DView]', e.error || e)
    })

    return () => {
      cancelled = true
      stopOrbit()
      map.remove()
      if (import.meta.env.DEV) delete window.__ascentMap
    }
  }, [peak, ascent, webglOk])

  const s = ascent.strava
  const companions = companionPeaks(peak, ascent)
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${peak.name} in 3D`}
      className="fixed inset-0 z-50 flex flex-col"
      style={{ backgroundColor: 'var(--c-bg)' }}
    >
      <div
        className="flex items-baseline gap-3 px-5 py-3 flex-wrap"
        style={{ borderBottom: '1px solid var(--c-border)' }}
      >
        <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--c-text)' }}>{peak.name}</span>
        {companions.length > 0 && (
          <span style={{ fontSize: 12, color: 'var(--c-text-muted)' }}>
            with {new Intl.ListFormat('en', { type: 'conjunction' }).format(companions.map(p => p.name))}
          </span>
        )}
        <span style={{ fontSize: 12, color: 'var(--c-text-muted)' }}>
          {parseInt(peak.elevation, 10).toLocaleString()} ft · {formatDate(ascent.date)}
        </span>
        {s?.distance_miles && (
          <span style={{ fontSize: 12, color: 'var(--c-text-muted)' }}>
            ↑ {s.elevation_gain_ft?.toLocaleString()} ft · {s.distance_miles} mi · {s.moving_time_hms}
          </span>
        )}
        <button
          onClick={share}
          className="ml-auto"
          aria-label="Share a link to this 3D view"
          style={{
            fontSize: 12, color: 'var(--c-text-body)', background: 'none',
            border: '1px solid var(--c-border)', borderRadius: 3, padding: '3px 10px', cursor: 'pointer',
          }}
        >
          {shareState === 'copied' ? 'Link copied' : 'Share'}
        </button>
        <button
          onClick={onClose}
          aria-label="Close 3D view"
          style={{
            fontSize: 12, color: 'var(--c-text-body)', background: 'none',
            border: '1px solid var(--c-border)', borderRadius: 3, padding: '3px 10px', cursor: 'pointer',
          }}
        >
          Close
        </button>
      </div>

      <div className="relative flex-1">
        {/* Inline style: maplibre-gl.css sets .maplibregl-map { position: relative },
            which outranks Tailwind's layered utilities */}
        <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
        {(!webglOk || trackMissing) && (
          <p
            className="absolute left-4 bottom-4"
            style={{
              fontSize: 12, color: 'var(--c-text-body)', backgroundColor: 'var(--c-surface)',
              border: '1px solid var(--c-border)', borderRadius: 3, padding: '6px 10px',
            }}
          >
            {!webglOk ? '3D view needs WebGL, which this browser doesn’t have turned on.' : 'Route unavailable — showing the summit only.'}
          </p>
        )}
      </div>
    </div>
  )
}
