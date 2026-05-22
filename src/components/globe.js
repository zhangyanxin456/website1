import * as d3 from 'd3-geo'

export function initGlobe(canvasId = 'globe-canvas') {
  const canvas = document.getElementById(canvasId)
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  let rotation = 0
  let raf

  function resize() {
    const size = canvas.parentElement.clientWidth
    canvas.width = size
    canvas.height = size
  }

  const projection = d3.geoOrthographic()
    .scale(0)
    .clipAngle(90)

  const path = d3.geoPath(projection, ctx)

  // Minimal land geometry (low-res sphere outline only — fallback)
  const sphere = { type: 'Sphere' }

  // Fetch world topojson for land outlines
  let land = null
  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-50m.json')
    .then(r => r.json())
    .then(world => {
      // Convert topojson to geojson using inline decode
      const topo = world
      const arcs = topo.arcs
      const geom = topo.objects.land

      // Simple topojson to geojson (no external dep)
      land = topoToGeo(topo, geom)
      render()
    })
    .catch(() => render()) // fallback: just draw sphere

  function render() {
    cancelAnimationFrame(raf)
    resize()
    const size = canvas.width
    projection
      .scale(size * 0.44)
      .translate([size / 2, size / 2])
      .rotate([rotation, -20])

    ctx.clearRect(0, 0, size, size)

    // Ocean
    ctx.beginPath()
    path(sphere)
    ctx.fillStyle = 'rgba(200,210,230,0.15)'
    ctx.fill()

    // Graticule
    const graticule = d3.geoGraticule()()
    ctx.beginPath()
    path(graticule)
    ctx.strokeStyle = 'rgba(150,160,180,0.1)'
    ctx.lineWidth = 0.5
    ctx.stroke()

    // Land
    if (land) {
      ctx.beginPath()
      path(land)
      ctx.fillStyle = 'rgba(100,110,130,0.4)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(180,190,210,0.3)'
      ctx.lineWidth = 0.5
      ctx.stroke()
    }

    // Outline
    ctx.beginPath()
    path(sphere)
    ctx.strokeStyle = 'rgba(150,160,180,0.2)'
    ctx.lineWidth = 1
    ctx.stroke()

    rotation += 0.15
    raf = requestAnimationFrame(render)
  }

  render()
  window.addEventListener('resize', () => { resize(); })
}

// Minimal inline topojson → geojson converter (avoids extra dep)
function topoToGeo(topology, object) {
  const arcs = topology.arcs
  const transform = topology.transform

  function transformPoint(pt, i) {
    if (!transform) return pt
    const { scale, translate } = transform
    const x = (pt[0] *= scale[0], pt[0] += translate[0], pt[0])
    const y = (pt[1] *= scale[1], pt[1] += translate[1], pt[1])
    return [x, y]
  }

  function decodeArc(index) {
    let arc = arcs[index < 0 ? ~index : index]
    let x = 0, y = 0
    const coords = arc.map(([dx, dy]) => {
      x += dx; y += dy
      const s = transform ? transform.scale : [1, 1]
      const t = transform ? transform.translate : [0, 0]
      return [x * s[0] + t[0], y * s[1] + t[1]]
    })
    return index < 0 ? coords.reverse() : coords
  }

  function geometryToGeo(geom) {
    switch (geom.type) {
      case 'GeometryCollection':
        return { type: 'GeometryCollection', geometries: geom.geometries.map(geometryToGeo) }
      case 'MultiPolygon':
        return {
          type: 'MultiPolygon',
          coordinates: geom.arcs.map(poly =>
            poly.map(ring => ring.flatMap(i => decodeArc(i)))
          )
        }
      case 'Polygon':
        return {
          type: 'Polygon',
          coordinates: geom.arcs.map(ring => ring.flatMap(i => decodeArc(i)))
        }
      default:
        return geom
    }
  }

  return {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', geometry: geometryToGeo(object), properties: {} }]
  }
}
