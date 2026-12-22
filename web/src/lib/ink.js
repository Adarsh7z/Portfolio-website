// The ink: a small stable-fluids simulation (advection, vorticity, a pressure solve) drawn as ink on paper.
// It can also draw the section's big type itself (setType): the letters soak in like wet ink, bend with the current,
// turn to paper colour where dense ink passes behind them, and wash out in curls as the section scrolls away.
// The pointer pulls a brush stroke, a click drops ink, and slow strokes keep it alive while nobody stirs. It stops
// when off screen or settled, and draws one still frame when motion is switched off. Throws when WebGL or float
// targets are missing, so the caller can show its still fallback instead.

import { refuseSoftware } from './gpu.js'

const VS = `
precision highp float;
attribute vec2 aPos;
uniform vec2 texelSize;
varying vec2 vUv, vL, vR, vT, vB;
void main () {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const HEAD = 'precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;\n'

const FS = {
  clear: HEAD + `uniform sampler2D uTexture; uniform float value;
    void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,
  splat: HEAD + `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
    void main () {
      vec2 p = vUv - point; p.x *= aspectRatio;
      vec3 s = exp(-dot(p, p) / radius) * color;
      gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
    }`,
  advect: HEAD + `uniform sampler2D uVelocity, uSource; uniform vec2 texelSize, dyeTexelSize; uniform float dt, dissipation, dry;
    vec4 bilerp (sampler2D sam, vec2 uv, vec2 ts) {
      vec2 st = uv / ts - 0.5; vec2 i = floor(st); vec2 f = fract(st);
      vec4 a = texture2D(sam, (i + vec2(0.5, 0.5)) * ts), b = texture2D(sam, (i + vec2(1.5, 0.5)) * ts);
      vec4 c = texture2D(sam, (i + vec2(0.5, 1.5)) * ts), d = texture2D(sam, (i + vec2(1.5, 1.5)) * ts);
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    void main () {
    #ifdef MANUAL
      vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
      vec4 r = bilerp(uSource, coord, dyeTexelSize);
    #else
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 r = texture2D(uSource, coord);
    #endif
      gl_FragColor = dry > 0.0 ? max(r - dry * dt, 0.0) / (1.0 + dissipation * dt) : r / (1.0 + dissipation * dt);
    }`,
  divergence: HEAD + `uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x, R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y, B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
      if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
      gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,
  curl: HEAD + `uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y, R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x, B = texture2D(uVelocity, vB).x;
      gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,
  vorticity: HEAD + `uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
    void main () {
      float L = texture2D(uCurl, vL).x, R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x, B = texture2D(uCurl, vB).x, C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001; force *= curl * C; force.y *= -1.0;
      vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
    }`,
  pressure: HEAD + `uniform sampler2D uPressure, uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
      gl_FragColor = vec4((L + R + B + T - texture2D(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
    }`,
  gradient: HEAD + `uniform sampler2D uPressure, uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
      vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      gl_FragColor = vec4(v, 0.0, 1.0);
    }`,
  shift: HEAD + `uniform sampler2D uTexture; uniform vec2 uBy;
    void main () { vec2 p = vUv + uBy; float inside = step(0.0, p.y) * step(p.y, 1.0); gl_FragColor = texture2D(uTexture, p) * inside; }`,
}

