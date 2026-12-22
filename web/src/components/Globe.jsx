import { useEffect, useRef, useState } from 'react'

/* The education globe: land as dots (Natural Earth 110m, precomputed in scripts/land-dots.mjs), two arcs from
   Hyderabad, one to Ithaca (Cornell, 2024) and one to Singapore (NUS, 2025), with a pulse running along each.
   It turns slowly, can be dragged, pauses on the button, stops when off screen and stands still under reduced
   motion. Three.js and the dots load only when the section nears the screen. */
const PLACES = [
  { key: 'hyd', name: 'Hyderabad', note: 'Home', lat: 17.385, lon: 78.4867 },
  { key: 'ith', name: 'Ithaca', note: 'Cornell, 2024', lat: 42.444, lon: -76.5019 },
  { key: 'sin', name: 'Singapore', note: 'NUS, 2025', lat: 1.3521, lon: 103.8198 },
]

export default function Globe() {
  const hostRef = useRef(null)
  const labelRefs = useRef({})
  const api = useRef(null)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    Promise.all([import('../lib/three-lite.js'), import('../data/land-dots.json')]).then(([THREE, dots]) => {
      if (disposed || !hostRef.current) return
      try { cleanup = mount(THREE, dots.default || dots, hostRef.current, labelRefs.current, reduced, api) }
      catch (e) { console.warn('globe:', e); setFailed(true) }
    }).catch(() => setFailed(true))
    return () => { disposed = true; cleanup() }
  }, [reduced])

  useEffect(() => { api.current?.setPaused(paused) }, [paused])

  if (failed) {
    return (
      <div className="globe__fallback" aria-hidden="true">
        {PLACES.map((p) => <p key={p.key}><strong>{p.name}</strong> · {p.note}</p>)}
      </div>
    )
  }
  return (
    <>
      <div ref={hostRef} className="tw:absolute tw:inset-0" aria-hidden="true" />
      {PLACES.map((p) => (
        <span key={p.key} className="globe__label" aria-hidden="true" style={{ opacity: 0 }} ref={(el) => { labelRefs.current[p.key] = el }}>
          {p.name}<small>{p.note}</small>
        </span>
      ))}
      {!reduced && (
        <button type="button" className="globe__pause" aria-pressed={paused} aria-label={paused ? 'Turn the globe' : 'Stop the globe'} onClick={() => setPaused((v) => !v)}>
          {paused
            ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.8v8.4c0 .5.6.8 1 .5l6.6-4.2c.4-.3.4-.8 0-1.1L4 1.3c-.4-.3-1 0-1 .5Z" fill="currentColor" /></svg>
            : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.5 2v8M8.5 2v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
        </button>
      )}
    </>
  )
}

