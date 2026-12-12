/**
 * track-from-fit.js
 * Writes the GPS route from a .fit, .gpx or .tcx file to
 * public/tracks/<activity_id>.geojson and points the named peaks' most recent
 * ascent at it (`ascent.track`). Pass --date YYYY-MM-DD to target an older
 * ascent of a repeat peak instead.
 * The 3D ascent view draws this route over the terrain.
 *
 * Unlike enrich-from-fit.js it leaves the `strava` stats alone, so it is safe
 * to run on ascents that were enriched from the Strava API before July 2026.
 *
 * Usage:
 *   node scripts/track-from-fit.js [--date YYYY-MM-DD] <track-file> <"Peak Name"> [<"Peak Name 2"> ...]
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import FitParser from 'fit-file-parser'
import { buildTrackGeoJSON, parseTrackXML } from './peak-enrich-utils.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PEAKS_PATH = resolve(__dirname, '../src/data/sps-peaks.json')
const TRACK_DIR = resolve(__dirname, '../public/tracks')

const args = process.argv.slice(2)
let date = null
const dateIdx = args.indexOf('--date')
if (dateIdx !== -1) [, date] = args.splice(dateIdx, 2)
const [fitPath, ...peakNames] = args

if (!fitPath || peakNames.length === 0 || (dateIdx !== -1 && !/^\d{4}-\d{2}-\d{2}$/.test(date || ''))) {
  console.error('Usage: node scripts/track-from-fit.js [--date YYYY-MM-DD] <track-file> <"Peak Name"> [<"Peak Name 2"> ...]')
  process.exit(1)
}

function parseFit(path) {
  return new Promise((resolvePromise, reject) => {
    const parser = new FitParser({ force: true, mode: 'list' })
    parser.parse(readFileSync(path), (err, data) => (err ? reject(new Error(err)) : resolvePromise(data)))
  })
}

async function readRecords(path) {
  if (/\.(gpx|tcx)$/i.test(path)) return parseTrackXML(readFileSync(path, 'utf8'))
  return (await parseFit(path)).records
}

function findAscent(data, peakName) {
  for (const region of data.regions) {
    for (const peak of region.peaks) {
      if (peak.name !== peakName) continue
      const ascents = (peak.ascents || []).filter(a => a.strava_url && (!date || a.date === date))
      if (ascents.length === 0) return null
      return ascents.reduce((latest, a) => (a.date > latest.date ? a : latest))
    }
  }
  return null
}

async function main() {
  const track = buildTrackGeoJSON(await readRecords(fitPath))
  if (!track) throw new Error(`No GPS positions found in ${fitPath}`)

  const data = JSON.parse(readFileSync(PEAKS_PATH, 'utf8'))
  let activityId = null
  const targets = []
  for (const peakName of peakNames) {
    const ascent = findAscent(data, peakName)
    if (!ascent) { console.error(`SKIP  ${peakName} — no ascent with strava_url${date ? ` on ${date}` : ''} found`); continue }
    activityId ??= ascent.strava_url.split('/').pop()
    targets.push({ peakName, ascent })
  }
  if (targets.length === 0) { console.error('No matching ascents found. Nothing to do.'); process.exit(1) }

  mkdirSync(TRACK_DIR, { recursive: true })
  writeFileSync(resolve(TRACK_DIR, `${activityId}.geojson`), JSON.stringify(track) + '\n')
  console.log(`Track written → public/tracks/${activityId}.geojson (${track.properties.points_raw} → ${track.properties.points} points)`)

  for (const { peakName, ascent } of targets) {
    ascent.track = `/tracks/${activityId}.geojson`
    console.log(`LINKED ${peakName}`)
  }
  writeFileSync(PEAKS_PATH, JSON.stringify(data, null, 2) + '\n')
}

main().catch(err => { console.error(err.message); process.exit(1) })