// the display pass is GLSL 3 when it draws type (it reads blurred mip levels of the letters), GLSL 1 otherwise
const VS3 = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main () { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`
const NOISE = `
float hash (vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise (vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}`
const INKING = `
// density to coverage: a thin wash, a dense middle, and pigment gathered at the shoulder of the stroke
float inking (float d, float slope, vec2 px, float grain) {
  float fibre = mix(1.0, 0.86 + 0.28 * noise(px * vec2(0.35, 0.09)) * noise(px * 0.21), grain);
  float wash = 1.0 - exp(-d * 1.15 * fibre);
  float body = smoothstep(0.16, 0.92, d * fibre);
  float rim = clamp(slope * 16.0, 0.0, 1.0) * smoothstep(0.06, 0.3, d) * (1.0 - body) * 0.24;
  return clamp(wash * 0.42 + body * 0.62 + rim, 0.0, 0.965);
}
// reading matter sits in calm rectangles, where the ink thins to a wash
float calm (vec2 uv) {
  float k = 1.0;
  for (int i = 0; i < 4; i++) {
    vec4 r = uCalm[i];
    if (r.z <= r.x) continue;
    vec2 d = max(max(r.xy - uv, uv - r.zw), 0.0) * vec2(uRes.x / uRes.y, 1.0);
    k = min(k, mix(uWash, 1.0, smoothstep(0.0, 0.09, length(d))));
  }
  return k;
}`
const SHOW = `precision highp float; varying vec2 vUv;
uniform sampler2D uDye; uniform vec2 uRes, uDyeTexel; uniform vec3 uInk; uniform float uStrength, uCap, uWash; uniform vec4 uCalm[4];
${NOISE}${INKING}
void main () {
  float d = texture2D(uDye, vUv).r * uStrength;
  float gx = texture2D(uDye, vUv + vec2(uDyeTexel.x, 0.0)).r - texture2D(uDye, vUv - vec2(uDyeTexel.x, 0.0)).r;
  float gy = texture2D(uDye, vUv + vec2(0.0, uDyeTexel.y)).r - texture2D(uDye, vUv - vec2(0.0, uDyeTexel.y)).r;
  float a = min(inking(d, length(vec2(gx, gy)) * uStrength, vUv * uRes, 1.0), 1.0) * uCap * calm(vUv);
  gl_FragColor = vec4(uInk * a, a);
}`
const SHOW_TYPE = `#version 300 es
precision highp float; in vec2 vUv; out vec4 frag;
uniform sampler2D uDye, uVel, uType, uOld; uniform vec2 uRes, uDyeTexel, uVelTexel; uniform vec3 uInk, uPaper;
uniform float uStrength, uCap, uWash, uSoak, uRun, uBend, uTypeOn, uOut, uFrom; uniform vec4 uCalm[4];
${NOISE}${INKING}
float fbm (vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 3.1) * 0.15; }
// water lifts the letters: it carries the ink off in curls
vec2 carried (vec2 w, float t) {
  float e = 0.12;
  vec2 c = w * 2.6 + vec2(0.0, t * 0.9);
  vec2 curl = vec2(fbm(c + vec2(0.0, e)) - fbm(c - vec2(0.0, e)), fbm(c - vec2(e, 0.0)) - fbm(c + vec2(e, 0.0))) / e;
  vec2 fine = vec2(noise(w * 13.0) - 0.5, noise(w * 13.0 + 9.0) - 0.5);
  return curl * 0.055 + fine * 0.018 + vec2(0.0, 0.05);
}
void main () {
  float asp = uRes.x / uRes.y;
  float d = texture(uDye, vUv).r * uStrength;
  vec2 g = vec2(texture(uDye, vUv + vec2(uDyeTexel.x, 0.0)).r - texture(uDye, vUv - vec2(uDyeTexel.x, 0.0)).r,
                texture(uDye, vUv + vec2(0.0, uDyeTexel.y)).r - texture(uDye, vUv - vec2(0.0, uDyeTexel.y)).r) * uStrength;
  float ease = uCap * calm(vUv);
  float a = inking(d, length(g), vUv * uRes, 1.0) * ease;
  float m = 0.0;
  if (uTypeOn > 0.5) {
    // the current carries the letters a little way, and they swing back as it dies down
    vec2 q = uVelTexel * 3.0;
    vec2 flow = texture(uVel, vUv).xy * 0.28 + 0.18 * (texture(uVel, vUv + vec2(q.x, q.y)).xy + texture(uVel, vUv + vec2(-q.x, q.y)).xy
      + texture(uVel, vUv + vec2(q.x, -q.y)).xy + texture(uVel, vUv - q).xy);
    vec2 push = flow * uVelTexel * uBend;
    float len = length(push * vec2(asp, 1.0));
    push *= len > 1e-5 ? (0.075 * (1.0 - exp(-len / 0.075))) / len : 0.0;
    vec2 uv = vUv - push - g * 0.006;
    // washing out: water reaches the letters unevenly, carries the ink off in curls and thins it
    float wet = 0.0;
    if (uRun > 0.001) {
      vec2 w = vUv * vec2(asp, 1.0);
      wet = clamp(uRun * 1.9 - fbm(w * 2.3 + 4.0) * 0.9, 0.0, 1.0);
      uv -= carried(w, uRun) * wet * vec2(1.0 / asp, 1.0);
    }
    // soaking in: blots first, then the strokes draw together and dry sharp, from the side the brush comes in
    float side = mix(vUv.x, 1.0 - vUv.x, uFrom);
    float k = 1.0;
    if (uSoak < 1.0) {
      float n = fbm(vUv * vec2(asp, 1.0) * 5.0);
      k = clamp((uSoak * 1.75 - n * 0.42 - side * 0.33), 0.0, 1.0);
    }
    float lod = (1.0 - k) * (1.0 - k) * 6.0 + wet * 4.6;
    float t = textureLod(uType, uv, lod).a;
    if (k < 1.0) {
      float swell = smoothstep(0.0, 0.42, k), dry = smoothstep(0.34, 1.0, k);
      float th = mix(mix(0.75, 0.16, swell), 0.5, dry), w = mix(0.14, 0.5, dry * dry);
      m = smoothstep(th - w, th + w, t) * smoothstep(0.0, 0.12, k);
      m = mix(m, t, smoothstep(0.86, 1.0, k));
    } else m = t;
    // the words before these: washed out the same way, until nothing is left of them
    if (uOut < 1.0) {
      vec2 w = vUv * vec2(asp, 1.0);
      float off = clamp(uOut * 1.75 - fbm(w * 3.1 + 9.0) * 0.42 - side * 0.33, 0.0, 1.0);
      float o = textureLod(uOld, uv - carried(w, uOut) * off * vec2(1.0 / asp, 1.0), off * 4.6 + wet * 4.6).a;
      m = max(m, mix(o, smoothstep(0.02, 0.8, o) * 0.78, smoothstep(0.0, 0.35, off)) * (1.0 - smoothstep(0.3, 1.0, off)));
    }
    m = mix(m, smoothstep(0.02, 0.8, m) * 0.78, smoothstep(0.0, 0.35, wet)) * (1.0 - smoothstep(0.3, 1.0, wet) * 0.88);
  }
  // letters turn to paper over dense ink, judged on the smooth density so the edge stays clean
  vec3 letter = mix(uInk, uPaper, smoothstep(0.47, 0.55, inking(d, 0.0, vUv, 0.0) * ease));
  float alpha = a * (1.0 - m) + m;
  frag = vec4(uInk * a * (1.0 - m) + letter * m, alpha);
}`

// Opening a sheet: the context, its float format, and every program handed to the driver at once. Nothing here asks for
// a result, so the driver compiles in the background. A machine that would have to draw it all on the processor (no
// graphics card, a remote desktop) is refused here and keeps the still page.
function openSheet(canvas, withType) {
  const params = { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }
  let gl = canvas.getContext('webgl2', params)
  const isGL2 = !!gl
  if (!gl) gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params)
  if (!gl) throw new Error('no webgl')
  refuseSoftware(gl)
  let fmt, linear
  if (isGL2) {
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets')
    linear = true // half floats filter in WebGL2
    fmt = { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT }
  } else {
    const hf = gl.getExtension('OES_texture_half_float')
    if (!hf) throw new Error('no half float')
    linear = !!gl.getExtension('OES_texture_half_float_linear')
    fmt = { internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES }
  }
  const shader = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x }
  const begin = (src, vert) => {
    const p = gl.createProgram(), frag = shader(gl.FRAGMENT_SHADER, src)
    gl.attachShader(p, vert); gl.attachShader(p, frag)
    gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p)
    return { p, frag, vert }
  }
  const vs = shader(gl.VERTEX_SHADER, VS), begun = {}
  for (const k in FS) begun[k] = begin(k === 'advect' && !linear ? '#define MANUAL\n' + FS[k] : FS[k], vs)
  begun.show = begin(SHOW, vs)
  if (withType && isGL2) begun.type = begin(SHOW_TYPE, shader(gl.VERTEX_SHADER, VS3))
  // asked for one by one, once needed: this is the call that waits if the driver is not done
  const finish = ({ p, frag, vert }) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(vert) || gl.getShaderInfoLog(frag) || gl.getProgramInfoLog(p) || 'link')
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name) }
    return { p, u, use() { gl.useProgram(p); return u } }
  }
  return { gl, isGL2, fmt, linear, begun, finish, typed: () => begin(SHOW_TYPE, shader(gl.VERTEX_SHADER, VS3)) }
}

// Open a sheet ahead of createInk and wait for its programs without holding up the page.
const sheets = new WeakMap()
export async function warmInk(canvas, { type = false } = {}) {
  if (sheets.has(canvas)) return
  const s = openSheet(canvas, type), ext = s.gl.getExtension('KHR_parallel_shader_compile')
  sheets.set(canvas, s)
  if (!ext) return
  const all = Object.values(s.begun), t0 = performance.now()
  while (performance.now() - t0 < 4000 && !all.every(({ p }) => s.gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) await new Promise((r) => setTimeout(r, 12))
}

export function createInk(canvas, opts = {}) {
  const o = {
    simRes: 128, dyeRes: 720, curl: 9, pressureIters: 18, velDiss: 1.5, dyeDiss: 0.8, dry: 0.15, force: 1700, radius: 0.027,
    ink: [0.07, 0.07, 0.066], paper: [0.914, 0.914, 0.898], strength: 1, cap: 1, wash: 0.16, bend: 0.1, amount: 0.36, drift: true, sleep: 0, ...opts,
  }
  const sheet = sheets.get(canvas) || openSheet(canvas, false)
  sheets.delete(canvas)
  const { gl, isGL2, fmt, linear, begun, finish } = sheet
  const filter = linear ? gl.LINEAR : gl.NEAREST
  const P = {}
  for (const k in begun) if (k !== 'type') P[k] = finish(begun[k])

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  function blit(target) {
    if (target) { gl.viewport(0, 0, target.w, target.h); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb) }
    else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null) }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }
  function target(w, h) {
    gl.activeTexture(gl.TEXTURE0)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internal, w, h, 0, fmt.format, fmt.type, null)
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('incomplete target')
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT)
    return { tex, fb, w, h, attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, tex); return id }, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb) } }
  }
  function double(w, h) {
    let a = target(w, h), b = target(w, h)
    return { w, h, get read() { return a }, get write() { return b }, swap() { const t = a; a = b; b = t }, free() { a.free(); b.free() } }
  }
  function res(r) {
    const asp = gl.drawingBufferWidth / gl.drawingBufferHeight
    const a = asp < 1 ? 1 / asp : asp
    const lo = Math.round(r), hi = Math.round(r * a)
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? [hi, lo] : [lo, hi]
  }

  // set when frames come too slowly: 1 lowers the detail, 2 leaves the letters and stops the ink
  let eased = 0
  let vel, dye, div, curlT, pres
  function buildTargets() {
    ;[vel, dye, div, curlT, pres].forEach((t) => t && t.free())
    const [sw, sh] = res(o.simRes), [dw, dh] = res(o.dyeRes)
    vel = double(sw, sh); dye = double(dw, dh); pres = double(sw, sh)
    div = target(sw, sh); curlT = target(sw, sh)
  }
  function size() {
    // sharp letters need the screen's own pixels; a budget keeps very large screens quick
    const cw = canvas.clientWidth, ch = canvas.clientHeight
    const want = Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.5, eased ? 1.25 : 9)
    const dpr = Math.min(want, Math.sqrt(3.4e6 / Math.max(1, cw * ch)))
    const w = Math.max(2, Math.round(cw * dpr)), h = Math.max(2, Math.round(ch * dpr))
    if (canvas.width === w && canvas.height === h) return false
    canvas.width = w; canvas.height = h
    return true
  }
  size(); buildTargets()

  const aspect = () => canvas.width / canvas.height
  function spot(r) { r *= r; gl.uniform1f(P.splat.u.radius, r); gl.uniform1f(P.splat.u.aspectRatio, aspect()) }
  // radius is in screen heights; x and y run 0 to 1 from the bottom left
  function push(x, y, dx, dy, radius = o.radius) {
    const u = P.splat.use(); spot(radius * 1.25)
    gl.uniform1i(u.uTarget, vel.read.attach(0)); gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, dx, dy, 0)
    blit(vel.write); vel.swap()
  }
  function dab(x, y, amount, radius = o.radius) {
    const u = P.splat.use(); spot(radius)
    gl.uniform1i(u.uTarget, dye.read.attach(0)); gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, amount, amount, amount)
    blit(dye.write); dye.swap()
  }
  // a brush: ink laid by distance, so a quick stroke is thin and a slow one is full, whatever the frame rate. Every
  // frame lays its own share: whole dabs, one each few frames, made a slow stroke step along instead of flow.
  function brush() {
    let px = 0, py = 0, has = false
    return {
      lift() { has = false },
      to(x, y, dt, { amount = o.amount, radius = o.radius, force = 1 } = {}) {
        if (!has) { px = x; py = y; has = true; return }
        const A = aspect(), dx = (x - px) * A, dy = y - py, len = Math.hypot(dx, dy)
        if (len < 1e-5) return
        const quick = Math.min(len / Math.max(dt, 0.004) / 2.6, 1) // screen heights a second
        const r = radius * (1.28 - 0.62 * quick), gap = r * 0.55
        const full = Math.min(len / gap, 10), n = Math.ceil(full), ink = amount * (1.05 - 0.45 * quick) * full / n
        for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; dab(px + (x - px) * k, py + (y - py) * k, ink, r) }
        push(x, y, dx * o.force * force, dy * o.force * force, r)
        px = x; py = y
      },
    }
  }

  function step(dt) {
    gl.disable(gl.BLEND)
    let u = P.curl.use(); gl.uniform2f(u.texelSize, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.uVelocity, vel.read.attach(0)); blit(curlT)
    u = P.vorticity.use(); gl.uniform2f(u.texelSize, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.uVelocity, vel.read.attach(0)); gl.uniform1i(u.uCurl, curlT.attach(1)); gl.uniform1f(u.curl, o.curl); gl.uniform1f(u.dt, dt); blit(vel.write); vel.swap()
    u = P.divergence.use(); gl.uniform2f(u.texelSize, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.uVelocity, vel.read.attach(0)); blit(div)
    u = P.clear.use(); gl.uniform1i(u.uTexture, pres.read.attach(0)); gl.uniform1f(u.value, 0.8); blit(pres.write); pres.swap()
    u = P.pressure.use(); gl.uniform2f(u.texelSize, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.uDivergence, div.attach(0))
    for (let i = 0; i < o.pressureIters; i++) { gl.uniform1i(u.uPressure, pres.read.attach(1)); blit(pres.write); pres.swap() }
    u = P.gradient.use(); gl.uniform2f(u.texelSize, 1 / vel.w, 1 / vel.h); gl.uniform1i(u.uPressure, pres.read.attach(0)); gl.uniform1i(u.uVelocity, vel.read.attach(1)); blit(vel.write); vel.swap()
    u = P.advect.use(); gl.uniform2f(u.texelSize, 1 / vel.w, 1 / vel.h)
    if (!linear) gl.uniform2f(u.dyeTexelSize, 1 / vel.w, 1 / vel.h)
    const v0 = vel.read.attach(0); gl.uniform1i(u.uVelocity, v0); gl.uniform1i(u.uSource, v0)
    gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, o.velDiss); gl.uniform1f(u.dry, 0); blit(vel.write); vel.swap()
    if (!linear) gl.uniform2f(u.dyeTexelSize, 1 / dye.w, 1 / dye.h)
    gl.uniform1i(u.uVelocity, vel.read.attach(0)); gl.uniform1i(u.uSource, dye.read.attach(1))
    gl.uniform1f(u.dissipation, o.dyeDiss); gl.uniform1f(u.dry, o.dry); blit(dye.write); dye.swap()
  }

  const calm = new Float32Array(16)
  let desk = null, typeTex = null, oldTex = null, typeEls = null, typeOn = false
  const look = { soak: opts.soaked === false ? 0 : 1, run: 0, out: 1, from: 0 }
  function draw() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.disable(gl.BLEND)
    const u = (typeOn ? P.type : P.show).use()
    gl.uniform1i(u.uDye, dye.read.attach(0)); gl.uniform2f(u.uDyeTexel, 1 / dye.w, 1 / dye.h)
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform4fv(u['uCalm[0]'], calm)
    gl.uniform3f(u.uInk, o.ink[0], o.ink[1], o.ink[2])
    gl.uniform1f(u.uStrength, o.strength); gl.uniform1f(u.uCap, o.cap); gl.uniform1f(u.uWash, o.wash)
    if (typeOn) {
      gl.uniform1i(u.uVel, vel.read.attach(1)); gl.uniform2f(u.uVelTexel, 1 / vel.w, 1 / vel.h)
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, typeTex); gl.uniform1i(u.uType, 2)
      gl.uniform3f(u.uPaper, o.paper[0], o.paper[1], o.paper[2])
      gl.uniform1f(u.uSoak, look.soak); gl.uniform1f(u.uRun, look.run); gl.uniform1f(u.uBend, o.bend); gl.uniform1f(u.uTypeOn, 1)
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, oldTex || typeTex); gl.uniform1i(u.uOld, 3)
      gl.uniform1f(u.uOut, oldTex ? look.out : 1); gl.uniform1f(u.uFrom, look.from)
    }
    blit(null)
  }

  // the section's big type, painted letter by letter where the browser laid it out, then handed to the shader
  function paintType() {
    if (!typeEls) return false
    const box = canvas.getBoundingClientRect()
    if (!box.width) return false
    const kx = canvas.width / box.width, ky = canvas.height / box.height
    const c = desk || (desk = document.createElement('canvas'))
    c.width = canvas.width; c.height = canvas.height // this also wipes it
    const x = c.getContext('2d')
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'
    for (const el of typeEls) {
      const cs = getComputedStyle(el), node = el.firstChild
      if (!node || node.nodeType !== 3) continue
      const px = parseFloat(cs.fontSize)
      x.font = `${cs.fontWeight} ${px * ky}px ${cs.fontFamily}`
      const up = cs.textTransform === 'uppercase', asc = x.measureText('H').fontBoundingBoxAscent
      const r = document.createRange()
      for (let i = 0; i < node.length; i++) {
        r.setStart(node, i); r.setEnd(node, i + 1)
        const q = r.getBoundingClientRect(), ch = up ? node.data[i].toUpperCase() : node.data[i]
        x.fillText(ch, (q.left - box.left) * kx, (q.top - box.top) * ky + asc)
      }
    }
    if (!typeTex) typeTex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, typeTex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return true
  }
  let calmEls = opts.calm || []
  function paintCalm() {
    const box = canvas.getBoundingClientRect()
    calm.fill(0)
    calmEls.slice(0, 4).forEach((el, i) => {
      const r = el?.getBoundingClientRect()
      if (!r || !r.width || !box.width) return
      calm.set([(r.left - box.left) / box.width, 1 - (r.bottom - box.top) / box.height, (r.right - box.left) / box.width, 1 - (r.top - box.top) / box.height], i * 4)
    })
  }
  paintCalm()

  // pointer: movement pulls a stroke, a press drops ink
  const hand = brush()
  const ptr = { x: 0, y: 0, moved: false, last: -1e9 }
  function local(e) {
    const r = canvas.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]
  }
  const inside = (x, y) => x >= 0 && x <= 1 && y >= 0 && y <= 1
  function onMove(e) {
    // browsers also send a move when only the page has moved
    const spot = e.clientX + ',' + e.clientY
    if (spot === seen) return
    seen = spot
    if (performance.now() - slid < 90) { hand.lift(); return }
    if (opts.gate && !opts.gate(e)) { hand.lift(); return }
    const [x, y] = local(e)
    if (!inside(x, y)) { hand.lift(); return }
    ptr.x = x; ptr.y = y; ptr.moved = true; ptr.last = performance.now()
    kick()
  }
  // a drop lands as an uneven blot and turns a little as it spreads
  function drop(x, y, big = 1) {
    const r = o.radius * big, turn = Math.random() < 0.5 ? -1 : 1
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * 6.28, q = i ? r * (0.5 + Math.random() * 1.5) : 0
      const cx = x + (Math.cos(a) * q) / aspect(), cy = y + Math.sin(a) * q
      dab(cx, cy, i ? 0.42 : 1.1, r * (i ? 0.7 + Math.random() * 0.6 : 1.25))
      if (i % 2) push(cx, cy, -Math.sin(a) * turn * 210 * big + Math.cos(a) * 130, Math.cos(a) * turn * 210 * big + Math.sin(a) * 130, r * 1.2)
    }
  }
  function onDown(e) {
    const [x, y] = local(e)
    if (!inside(x, y) || (opts.gate && !opts.gate(e))) return
    drop(x, y)
    ptr.last = performance.now()
    kick()
  }
  // the page moving under a still pointer is not a stroke: while it scrolls the brush is off the paper
  let seen = '', slid = -1e9, sy = window.scrollY
  function onSlide() {
    if (Math.abs(window.scrollY - sy) > 1.5) { slid = performance.now(); hand.lift() }
    sy = window.scrollY
  }
  window.addEventListener('scroll', onSlide, { passive: true })
  const host = opts.host || canvas
  host.addEventListener('pointermove', onMove, { passive: true })
  host.addEventListener('pointerdown', onDown, { passive: true })

  // strokes the ink makes on its own: a curve through four points, laid by the same brush. The hand moves at an even pace
  // along the curve: quick to start, steady across the page, and slowing to a stop. Without a `dur` it goes at PACE.
  const PACE = 0.62 // sheet heights a second: quick enough to flow, slow enough to follow with the eye
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const GLIDE = [0]
  for (let i = 1; i <= 96; i++) { const k = (i - 0.5) / 96; GLIDE.push(GLIDE[i - 1] + (0.25 + 0.75 * smooth(0, 0.16, k)) * (1 - 0.8 * smooth(0.6, 1, k))) }
  const glide = (k) => { const f = k * 96, i = Math.min(95, Math.floor(f)); return (GLIDE[i] + (GLIDE[i + 1] - GLIDE[i]) * (f - i)) / GLIDE[96] }
  const strokes = []
  function stroke(pts, { dur, delay = 0, amount = o.amount, radius = o.radius, force = 1.1 } = {}) {
    const run = [0] // how far along the curve each of 48 points is
    for (let i = 1, q = pts[0]; i <= 48; i++) { const n = bez(pts, i / 48); run.push(run[i - 1] + Math.hypot((n[0] - q[0]) * aspect(), n[1] - q[1])); q = n }
    const time = dur || Math.max(2.8, run[48] / PACE)
    strokes.push({ pts, run, dur: time, t: -delay, amount, radius, force, brush: brush() })
    kick()
    return time
  }
  const along = (s, k) => {
    const d = glide(k) * s.run[48]
    let i = 1
    while (i < 48 && s.run[i] < d) i++
    return bez(s.pts, (i - 1 + (d - s.run[i - 1]) / Math.max(1e-6, s.run[i] - s.run[i - 1])) / 48)
  }
  const bez = (p, t) => { const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t; return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]] }
  function runStrokes(dt, sim) {
    for (let i = strokes.length - 1; i >= 0; i--) {
      const s = strokes[i]
      s.t += dt
      if (s.t < 0) continue
      const k = Math.min(s.t / s.dur, 1), [x, y] = along(s, k)
      // the brush lands, presses and lifts
      const press = Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.88))
      s.brush.to(x, y, sim, { amount: s.amount * (0.35 + 0.65 * press), radius: s.radius * (0.55 + 0.6 * press), force: s.force })
      if (k >= 1) strokes.splice(i, 1)
    }
  }
  const rnd = (a, b) => a + Math.random() * (b - a)
  // Left alone, the ink crosses the whole sheet in long even sweeps, from alternate sides, about three and a half
  // seconds each on a laptop. Much slower and it looks like a page that cannot keep up; much quicker and it is missed.
  const SWEEPS = [
    [[1.04, 0.62], [0.72, 0.18], [0.5, 0.88], [0.05, 0.5]],
    [[-0.04, 0.74], [0.28, 0.28], [0.52, 0.96], [0.98, 0.32]],
    [[1.04, 0.3], [0.66, 0.66], [0.42, 0.1], [0.02, 0.68]],
    [[-0.04, 0.32], [0.3, 0.96], [0.5, 0.2], [0.97, 0.4]],
  ]
  let sweep = 0
  function idleStroke() {
    const pts = SWEEPS[sweep++ % SWEEPS.length].map(([x, y], i) => [x, y + rnd(-0.05, 0.05) * (i % 3 ? 1.4 : 1)])
    return stroke(pts, { amount: o.amount * 0.86, radius: o.radius * rnd(0.92, 1.12), force: 1.15 }) * 1000
  }

  // no ink and no current left: clean paper, and letters that stand straight
  function wipe(all = true) {
    gl.clearColor(0, 0, 0, 1)
    for (const t of all ? [dye.read, vel.read, pres.read] : [vel.read, pres.read]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clear(gl.COLOR_BUFFER_BIT) }
  }
  // the pace is judged on the middle one of every 30 frames, so a single hitch counts for nothing
  let gaps = []
  function pace(gap) {
    if (eased > 1 || gaps.push(gap) < 30) return
    const mid = gaps.sort((a, b) => a - b)[15]
    gaps = []
    if (mid > 45 && eased) {
      eased = 2; paused = true; stilled = true
      strokes.length = 0; tweens = []; look.soak = 1; look.run = 0; look.out = 1
      wipe()
      opts.onStop?.()
    } else if (mid > 24 && !eased) {
      eased = 1; o.dyeRes = Math.round(o.dyeRes * 0.65); o.simRes = Math.round(o.simRes * 0.75); o.pressureIters = Math.min(o.pressureIters, 10)
      if (!size()) buildTargets(); else { buildTargets(); paintCalm(); if (typeOn) paintType() }
    }
  }
  // Under the pointer the ink runs at full speed. Left alone it eases down a little, so its own strokes stay soft.
  const CALM = 0.78
  let rate = o.drift ? CALM : 1
  let raf = 0, visible = true, paused = false, lastT = 0, idleAt = performance.now() + (opts.idleAfter || 5800), busy = 0, tweens = []
  function frame(now) {
    // still running until the end of this frame: a stroke begun in here must not start a second loop beside this one
    raf = -1
    if (size()) { buildTargets(); paintCalm(); if (typeOn) paintType() }
    if (lastT) pace(now - lastT)
    const dt = Math.min((now - (lastT || now)) / 1000, 1 / 30) || 1 / 60
    lastT = now
    if (ptr.moved) { hand.to(ptr.x, ptr.y, dt); ptr.moved = false } else if (now - ptr.last > 160) hand.lift()
    if (o.drift && !o.cued && now - ptr.last > 3200 && now > idleAt) idleAt = now + idleStroke() + rnd(900, 1700)
    if (o.drift) { const live = now - ptr.last < 2600; rate += ((live ? 1 : CALM) - rate) * (1 - Math.exp(-(live ? 8 : 1.1) * dt)) }
    const sim = dt * rate
    runStrokes(dt, sim)
    for (let i = tweens.length - 1; i >= 0; i--) {
      const w = tweens[i]
      w.t += dt
      const k = Math.max(0, Math.min(w.t / w.dur, 1))
      look[w.key] = w.from + (w.to - w.from) * k
      if (k >= 1) { tweens.splice(i, 1); w.done?.() }
    }
    step(sim)
    draw()
    const idle = o.sleep && now - Math.max(ptr.last, busy) > o.sleep && !strokes.length && !tweens.length
    raf = visible && !paused && !idle ? requestAnimationFrame(frame) : 0
    if (idle && !paused) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }
  }
  function kick() { if (!raf && visible && !paused) { lastT = 0; raf = requestAnimationFrame(frame) } }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() }) : null
  io?.observe(canvas)
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else kick() }
  document.addEventListener('visibilitychange', onVis)

  // a resized sheet is laid out again even while nothing runs
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => {
    if (raf || !size()) return
    buildTargets(); paintCalm(); if (typeOn) paintType()
    if (paused) { stilled = false; still() } else draw()
  }) : null
  ro?.observe(canvas)

  // under motion off: one still stroke, already dry
  let stilled = false
  function still() {
    if (!stilled) {
      stilled = true
      const b = brush()
      for (let i = 0; i <= 44; i++) {
        const k = i / 44, [x, y] = bez([[0.08, 0.34], [0.36, 0.86], [0.56, 0.08], [0.93, 0.6]], k)
        b.to(x, y, 1 / 60, { amount: o.amount * (0.3 + 0.7 * Math.sin(Math.PI * k)), radius: o.radius * 1.15, force: 0.8 })
        step(1 / 60)
      }
      wipe(false) // the ink stays, the current goes: nothing moves, so no letter leans
    }
    draw()
  }

  return {
    // returns true when the shader now draws these elements' text (each must hold one plain text node)
    setType(els) {
      if (!isGL2) return false
      try { if (!P.type) P.type = finish(begun.type || sheet.typed()) } catch (e) { console.warn('ink type:', e); return false }
      typeEls = els
      typeOn = paintType()
      return typeOn
    },
    // other words in the same place: the ones on the page wash out while these soak in behind them. If nobody is stirring,
    // a sweep of ink crosses at the same time and the words change in the direction it travels.
    retype(els, { out = 1.3, wait = 0.5, dur = 1.8 } = {}) {
      if (!typeOn || eased > 1) return false
      ;[typeTex, oldTex] = [oldTex, typeTex]
      typeEls = els
      if (!paintType()) { [typeTex, oldTex] = [oldTex, typeTex]; return false }
      if (paused) { look.soak = look.out = 1; draw(); return true }
      if (o.drift && performance.now() - ptr.last > 2600) { look.from = SWEEPS[sweep % SWEEPS.length][0][0] > 0.5 ? 1 : 0; idleStroke() }
      look.out = look.soak = 0
      tweens = tweens.filter((w) => w.key !== 'soak' && w.key !== 'out')
      tweens.push({ key: 'out', from: 0, to: 1, dur: out, t: 0 }, { key: 'soak', from: 0, to: 1, dur, t: -wait })
      kick()
      return true
    },
    soak(dur = 1.7, done) { look.soak = 0; tweens = tweens.filter((w) => w.key !== 'soak'); tweens.push({ key: 'soak', from: 0, to: 1, dur, t: 0, done }); kick() },
    setSoak(v) { look.soak = v; kick() },
    setRun(v) { if (Math.abs(look.run - v) > 1e-4) { look.run = v; kick() } },
    stroke, drop(x, y, big) { drop(x, y, big); busy = performance.now(); kick() },
    // the page scrolled by dy screens under a fixed sheet: the wet ink goes with it
    shift(dy) {
      if (!raf) return
      const u = P.shift.use(); gl.uniform2f(u.uBy, 0, -dy)
      gl.uniform1i(u.uTexture, dye.read.attach(0)); blit(dye.write); dye.swap()
      gl.uniform1i(u.uTexture, vel.read.attach(0)); blit(vel.write); vel.swap()
    },
    wipe() { hand.lift(); ptr.moved = false; wipe(); draw() },
    setPaused(v) {
      if (eased > 1) return
      paused = v
      if (v) { cancelAnimationFrame(raf); raf = 0; strokes.length = 0; look.run = 0; look.soak = 1; look.out = 1; tweens = []; wipe(); stilled = false; still() } else kick()
    },
    setInk(ink, paper, cap) { o.ink = ink; if (paper) o.paper = paper; if (cap) o.cap = cap; if (paused || !raf) draw() },
    setCalm(els) { calmEls = els; paintCalm() },
    redraw() { draw() },
    destroy() {
      cancelAnimationFrame(raf); io?.disconnect(); ro?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('scroll', onSlide)
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerdown', onDown)
      ;[vel, dye, div, curlT, pres].forEach((t) => t && t.free())
      if (typeTex) gl.deleteTexture(typeTex)
      if (oldTex) gl.deleteTexture(oldTex)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
