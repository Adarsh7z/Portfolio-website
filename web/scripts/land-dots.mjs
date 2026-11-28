// Builds src/data/land-dots.json: points on a Fibonacci sphere that fall on land (Natural Earth 110m via world-atlas).
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)))
const land = feature(topo, topo.objects.land)
const polys = []
for (const f of land.features) {
  const g = f.geometry
  if (g.type === 'Polygon') polys.push(g.coordinates)
  else for (const p of g.coordinates) polys.push(p)
}
const inRing = (x, y, ring) => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const onLand = (lon, lat) => polys.some(p => inRing(lon, lat, p[0]) && !p.slice(1).some(h => inRing(lon, lat, h)))
const N = 16000, out = []
const golden = Math.PI * (3 - Math.sqrt(5))
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i
  const lat = Math.asin(y) * 180 / Math.PI
  const lon = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180 / Math.PI) + 540) % 360 - 180
  if (lat < -60) continue // leave Antarctica out
  if (onLand(lon, lat)) out.push(+lat.toFixed(2), +lon.toFixed(2))
}
writeFileSync(new URL('../src/data/land-dots.json', import.meta.url), JSON.stringify(out))
console.log('land dots:', out.length / 2)
