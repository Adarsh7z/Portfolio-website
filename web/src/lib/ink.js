// The ink field: a small stable-fluids simulation (advection, vorticity, a pressure solve) drawn as ink on paper.
// The pointer stirs it, a click drops more ink, and a slow drift keeps it alive on touch screens. It stops when off
// screen, and draws one still frame when motion is switched off. Throws when WebGL or float targets are missing,
// so the caller can show its still fallback instead.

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
  advect: HEAD + `uniform sampler2D uVelocity, uSource; uniform vec2 texelSize, dyeTexelSize; uniform float dt, dissipation;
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
      gl_FragColor = r / (1.0 + dissipation * dt);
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
  display: HEAD + `uniform sampler2D uTexture; uniform vec3 uInk; uniform float uStrength;
    void main () {
      float d = texture2D(uTexture, vUv).r;
      float a = clamp(d * uStrength, 0.0, 0.86);
      a = a * a * (3.0 - 2.0 * a);
      gl_FragColor = vec4(uInk * a, a);
    }`,
}

export function createInk(canvas, opts = {}) {
  const o = {
    simRes: 128, dyeRes: 640, curl: 30, pressureIters: 18, velDiss: 1.1, dyeDiss: 0.62, force: 5200, radius: 0.07,
    ink: [0.07, 0.07, 0.07], strength: 1.05, drift: true, ...opts,
  }
  const params = { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' }
  let gl = canvas.getContext('webgl2', params)
  const isGL2 = !!gl
  if (!gl) gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params)
  if (!gl) throw new Error('no webgl')

  let fmt, linear
  if (isGL2) {
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets')
    linear = !!gl.getExtension('OES_texture_float_linear') || true // half floats filter in WebGL2
    fmt = { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT }
  } else {
    const hf = gl.getExtension('OES_texture_half_float')
    if (!hf) throw new Error('no half float')
    linear = !!gl.getExtension('OES_texture_half_float_linear')
    fmt = { internal: gl.RGBA, format: gl.RGBA, type: hf.HALF_FLOAT_OES }
  }
  const filter = linear ? gl.LINEAR : gl.NEAREST

  function shader(type, src) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const vs = shader(gl.VERTEX_SHADER, VS)
  function program(src) {
    const p = gl.createProgram()
    gl.attachShader(p, vs); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, src))
    gl.bindAttribLocation(p, 0, 'aPos')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    const u = {}
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name) }
    return { p, u, use() { gl.useProgram(p); return u } }
  }
  const P = {}
  for (const k in FS) P[k] = program(k === 'advect' && !linear ? '#define MANUAL\n' + FS[k] : FS[k])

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

  let vel, dye, div, curlT, pres
  function buildTargets() {
    ;[vel, dye, div, curlT, pres].forEach((t) => t && t.free())
    const [sw, sh] = res(o.simRes), [dw, dh] = res(o.dyeRes)
    vel = double(sw, sh); dye = double(dw, dh); pres = double(sw, sh)
    div = target(sw, sh); curlT = target(sw, sh)
  }
  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr)), h = Math.max(2, Math.round(canvas.clientHeight * dpr))
    if (canvas.width === w && canvas.height === h) return false
    canvas.width = w; canvas.height = h
    return true
  }
  size(); buildTargets()

  const aspect = () => canvas.width / canvas.height
  function splat(x, y, dx, dy, amount, radius = o.radius) {
    let r = radius / 100
    if (aspect() > 1) r *= aspect()
    let u = P.splat.use()
    gl.uniform1i(u.uTarget, vel.read.attach(0)); gl.uniform1f(u.aspectRatio, aspect())
    gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, dx, dy, 0); gl.uniform1f(u.radius, r)
    blit(vel.write); vel.swap()
    gl.uniform1i(u.uTarget, dye.read.attach(0)); gl.uniform3f(u.color, amount, amount, amount)
    blit(dye.write); dye.swap()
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
    gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, o.velDiss); blit(vel.write); vel.swap()
    if (!linear) gl.uniform2f(u.dyeTexelSize, 1 / dye.w, 1 / dye.h)
    gl.uniform1i(u.uVelocity, vel.read.attach(0)); gl.uniform1i(u.uSource, dye.read.attach(1))
    gl.uniform1f(u.dissipation, o.dyeDiss); blit(dye.write); dye.swap()
  }
  function draw() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const u = P.display.use()
    gl.uniform1i(u.uTexture, dye.read.attach(0)); gl.uniform3f(u.uInk, o.ink[0], o.ink[1], o.ink[2]); gl.uniform1f(u.uStrength, o.strength)
    blit(null)
  }

  // a few strokes so the field opens with ink already in it
  function seed() {
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * Math.PI * 2
      const x = 0.12 + Math.random() * 0.76, y = 0.18 + Math.random() * 0.64
      splat(x, y, Math.cos(a) * 1400, Math.sin(a) * 1400, 0.22 + Math.random() * 0.22, o.radius * (0.9 + Math.random() * 0.8))
    }
  }

  // pointer: movement stirs, a press drops
  const ptr = { x: 0, y: 0, px: 0, py: 0, moved: false, has: false, last: 0 }
  function local(e) {
    const r = canvas.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, r]
  }
  function onMove(e) {
    const [x, y] = local(e)
    if (x < 0 || x > 1 || y < 0 || y > 1) { ptr.has = false; return }
    if (!ptr.has) { ptr.px = x; ptr.py = y; ptr.has = true }
    ptr.x = x; ptr.y = y; ptr.moved = true; ptr.last = performance.now()
    kick()
  }
  function onDown(e) {
    const [x, y] = local(e)
    if (x < 0 || x > 1 || y < 0 || y > 1) return
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2
      splat(x, y, Math.cos(a) * 900, Math.sin(a) * 900, 0.42, o.radius * 1.5)
    }
    ptr.last = performance.now()
    kick()
  }
  const host = opts.host || canvas
  host.addEventListener('pointermove', onMove, { passive: true })
  host.addEventListener('pointerdown', onDown, { passive: true })

  let raf = 0, visible = true, paused = false, lastT = 0, driftT = 0, t0 = performance.now()
  function frame(now) {
    raf = 0
    if (size()) buildTargets()
    const dt = Math.min((now - (lastT || now)) / 1000, 1 / 30) || 1 / 60
    lastT = now
    if (ptr.moved) {
      const dx = (ptr.x - ptr.px) * (aspect() > 1 ? aspect() : 1), dy = (ptr.y - ptr.py) / (aspect() < 1 ? aspect() : 1)
      const speed = Math.min(Math.hypot(dx, dy) * 40, 1)
      splat(ptr.x, ptr.y, dx * o.force, dy * o.force, 0.035 + speed * 0.16)
      ptr.px = ptr.x; ptr.py = ptr.y; ptr.moved = false
    }
    // a slow drift draws a stroke now and then while nobody stirs
    if (o.drift && now - ptr.last > 2600 && now - driftT > 1100) {
      driftT = now
      const t = (now - t0) / 1000
      const x = 0.5 + 0.34 * Math.sin(t * 0.37), y = 0.5 + 0.28 * Math.sin(t * 0.53 + 1.3)
      const a = t * 0.9
      splat(x, y, Math.cos(a) * 700, Math.sin(a) * 700, 0.2, o.radius * 1.2)
    }
    step(dt)
    draw()
    if (visible && !paused) raf = requestAnimationFrame(frame)
  }
  function kick() { if (!raf && visible && !paused) { lastT = 0; raf = requestAnimationFrame(frame) } }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() }) : null
  io?.observe(canvas)
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else kick() }
  document.addEventListener('visibilitychange', onVis)

  seed()
  // under motion off: settle the opening strokes into one still frame
  function still() { for (let i = 0; i < 70; i++) step(1 / 60); draw() }

  return {
    setPaused(v) {
      paused = v
      if (v) { cancelAnimationFrame(raf); raf = 0; still() } else kick()
    },
    setInk(rgb) { o.ink = rgb; if (paused || !raf) draw() },
    start() { if (paused) still(); else kick() },
    destroy() {
      cancelAnimationFrame(raf); io?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerdown', onDown)
      ;[vel, dye, div, curlT, pres].forEach((t) => t && t.free())
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