function css(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

function mount(THREE, flat, host, labels, reduced, api) {
  const R = 1
  const toVec = (lat, lon, r = R) => {
    const phi = (90 - lat) * Math.PI / 180
    const theta = (lon + 180) * Math.PI / 180
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta))
  }

  // ink on paper, read from the page's theme (the component remounts when the theme changes)
  const ink = new THREE.Color(css('--g-dots', '#5d5d57'))
  const accent = new THREE.Color(css('--ink', '#121211'))
  const sphereCol = new THREE.Color(css('--g-sphere', '#dfdfd9'))

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 0, 4.1)

  const globe = new THREE.Group()
  const tilt = new THREE.Group()
  tilt.add(globe)
  scene.add(tilt)

  // the sphere itself, one step off the frame's ground, hides the dots on the far side
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.995, 64, 48), new THREE.MeshBasicMaterial({ color: sphereCol })))

  // a hairline ring round the sphere's edge
  const rim = new THREE.Mesh(new THREE.RingGeometry(R * 1.0, R * 1.006, 128), new THREE.MeshBasicMaterial({ color: ink, transparent: true, opacity: 0.18 }))
  scene.add(rim)

  // land dots: round points, sized in pixels
  const n = flat.length / 2
  const pos = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { const v = toVec(flat[i * 2], flat[i * 2 + 1], R * 1.001); pos.set([v.x, v.y, v.z], i * 3) }
  const dotGeo = new THREE.BufferGeometry()
  dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const dpr = renderer.getPixelRatio()
  const dotMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: ink }, uSize: { value: 2.6 * dpr } },
    vertexShader: 'uniform float uSize; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = uSize; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uColor; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); if (d > 0.5) discard; float a = smoothstep(0.5, 0.36, d); gl_FragColor = vec4(uColor, 0.8 * a); }',
    transparent: true, depthWrite: false,
  })
  globe.add(new THREE.Points(dotGeo, dotMat))

  // the three places: a solid dot and a ring that breathes
  const placeVecs = {}
  const rings = []
  for (const p of PLACES) {
    const v = toVec(p.lat, p.lon, R * 1.004)
    placeVecs[p.key] = v
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.018, 24), new THREE.MeshBasicMaterial({ color: p.key === 'hyd' ? ink : accent }))
    dot.position.copy(v); dot.lookAt(v.clone().multiplyScalar(2)); globe.add(dot)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.038, 40), new THREE.MeshBasicMaterial({ color: p.key === 'hyd' ? ink : accent, transparent: true, opacity: 0.6, side: THREE.DoubleSide }))
    ring.position.copy(v); ring.lookAt(v.clone().multiplyScalar(2)); globe.add(ring); rings.push(ring)
  }

  // the arcs: great circles lifted off the surface, a tube each, and a pulse that runs along them
  const arcs = []
  for (const to of ['ith', 'sin']) {
    const a = placeVecs.hyd.clone().normalize(), b = placeVecs[to].clone().normalize()
    const angle = a.angleTo(b)
    const lift = 0.06 + angle * 0.1
    const pts = []
    for (let i = 0; i <= 96; i++) {
      const t = i / 96
      const v = slerp(THREE, a, b, angle, t).multiplyScalar(R * (1.004 + Math.sin(Math.PI * t) * lift))
      pts.push(v)
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0055, 8, false), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.85 }))
    globe.add(tube)
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshBasicMaterial({ color: accent }))
    globe.add(pulse)
    arcs.push({ curve, pulse, offset: to === 'sin' ? 0.5 : 0 })
  }

  // face Hyderabad, turned a little west so both arcs read, tipped to show the north
  const face = placeVecs.hyd.clone()
  let rotY = -Math.atan2(face.x, face.z) - 0.55
  let rotX = 0.42
  tilt.rotation.x = rotX

  const v3 = new THREE.Vector3()
  const camDir = new THREE.Vector3()
  function place() {
    const w = host.clientWidth, h = host.clientHeight
    camDir.copy(camera.position).normalize()
    for (const p of PLACES) {
      const el = labels[p.key]
      if (!el) continue
      v3.copy(placeVecs[p.key]).applyMatrix4(globe.matrixWorld)
      const facing = v3.clone().normalize().dot(camDir)
      v3.project(camera)
      el.style.transform = `translate(${((v3.x + 1) / 2) * w}px, ${((1 - v3.y) / 2) * h}px) translate(-50%, calc(-100% - 12px))`
      el.style.opacity = facing > 0.25 ? String(Math.min(1, (facing - 0.25) * 5)) : '0'
    }
  }

  function size() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // the sphere and its arcs (about 1.3 radii) fit the narrower side of the box, with a margin
    const vHalf = (camera.fov / 2) * Math.PI / 180
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect)
    camera.position.z = 1.34 / Math.sin(Math.min(vHalf, hHalf))
    camera.updateProjectionMatrix()
  }

  let t0 = performance.now()
  let clock = 0
  let paused = false
  let visible = true
  let dragging = false
  let raf = 0
  let compiled = false

  function draw(dt) {
    if (!compiled) return
    if (!dragging && !paused && !reduced) rotY += dt * 0.00007
    globe.rotation.y = rotY
    tilt.rotation.x = rotX
    if (!reduced && !paused) clock += dt
    for (const a of arcs) {
      const t = (((clock / 2600) + a.offset) % 1 + 1) % 1
      a.pulse.position.copy(a.curve.getPointAt(t))
      a.pulse.scale.setScalar(0.6 + Math.sin(Math.PI * t) * 0.6)
    }
    rings.forEach((r, i) => { const s = 1 + 0.35 * (0.5 + 0.5 * Math.sin(clock / 700 + i)); r.scale.setScalar(reduced ? 1 : s) })
    rim.lookAt(camera.position)
    scene.updateMatrixWorld()
    renderer.render(scene, camera)
    place()
  }
  function loop(now) {
    const dt = Math.max(0, Math.min(64, now - t0)); t0 = now
    draw(dt)
    raf = (visible && (!paused || dragging) && !reduced) ? requestAnimationFrame(loop) : 0
  }
  function kick() { if (!raf && compiled) { t0 = performance.now(); raf = requestAnimationFrame(loop) } }

  // the shaders compile in the background first, so the scroll never waits for them
  let gone = false
  const begin = () => { if (gone) return; compiled = true; draw(0); if (!reduced) kick() }
  size()
  renderer.compileAsync(scene, camera).then(begin, begin)

  // drag to turn (pointer events: mouse, pen and touch; a vertical swipe still scrolls the page)
  let px = 0, py = 0
  const el = renderer.domElement
  const down = (e) => { dragging = true; px = e.clientX; py = e.clientY; el.setPointerCapture?.(e.pointerId); kick() }
  const move = (e) => {
    if (!dragging) return
    rotY += (e.clientX - px) * 0.006
    rotX = Math.max(-0.2, Math.min(1.0, rotX + (e.clientY - py) * 0.004))
    px = e.clientX; py = e.clientY
    if (reduced) draw(0)
  }
  const up = () => { dragging = false; if (reduced) draw(0) }
  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)

  const ro = new ResizeObserver(() => { size(); draw(0) })
  ro.observe(host)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduced) kick() })
  io.observe(host)

  api.current = { setPaused(v) { paused = v; if (!v) kick(); else draw(0) } }

  return () => {
    gone = true
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
    el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
    renderer.dispose(); el.remove(); api.current = null
  }
}

function slerp(THREE, a, b, angle, t) {
  const s = Math.sin(angle)
  if (s < 1e-6) return a.clone()
  return a.clone().multiplyScalar(Math.sin((1 - t) * angle) / s).add(b.clone().multiplyScalar(Math.sin(t * angle) / s))
}
