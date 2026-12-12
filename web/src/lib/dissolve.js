// The work gallery's picture: one WebGL plane that turns from one screenshot to the next through a noisy ink edge,
// and ripples a little under the pointer. Each image is drawn to cover the frame. Throws without WebGL, so the
// caller keeps its plain <img> stack.

const VS = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }'
const FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec2 uFrame, uSizeA, uSizeB, uMouse;
uniform float uP, uHover, uTime, uSeed;
uniform vec3 uInk;
float hash (vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise (vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm (vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
vec2 cover (vec2 uv, vec2 img) {
  float rf = uFrame.x / uFrame.y, ri = img.x / img.y;
  vec2 s = rf > ri ? vec2(1.0, ri / rf) : vec2(rf / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}
void main () {
  vec2 uv = vUv;
  // the ripple under the pointer
  vec2 d = uv - uMouse; d.x *= uFrame.x / uFrame.y;
  float r = length(d);
  float w = uHover * 0.012 * exp(-r * 6.0) * sin(r * 38.0 - uTime * 3.2);
  uv += normalize(d + 1e-5) * w;
  vec2 q = vUv * vec2(uFrame.x / uFrame.y, 1.0) * 2.2 + uSeed;
  float n = fbm(q + fbm(q * 1.7) * 0.6);
  float edge = 0.14;
  float p = mix(-edge, 1.0 + edge, uP);
  float k = smoothstep(p - edge, p, n);
  vec4 a = texture2D(uA, cover(uv, uSizeA)), b = texture2D(uB, cover(uv, uSizeB));
  vec3 col = mix(b.rgb, a.rgb, k);
  float band = 1.0 - abs(k * 2.0 - 1.0);
  col = mix(col, uInk, pow(band, 1.6) * 0.92);
  gl_FragColor = vec4(col, 1.0);
}`

export function createDissolve(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' })
  if (!gl) throw new Error('no webgl')
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x }
  const p = gl.createProgram()
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS))
  gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link')
  gl.useProgram(p)
  const U = (n) => gl.getUniformLocation(p, n)
  const u = { A: U('uA'), B: U('uB'), frame: U('uFrame'), sA: U('uSizeA'), sB: U('uSizeB'), mouse: U('uMouse'), p: U('uP'), hover: U('uHover'), time: U('uTime'), seed: U('uSeed'), ink: U('uInk') }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0)
  gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1)

  const tex = new Map()
  function texture(img) {
    if (tex.has(img)) return tex.get(img)
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    const e = { t, w: img.naturalWidth, h: img.naturalHeight }
    tex.set(img, e)
    return e
  }

  const st = { a: null, b: null, p: 1, hover: 0, hoverTo: 0, mx: 0.5, my: 0.5, ink: [0.07, 0.07, 0.07], seed: 0 }
  let raf = 0, t0 = performance.now(), anim = null

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h }
  }
  function draw(now) {
    size()
    if (!st.a) return
    const b = st.b || st.a
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st.a.t)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t)
    gl.uniform2f(u.frame, canvas.width, canvas.height)
    gl.uniform2f(u.sA, st.a.w, st.a.h); gl.uniform2f(u.sB, b.w, b.h)
    gl.uniform2f(u.mouse, st.mx, st.my)
    gl.uniform1f(u.p, st.p); gl.uniform1f(u.hover, st.hover); gl.uniform1f(u.time, (now - t0) / 1000)
    gl.uniform1f(u.seed, st.seed); gl.uniform3f(u.ink, st.ink[0], st.ink[1], st.ink[2])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  function loop(now) {
    raf = 0
    st.hover += (st.hoverTo - st.hover) * 0.08
    if (anim) {
      const k = Math.min((now - anim.start) / anim.dur, 1)
      st.p = 1 - Math.pow(1 - k, 3)
      if (k >= 1) { st.a = st.b; st.b = null; st.p = 1; anim = null }
    }
    draw(now)
    if (anim || st.hoverTo > 0 || st.hover > 0.002) raf = requestAnimationFrame(loop)
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }

  // p runs 0 -> 1 as image A gives way to B; the shader reads A where k = 1
  return {
    show(img, animate = true) {
      const e = texture(img)
      if (!st.a || !animate) { st.a = e; st.b = null; anim = null; st.p = 1; draw(performance.now()); return }
      if (anim) { st.a = st.b } // jump the running turn to its end
      if (st.a === e) return
      st.b = e; st.seed = Math.random() * 10
      // the shader keeps A while n > p; swap roles so p rising reveals B
      const from = st.a
      st.a = from
      anim = { start: performance.now(), dur: 1100 }
      st.p = 0
      kick()
    },
    pointer(x, y, inside) { st.mx = x; st.my = y; st.hoverTo = inside ? 1 : 0; kick() },
    setInk(rgb) { st.ink = rgb; draw(performance.now()) },
    resize() { draw(performance.now()) },
    destroy() { cancelAnimationFrame(raf); tex.forEach((e) => gl.deleteTexture(e.t)); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
