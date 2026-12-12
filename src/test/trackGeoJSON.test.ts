import { simplifyLine, buildTrackGeoJSON, parseTrackXML } from '../../scripts/peak-enrich-utils.js'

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

describe('parseTrackXML', () => {
  it('reads GPX trackpoints', () => {
    const gpx = `<gpx version="1.1"><trk><trkseg>
      <trkpt lat="37.1" lon="-118.5"><ele>3000.4</ele><time>2024-01-01T00:00:00Z</time></trkpt>
      <trkpt lat="37.2" lon="-118.6"><ele>3100</ele></trkpt></trkseg></trk></gpx>`
    expect(parseTrackXML(gpx)).toEqual([
      { position_lat: 37.1, position_long: -118.5, altitude: 3000.4, timestamp: '2024-01-01T00:00:00Z' },
      { position_lat: 37.2, position_long: -118.6, altitude: 3100, timestamp: undefined },
    ])
  })

  it('reads TCX trackpoints and leaves position-less ones unpositioned', () => {
    const tcx = `<TrainingCenterDatabase><Trackpoint><Time>t1</Time><Position>
      <LatitudeDegrees>37.1</LatitudeDegrees><LongitudeDegrees>-118.5</LongitudeDegrees></Position>
      <AltitudeMeters>3000</AltitudeMeters></Trackpoint><Trackpoint><Time>t2</Time></Trackpoint></TrainingCenterDatabase>`
    const recs = parseTrackXML(tcx)
    expect(recs[0]).toEqual({ position_lat: 37.1, position_long: -118.5, altitude: 3000, timestamp: 't1' })
    expect(recs[1].position_lat).toBeUndefined()
  })
})
