import { simplifyLine, buildTrackGeoJSON } from '../../scripts/peak-enrich-utils.js'

describe('simplifyLine', () => {
  it('drops collinear points and keeps the endpoints', () => {
    const pts = [[-118.5, 37.0], [-118.4995, 37.0], [-118.499, 37.0], [-118.4985, 37.0]]
    expect(simplifyLine(pts, 1)).toEqual([pts[0], pts[3]])
  })

  it('keeps a corner that deviates more than the tolerance', () => {
    const pts = [[-118.5, 37.0], [-118.499, 37.001], [-118.498, 37.0]]
    expect(simplifyLine(pts, 5)).toHaveLength(3)
  })
})

describe('buildTrackGeoJSON', () => {
  it('returns null without GPS records', () => {
    expect(buildTrackGeoJSON([{ altitude: 3000 }])).toBeNull()
  })

  it('builds a LineString with elevation and a bbox', () => {
    const records = [
      { position_lat: 37.0, position_long: -118.5, altitude: 3000.4 },
      { position_lat: 37.001, position_long: -118.499, enhanced_altitude: 3050.6, altitude: 1 },
      { position_lat: 37.002, position_long: -118.5 },
    ]
    const f = buildTrackGeoJSON(records, { toleranceM: 1 })
    expect(f.geometry.type).toBe('LineString')
    expect(f.geometry.coordinates[0]).toEqual([-118.5, 37, 3000])
    expect(f.geometry.coordinates[1]).toEqual([-118.499, 37.001, 3051])
    expect(f.geometry.coordinates[2]).toEqual([-118.5, 37.002])
    expect(f.bbox).toEqual([-118.5, 37, -118.499, 37.002])
  })
})
