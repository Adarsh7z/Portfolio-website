import { useEffect, useRef } from 'react'

/* The hero's ground: a field of dots laid on a plane that rolls in slow, layered swells, seen low from the
   front so it runs off towards a horizon. The same dot as the education globe and the logo mark. The pointer
   lifts the dots under it a little. All the motion is in the vertex shader, so a frame costs almost nothing;
   it stops off screen and in a hidden tab, and under reduced motion it draws one still frame. The CSS haze on
   .hero__field stays under it, so the hero is never an empty ground before (or without) WebGL. */
export default function HeroField() {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let cleanup = () => {}
    const start = () => import('../lib/three-lite.js').then((THREE) => {
      if (disposed) return
      try { cleanup = mount(THREE, host) } catch (e) { console.warn('hero field:', e) }
    })
    // after the first paint, so the words and the entrance are never held up by the 3D library
    const t = setTimeout(() => (window.requestIdleCallback || ((f) => f()))(start, { timeout: 1200 }), 120)
    return () => { disposed = true; clearTimeout(t); cleanup() }
  }, [])

  return <div ref={hostRef} className="hero__field" aria-hidden="true" />
}

const VERT = /* glsl */`
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uLift;
  uniform float uSize;
  attribute vec2 aGrid;
  varying float vAlpha;
  varying float vLit;
  void main() {
    vec3 p = vec3(aGrid.x, 0.0, aGrid.y);
    float t = uTime;
    float y = sin(p.x * 0.42 + t * 0.55) * 0.34
            + sin(p.z * 0.62 - t * 0.72) * 0.26
            + sin((p.x * 0.8 + p.z) * 0.31 + t * 0.38) * 0.42;
    float d = distance(p.xz, uMouse);
    float lift = uLift * exp(-d * d * 0.28);
    p.y = y + lift;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    gl_PointSize = clamp(uSize / depth, 1.0, 7.0);
    float far = smoothstep(26.0, 6.0, depth);
    float side = 1.0 - smoothstep(9.0, 15.0, abs(p.x));
    vLit = smoothstep(-0.5, 1.1, y + lift * 1.4);
    vAlpha = far * side * (0.42 + 0.58 * vLit);
  }
`
const FRAG = /* glsl */`
  precision mediump float;
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying float vAlpha;
  varying float vLit;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = dot(c, c);
    if (r > 0.25) discard;
    float soft = smoothstep(0.25, 0.08, r);
    gl_FragColor = vec4(mix(uColor, uHot, 0.35 + vLit * 0.65), vAlpha * soft);
  }
`

function css(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return v || fallback
}

function mount(THREE, host) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setClearColor(0x000000, 0)
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
  camera.position.set(0, 2.1, 6.2)
  camera.lookAt(0, -0.2, -6)

  // the grid: denser across than deep, so the rows read as lines running to the horizon
  const COLS = 150, ROWS = 64, W = 30, Z0 = 4, Z1 = -26
  const grid = new Float32Array(COLS * ROWS * 2)
  let i = 0
  for (let r = 0; r < ROWS; r++) {
    const z = Z0 + (Z1 - Z0) * (r / (ROWS - 1))
    for (let c = 0; c < COLS; c++) { grid[i++] = -W / 2 + W * (c / (COLS - 1)); grid[i++] = z }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2))
  // three.js wants a position attribute for its bounds; the shader builds the real one
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COLS * ROWS * 3), 3))
  geo.boundingSphere = null
  const uniforms = {
    uTime: { value: 8 }, uMouse: { value: { x: 99, y: 99 } }, uLift: { value: 0 }, uSize: { value: 26 },
    uColor: { value: new THREE.Color(css('--p-muted', '#8f9aaa')) },
    uHot: { value: new THREE.Color(css('--p-accent', '#a7c4e8')) },
  }
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  scene.add(points)

  let w = 0, h = 0
  function size() {
    const r = host.getBoundingClientRect()
    w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // a phone is narrow: pull back so the swell still spans the frame
    camera.fov = w < 640 ? 58 : 42
    camera.updateProjectionMatrix()
    uniforms.uSize.value = 26 * renderer.getPixelRatio() * (h / 820)
  }
  size()

  // the pointer, as the spot on the plane under it
  const target = { x: 99, y: 99 }, ray = new THREE.Vector3()
  let lift = 0, liftTo = 0
  function onMove(e) {
    const r = host.getBoundingClientRect()
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = -((e.clientY - r.top) / r.height) * 2 + 1
    if (nx < -1 || nx > 1 || ny < -1 || ny > 1) { liftTo = 0; return }
    ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize()
    if (ray.y >= -0.01) { liftTo = 0; return }
    const k = -camera.position.y / ray.y
    target.x = camera.position.x + ray.x * k; target.y = camera.position.z + ray.z * k
    liftTo = 0.9
  }
  const onLeave = () => { liftTo = 0 }

  let raf = 0, visible = true, last = performance.now(), clock = 8
  const m = uniforms.uMouse.value
  function frame(now) {
    raf = 0
    const dt = Math.max(0, Math.min(64, now - last)); last = now
    clock += dt / 1000
    uniforms.uTime.value = clock
    lift += (liftTo - lift) * Math.min(1, dt / 260)
    if (m.x === 99) { m.x = target.x; m.y = target.y }
    m.x += (target.x - m.x) * Math.min(1, dt / 180); m.y += (target.y - m.y) * Math.min(1, dt / 180)
    uniforms.uLift.value = lift
    renderer.render(scene, camera)
    if (visible && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const play = () => { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(frame) } }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play() })
  io.observe(host)
  const onVis = () => { if (!document.hidden) play() }
  document.addEventListener('visibilitychange', onVis)
  const ro = new ResizeObserver(() => { size(); if (reduced) renderer.render(scene, camera) })
  ro.observe(host)
  if (!reduced) {
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
  }

  if (reduced) renderer.render(scene, camera); else play()
  requestAnimationFrame(() => host.classList.add('is-on'))

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
    document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    geo.dispose(); mat.dispose(); renderer.dispose()
    renderer.domElement.remove()
  }
}
