// The bleed: one small shader for every place ink spreads through paper. An uneven front of ink runs out from a point
// and, a little behind it, a picture comes up inside the ink. It is used to open photographs, to turn one certificate
// or website into the next, and to pour ink into a row under the pointer. One hidden WebGL canvas does the drawing for
// all of them and copies each frame to that place's own 2D canvas, so the page spends a single context on it.

import { refuseSoftware } from './gpu.js'

const VS = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }'
const FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec2 uFrame, uSizeA, uSizeB, uFitA, uFitB, uOrigin, uMouse, uView;
uniform float uP, uSeed, uHasA, uHasB, uLag, uGray, uHover, uTime, uReach, uGrain, uPad;
uniform vec3 uInk;
vec2 hash (vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0; }
float noise (vec2 p) {
  vec2 i = floor(p), f = fract(p), s = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n = mix(mix(dot(hash(i), f), dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), s.x),
                mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), s.x), s.y);
  return n * 0.8 + 0.5;
}
const mat2 TURN = mat2(1.62, 1.22, -1.22, 1.62);
float fbm (vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = TURN * p + 3.7; a *= 0.5; } return v; }
// fit: x is 1 to cover the frame, 0 to sit inside it; y is the share of the frame it may take
vec2 place (vec2 uv, vec2 img, vec2 fit) {
  float rf = uFrame.x / uFrame.y, ri = img.x / img.y;
  vec2 c = rf > ri ? vec2(1.0, ri / rf) : vec2(rf / ri, 1.0);
  vec2 n = rf > ri ? vec2(rf / ri, 1.0) : vec2(1.0, ri / rf);
  return (uv - 0.5) * mix(n / fit.y, c, fit.x) + 0.5;
}
vec4 picture (sampler2D t, vec2 uv, vec2 img, vec2 fit) {
  vec2 q = place(uv, img, fit);
  vec4 c = texture2D(t, clamp(q, 0.0, 1.0));
  vec2 px = abs(q - 0.5) - 0.5;
  float in_ = step(max(px.x, px.y), 0.0);
  return vec4(c.rgb * c.a * in_, c.a * in_);
}
void main () {
  // the frame sits inside the canvas with uPad of it as margin all round, so ink can run past the picture's edge
  float asp = uFrame.x / uFrame.y;
  vec2 st = (vUv - 0.5) * (uFrame + 2.0 * uPad) / uFrame + 0.5;
  vec2 past = max(abs(st - 0.5) - 0.5, 0.0) * uFrame;
  float in0 = 1.0 - smoothstep(0.0, 1.0, max(past.x, past.y));
  vec2 uv = st;
  vec2 d = uv - uMouse; d.x *= asp;
  float r = length(d);
  uv += normalize(d + 1e-5) * uHover * 0.010 * exp(-r * 6.0) * sin(r * 36.0 - uTime * 3.0);

  uv = (uv - 0.5 - vec2(uView.y, 0.0)) / uView.x + 0.5;

  vec2 w = vec2(st.x * asp, st.y);
  vec2 q = w * uGrain + uSeed;
  float n = fbm(q + fbm(q * 1.6) * 0.7);
  float far = length((w - vec2(uOrigin.x * asp, uOrigin.y)) );
  float front = far / uReach + (n - 0.5) * 0.62;
  float p = uP * (1.66 + uLag) - 0.31;
  // past the picture's edge the ink only gets as far as its longest tongues, and draws back as the picture settles
  float edge = uPad > 0.0 ? max(past.x, past.y) / uPad : 0.0;
  if (edge > 0.0) front += edge * (0.16 + 1.5 * noise(w * 5.0 + uSeed)) + smoothstep(0.42, 0.98, uP) * (0.35 * smoothstep(0.0, 0.22, edge) + edge) * 1.5;
  float inkIn = 1.0 - smoothstep(p - 0.05, p, front);
  float veil = 1.0 - smoothstep(p, p + 0.15, front);
  float picIn = uHasB * (1.0 - smoothstep(p - uLag - 0.2, p - uLag, front + (noise(w * 22.0) - 0.5) * 0.07));

  vec4 a = uHasA > 0.5 ? picture(uA, uv, uSizeA, uFitA) : vec4(0.0);
  vec4 b = uHasB > 0.5 ? picture(uB, uv, uSizeB, uFitB) : vec4(0.0);
  if (uGray > 0.0) { float l = dot(b.rgb, vec3(0.299, 0.587, 0.114)); b.rgb = mix(b.rgb, vec3(clamp((l - 0.5 * b.a) * 1.05 + 0.5 * b.a, 0.0, 1.0)), uGray); }
  // full strength where it pools, thinner where it has run, with a pale veil of water ahead of it
  float pool = uHasB > 0.5 ? mix(0.7, 1.0, smoothstep(0.32, 0.66, fbm(w * 1.7 + uSeed * 1.3))) : 1.0;
  float depth = clamp(inkIn * pool + veil * veil * 0.3 * (1.0 - inkIn), 0.0, 1.0) * (1.0 - smoothstep(0.82, 1.0, edge));
  if (edge > 0.0) depth *= 1.0 - smoothstep(0.74, 0.99, uP + n * 0.12 - 0.06);
  vec4 under = a * (1.0 - depth) + vec4(uInk, 1.0) * depth;
  gl_FragColor = mix(under, b, picIn * in0);
}`

// the program is handed to the driver first and asked about later, so it can compile while the page carries on
let opened = null, shared = null, refused = null
function open() {
  if (opened) return opened
  if (refused) throw refused
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
  if (!gl) throw new Error('no webgl')
  try { refuseSoftware(gl) } catch (e) { refused = e; throw e }
  const p = gl.createProgram()
  for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x) }
  gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p)
  opened = { canvas, gl, p }
  return opened
}
export async function warmBleed() {
  if (shared) return
  const { gl, p } = open(), ext = gl.getExtension('KHR_parallel_shader_compile'), t0 = performance.now()
  while (ext && performance.now() - t0 < 4000 && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 12))
}

// Pictures are decoded and flipped away from the main thread before they are needed; without it, on the spot.
const bitmaps = new WeakMap()
export async function readyPicture(img) {
  if (bitmaps.has(img) || !window.createImageBitmap) return
  if (!(img.complete && img.naturalWidth)) await new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }) })
  // from the file rather than the element: browsers decode an element's picture on the spot, a file's in the background
  try {
    const file = await (await fetch(img.currentSrc || img.src)).blob()
    bitmaps.set(img, await createImageBitmap(file, { imageOrientation: 'flipY', premultiplyAlpha: 'premultiply' }))
  } catch { /* the plain upload does it */ }
}

function studio() {
  if (shared) return shared
  const { canvas, gl, p } = open()
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link')
  gl.useProgram(p)
  const u = {}
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name) }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0)
  gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1)
  const blank = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  const store = new Map()
  function upload(src, t = gl.createTexture()) {
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t)
    const bmp = bitmaps.get(src)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !bmp); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !bmp)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp || src)
    if (bmp) { bitmaps.delete(src); bmp.close() }
    return { t, w: src.naturalWidth || src.width, h: src.naturalHeight || src.height }
  }
  shared = {
    canvas, gl, u, blank, upload,
    // pictures are kept while something on the page still uses them
    hold(img) { let e = store.get(img); if (!e) { e = { ...upload(img), uses: 0 }; store.set(img, e) } e.uses++; return e },
    drop(img) { const e = store.get(img); if (e && --e.uses <= 0) { gl.deleteTexture(e.t); store.delete(img) } },
  }
  canvas.addEventListener('webglcontextlost', () => { shared = null; opened = null })
  return shared
}

const COVER = [1, 1]
let count = 0

// One place on the page where ink bleeds. `canvas` is a plain canvas laid over it; state is set and drawn by hand
// (draw) or run by turn(), which can be called again at any moment: it carries on from exactly what is showing.
export function createBleed(canvas, { ink = [0.07, 0.07, 0.066], fit = COVER, lag = 0.42, gray = 0, grain = 2.4, dpr = 2, pad = 0 } = {}) {
  const s = studio(), { gl, u } = s
  const out = canvas.getContext('2d')
  const st = { zoom: 1, dx: 0, a: null, b: null, fitA: fit, fitB: fit, p: 1, origin: [0.5, 0.5], seed: (++count * 3.71) % 17, hover: 0, hoverTo: 0, mx: 0.5, my: 0.5, ink, gray, lag }
  const held = new Set()
  const get = (img) => { if (!held.has(img)) { held.add(img); return s.hold(img) } const e = s.hold(img); s.drop(img); return e }
  let raf = 0, anim = null, snap = null, dead = false, last = 0
  const t0 = performance.now()

  function draw() {
    if (dead) return
    const k = Math.min(window.devicePixelRatio || 1, dpr)
    const w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k)
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    if (s.canvas.width < w || s.canvas.height < h) { s.canvas.width = Math.max(s.canvas.width, w); s.canvas.height = Math.max(s.canvas.height, h) }
    gl.viewport(0, 0, w, h)
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st.a ? st.a.t : s.blank)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, st.b ? st.b.t : s.blank)
    const m = pad * k, fw = Math.max(1, w - 2 * m), fh = Math.max(1, h - 2 * m)
    const asp = fw / fh, [ox, oy] = st.origin
    const reach = Math.hypot(Math.max(ox, 1 - ox) * asp, Math.max(oy, 1 - oy))
    gl.uniform2f(u.uFrame, fw, fh); gl.uniform1f(u.uPad, m); gl.uniform2f(u.uView, st.zoom, st.dx); gl.uniform2f(u.uOrigin, ox, oy); gl.uniform1f(u.uReach, reach)
    gl.uniform2f(u.uSizeA, st.a ? st.a.w : 1, st.a ? st.a.h : 1); gl.uniform2f(u.uSizeB, st.b ? st.b.w : 1, st.b ? st.b.h : 1)
    gl.uniform2f(u.uFitA, st.fitA[0], st.fitA[1]); gl.uniform2f(u.uFitB, st.fitB[0], st.fitB[1])
    gl.uniform1f(u.uHasA, st.a ? 1 : 0); gl.uniform1f(u.uHasB, st.b ? 1 : 0)
    gl.uniform1f(u.uP, st.p >= 1 ? 1.25 : st.p); gl.uniform1f(u.uSeed, st.seed); gl.uniform1f(u.uLag, st.b ? st.lag : 0); gl.uniform1f(u.uGray, st.gray); gl.uniform1f(u.uGrain, grain)
    gl.uniform1f(u.uHover, st.hover); gl.uniform1f(u.uTime, (performance.now() - t0) / 1000); gl.uniform2f(u.uMouse, st.mx, st.my)
    gl.uniform3f(u.uInk, st.ink[0], st.ink[1], st.ink[2])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    out.clearRect(0, 0, w, h)
    out.drawImage(s.canvas, 0, s.canvas.height - h, w, h, 0, 0, w, h)
  }
  function loop(now) {
    raf = 0
    const dt = Math.min((now - (last || now)) / 1000, 0.05) || 0.016
    last = now
    st.hover += (st.hoverTo - st.hover) * (1 - Math.exp(-5 * dt))
    if (anim) {
      anim.t += dt
      const k = Math.min(anim.t / anim.dur, 1)
      st.p = anim.from + (anim.to - anim.from) * (1 - Math.pow(1 - k, 2.4))
      if (k >= 1) { const f = anim.done; anim = null; if (st.b) { st.a = null; st.p = 1 } f?.() }
    }
    draw()
    if (anim || st.hoverTo > 0 || st.hover > 0.004) kick()
  }
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(loop) }

  return {
    state: st, draw, kick,
    // put a picture in place with no movement
    set(img) { anim = null; st.a = null; st.b = img ? get(img) : null; st.fitB = fit; st.p = 1; draw() },
    // bleed to another picture from a point (0 to 1, bottom left). Caught halfway, it starts from the frame on show.
    turn(img, { origin = [0.5, 0.5], dur = 1.15, done } = {}) {
      if (anim && canvas.width) {
        const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height
        c.getContext('2d').drawImage(canvas, 0, 0)
        snap = s.upload(c, snap?.t)
        st.a = snap; st.fitA = COVER
      } else { st.a = st.b; st.fitA = st.fitB }
      st.b = get(img); st.fitB = fit; st.origin = origin; st.seed = Math.random() * 20; st.p = 0
      anim = { t: 0, dur, from: 0, to: 1, done }; last = 0
      kick()
    },
    // move the front itself (the pour): from wherever it stands to `to`
    run(to, dur, done) { anim = { t: 0, dur, from: st.p, to, done }; if (!raf) last = 0; kick() },
    pointer(x, y, inside) { st.mx = x; st.my = y; st.hoverTo = inside ? 1 : 0; if (!raf) last = 0; kick() },
    setInk(rgb) { st.ink = rgb; draw() },
    destroy() { dead = true; cancelAnimationFrame(raf); held.forEach((i) => s.drop(i)); if (snap) gl.deleteTexture(snap.t) },
  }
}

// Lay a bleed over a picture already on the page, for scroll to drive: returns a setter for its progress (0 to 1),
// and a cleanup that puts the plain picture back. At 1 the picture itself goes in under the finished ink (is-bled), and
// the canvas leaves (is-set) only once the browser has decoded and painted it: swapped at once, bare paper flashes through.
export function bleedOver(img, opts = {}) {
  const canvas = document.createElement('canvas')
  canvas.className = 'bleed'; canvas.setAttribute('aria-hidden', 'true')
  const pad = Math.min(opts.pad ?? 56, window.innerWidth < 760 ? 44 : 200)
  canvas.style.cssText = `inset:${-pad}px;width:calc(100% + ${pad * 2}px);height:calc(100% + ${pad * 2}px)`
  img.parentElement.appendChild(canvas)
  img.parentElement.classList.add('is-bleeding')
  let b = null, p = 0, dead = false, whole = false, rest = 0, settling = null
  const frame = img.parentElement, resting = () => frame.classList.contains('is-set')
  const show = () => {
    if (!b || dead) return
    const done = p >= 0.999
    if (done !== whole) {
      whole = done
      clearTimeout(rest)
      frame.classList.toggle('is-bled', done)
      frame.classList.remove('is-set')
      const turn = done ? {} : null
      settling = turn
      if (done) img.decode().catch(() => {}).then(() => { if (settling === turn && !dead) rest = setTimeout(() => frame.classList.add('is-set'), 400) })
    }
    if (!resting()) { b.state.p = p; b.draw() }
  }
  const start = async () => {
    try { await Promise.all([warmBleed(), readyPicture(img)]) } catch { /* createBleed below reports it */ }
    if (dead) return
    try { b = createBleed(canvas, { ...opts, pad }); b.set(img); b.state.origin = opts.origin || [0.5, 0.5]; show() }
    catch (e) { console.info('bleed:', e.message); api.destroy() }
  }
  const ro = new ResizeObserver(show)
  ro.observe(canvas)
  const api = {
    set(v) { p = v; show() },
    // the picture's own drift inside its frame, matched to the transform on the plain picture
    view(zoom, dx) { if (b) { b.state.zoom = zoom; b.state.dx = dx; if (whole && !resting()) b.draw() } },
    ink(rgb) { if (b) { b.state.ink = rgb; show() } },
    destroy() { dead = true; clearTimeout(rest); ro.disconnect(); b?.destroy(); canvas.remove(); frame.classList.remove('is-bleeding', 'is-bled', 'is-set') },
  }
  if (img.complete && img.naturalWidth) start()
  else { img.addEventListener('load', start, { once: true }); img.addEventListener('error', () => api.destroy(), { once: true }) }
  return api
}
