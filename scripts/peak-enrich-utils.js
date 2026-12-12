/**
 * Shared helpers for enrich-peaks.js and enrich-from-fit.js:
 * unit conversion and SVG elevation sparkline generation.
 */

export function metersToFeet(m) { return Math.round(m * 3.28084) }
export function metersToMiles(m) { return Math.round(m / 1609.344 * 10) / 10 }

export function secondsToHMS(s) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.round(s % 60)
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

/**
 * Generate an SVG elevation sparkline from an array of altitude values (meters).
 * Uses a catmull-rom curve for smooth rendering.
 * Dimensions: 240×60 viewBox. Stroke: #2a4a35, 1.5px. Fill at 20% opacity.
 */
export function generateSparklineSVG(altitudes) {
  if (!altitudes || altitudes.length < 2) return null

  const W = 240
  const H = 60
  const PAD = 4

  const min = Math.min(...altitudes)
  const max = Math.max(...altitudes)
  const range = max - min || 1

  const pts = altitudes.map((alt, i) => ({
    x: (i / (altitudes.length - 1)) * W,
    y: H - PAD - ((alt - min) / range) * (H - PAD * 2),
  }))

  const sampled = downsample(pts, 120)
  const pathD = catmullRomPath(sampled, W, H, PAD)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <path d="${pathD}" stroke="#2a4a35" stroke-width="1.5" fill="#2a4a35" fill-opacity="0.2"/>
</svg>`
}

function downsample(pts, maxPts) {
  if (pts.length <= maxPts) return pts
  const step = pts.length / maxPts
  const result = []
  for (let i = 0; i < maxPts; i++) {
    result.push(pts[Math.round(i * step)])
  }
  result.push(pts[pts.length - 1])
  return result
}

function catmullRomPath(pts, W, H, PAD) {
  if (pts.length < 2) return ''

  const segments = []
  segments.push(`M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`)

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]

    const t = 0.5
    const cp1x = p1.x + (p2.x - p0.x) * t / 3
    const cp1y = p1.y + (p2.y - p0.y) * t / 3
    const cp2x = p2.x - (p3.x - p1.x) * t / 3
    const cp2y = p2.y - (p3.y - p1.y) * t / 3

    segments.push(`C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(p2.x)} ${fmt(p2.y)}`)
  }

  const baseline = H - PAD + 2
  segments.push(`L ${fmt(pts[pts.length - 1].x)} ${baseline}`)
  segments.push(`L ${fmt(pts[0].x)} ${baseline}`)
  segments.push('Z')

  return segments.join(' ')
}

function fmt(n) { return Math.round(n * 10) / 10 }

// ── GPS track → simplified GeoJSON (for the 3D ascent view) ──────────────────

// Approximate metres between two [lng, lat] points (equirectangular; fine at hike scale)
function metersBetween(a, b) {
  const R = 6371000
  const toRad = d => d * Math.PI / 180
  const x = toRad(b[0] - a[0]) * Math.cos(toRad((a[1] + b[1]) / 2))
  const y = toRad(b[1] - a[1])
  return Math.sqrt(x * x + y * y) * R
}

// Perpendicular distance in metres from p to segment a–b
function segmentDistance(p, a, b) {
  const ab = metersBetween(a, b)
  if (ab === 0) return metersBetween(p, a)
  const ap = metersBetween(a, p)
  const bp = metersBetween(b, p)
  // Heron's formula: area → height
  const s = (ab + ap + bp) / 2
  const area = Math.sqrt(Math.max(0, s * (s - ab) * (s - ap) * (s - bp)))
  return (2 * area) / ab
}

// Ramer–Douglas–Peucker, iterative so long tracks don't blow the stack
export function simplifyLine(points, toleranceM = 4) {
  if (points.length <= 2) return points.slice()
  const keep = new Uint8Array(points.length)
  keep[0] = keep[points.length - 1] = 1
  const stack = [[0, points.length - 1]]
  while (stack.length) {
    const [start, end] = stack.pop()
    let maxD = 0, idx = -1
    for (let i = start + 1; i < end; i++) {
      const d = segmentDistance(points[i], points[start], points[end])
      if (d > maxD) { maxD = d; idx = i }
    }
    if (maxD > toleranceM && idx !== -1) {
      keep[idx] = 1
      stack.push([start, idx], [idx, end])
    }
  }
  return points.filter((_, i) => keep[i])
}

/**
 * Build a GeoJSON Feature from .fit records (fit-file-parser output: degrees, metres).
 * Coordinates are [lng, lat, elevation_m]. Returns null when the file has no GPS.
 */
export function buildTrackGeoJSON(records, { toleranceM = 4 } = {}) {
  const pts = (records || [])
    .filter(r => typeof r.position_lat === 'number' && typeof r.position_long === 'number')
    .map(r => [r.position_long, r.position_lat, r.enhanced_altitude ?? r.altitude ?? null])
  if (pts.length < 2) return null

  const coords = simplifyLine(pts, toleranceM).map(([lng, lat, ele]) => [
    Math.round(lng * 1e5) / 1e5,
    Math.round(lat * 1e5) / 1e5,
    ...(typeof ele === 'number' ? [Math.round(ele)] : []),
  ])

  const lngs = coords.map(c => c[0])
  const lats = coords.map(c => c[1])
  return {
    type: 'Feature',
    bbox: [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)],
    properties: { points_raw: pts.length, points: coords.length },
    geometry: { type: 'LineString', coordinates: coords },
  }
}

/**
 * Parse GPX or TCX XML into fit-parser-shaped records
 * ({ position_lat, position_long, altitude, timestamp }) so buildTrackGeoJSON
 * works on them unchanged. Regex-based: both formats are flat enough, and it
 * keeps the scripts dependency-free.
 */
export function parseTrackXML(xml) {
  const num = s => (s == null ? undefined : Number(s))
  const tag = (body, name) => body.match(new RegExp(`<(?:\\w+:)?${name}>([^<]*)</(?:\\w+:)?${name}>`))?.[1]

  if (/<gpx[\s>]/.test(xml)) {
    return [...xml.matchAll(/<trkpt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/trkpt>)/g)].map(([, attrs, body = '']) => ({
      position_lat: num(attrs.match(/\blat="([^"]+)"/)?.[1]),
      position_long: num(attrs.match(/\blon="([^"]+)"/)?.[1]),
      altitude: num(tag(body, 'ele')),
      timestamp: tag(body, 'time'),
    }))
  }
  if (/<TrainingCenterDatabase[\s>]/.test(xml)) {
    return [...xml.matchAll(/<Trackpoint>([\s\S]*?)<\/Trackpoint>/g)].map(([, body]) => ({
      position_lat: num(tag(body, 'LatitudeDegrees')),
      position_long: num(tag(body, 'LongitudeDegrees')),
      altitude: num(tag(body, 'AltitudeMeters')),
      timestamp: tag(body, 'Time'),
    }))
  }
  throw new Error('Not a GPX or TCX document')
}
