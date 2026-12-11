import { climbedPeaks } from '../data/spsUtils'

// Shareable 3D-view links: /adventures?3d=mount-humphreys
// A `date` param is added only when a peak has more than one ascent with a route.

export const PARAM = '3d'

export function peakSlug(name) {
  return name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const tracked = peak => (peak.ascents || []).filter(a => a.track)

/** Search params that open this ascent's 3D view */
export function ascent3dParams(peak, ascent) {
  const params = { [PARAM]: peakSlug(peak.name) }
  const full = climbedPeaks.find(p => p.name === peak.name) || peak
  if (tracked(full).length > 1) params.date = ascent.date
  return params
}

/** Absolute, shareable URL for an ascent's 3D view */
export function ascent3dUrl(peak, ascent) {
  const base = new URL(`${import.meta.env.BASE_URL || '/'}adventures`, window.location.origin)
  for (const [k, v] of Object.entries(ascent3dParams(peak, ascent))) base.searchParams.set(k, v)
  return base.toString()
}

/** Resolve ?3d=<slug>[&date=YYYY-MM-DD] to { peak, ascent }, or null */
export function findAscentFor3d(slug, date) {
  if (!slug) return null
  const peak = climbedPeaks.find(p => peakSlug(p.name) === slug)
  if (!peak?.lat || !peak?.lng) return null
  const options = tracked(peak)
  if (options.length === 0) return null
  const ascent = (date && options.find(a => a.date === date)) ||
    options.reduce((latest, a) => (a.date > latest.date ? a : latest))
  return { peak, ascent }
}
