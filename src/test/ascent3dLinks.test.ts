import { peakSlug, ascent3dParams, findAscentFor3d } from '../lib/ascent3dLinks'
import { climbedPeaks } from '../data/spsUtils'
import spsData from '../data/sps-peaks.json'

describe('3D view links', () => {
  it('slugs peak names', () => {
    expect(peakSlug('Mount Humphreys')).toBe('mount-humphreys')
    expect(peakSlug("Dicks Peak")).toBe('dicks-peak')
  })

  it('round-trips every ascent that has a route', () => {
    const tracked = climbedPeaks.flatMap(p => p.ascents.filter(a => a.track).map(a => ({ p, a })))
    expect(tracked.length).toBeGreaterThan(0)
    for (const { p, a } of tracked) {
      const params = ascent3dParams(p, a)
      const found = findAscentFor3d(params['3d'], params.date)
      expect(found?.peak.name).toBe(p.name)
      expect(found?.ascent.date).toBe(a.date)
    }
  })

  it('ignores unknown peaks and peaks without a route', () => {
    expect(findAscentFor3d('not-a-peak')).toBeNull()
    // A peak that's never been climbed has no route
    const unclimbed = spsData.regions.flatMap(r => r.peaks).find(p => p.ascents.length === 0)
    expect(findAscentFor3d(peakSlug(unclimbed.name))).toBeNull()
    // Every climbed peak has a route as of 2026-12; this guards new ascents logged without one
    const noRoute = climbedPeaks.find(p => !p.ascents.some(a => a.track))
    if (noRoute) expect(findAscentFor3d(peakSlug(noRoute.name))).toBeNull()
  })
})
