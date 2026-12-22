import{n as e}from"./index-ldtvNKbD.js";var t=`
precision highp float;
attribute vec2 aPos;
uniform vec2 texelSize;
varying vec2 vUv, vL, vR, vT, vB;
void main () {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,n={clear:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uTexture; uniform float value;
    void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,splat:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
    void main () {
      vec2 p = vUv - point; p.x *= aspectRatio;
      vec3 s = exp(-dot(p, p) / radius) * color;
      gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
    }`,advect:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity, uSource; uniform vec2 texelSize, dyeTexelSize; uniform float dt, dissipation, dry;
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
    }`,divergence:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).x, R = texture2D(uVelocity, vR).x;
      float T = texture2D(uVelocity, vT).y, B = texture2D(uVelocity, vB).y;
      vec2 C = texture2D(uVelocity, vUv).xy;
      if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
      if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
      gl_FragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,curl:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity;
    void main () {
      float L = texture2D(uVelocity, vL).y, R = texture2D(uVelocity, vR).y;
      float T = texture2D(uVelocity, vT).x, B = texture2D(uVelocity, vB).x;
      gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,vorticity:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
    void main () {
      float L = texture2D(uCurl, vL).x, R = texture2D(uCurl, vR).x;
      float T = texture2D(uCurl, vT).x, B = texture2D(uCurl, vB).x, C = texture2D(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001; force *= curl * C; force.y *= -1.0;
      vec2 v = texture2D(uVelocity, vUv).xy + force * dt;
      gl_FragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
    }`,pressure:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uPressure, uDivergence;
    void main () {
      float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
      gl_FragColor = vec4((L + R + B + T - texture2D(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
    }`,gradient:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uPressure, uVelocity;
    void main () {
      float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
      float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
      vec2 v = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
      gl_FragColor = vec4(v, 0.0, 1.0);
    }`,shift:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uTexture; uniform vec2 uBy;
    void main () { vec2 p = vUv + uBy; float inside = step(0.0, p.y) * step(p.y, 1.0); gl_FragColor = texture2D(uTexture, p) * inside; }`},r=`#version 300 es
in vec2 aPos; out vec2 vUv;
void main () { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`,i=`
float hash (vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise (vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}`,a=`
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
}`,o=`precision highp float; varying vec2 vUv;
uniform sampler2D uDye; uniform vec2 uRes, uDyeTexel; uniform vec3 uInk; uniform float uStrength, uCap, uWash; uniform vec4 uCalm[4];
${i}${a}
void main () {
  float d = texture2D(uDye, vUv).r * uStrength;
  float gx = texture2D(uDye, vUv + vec2(uDyeTexel.x, 0.0)).r - texture2D(uDye, vUv - vec2(uDyeTexel.x, 0.0)).r;
  float gy = texture2D(uDye, vUv + vec2(0.0, uDyeTexel.y)).r - texture2D(uDye, vUv - vec2(0.0, uDyeTexel.y)).r;
  float a = min(inking(d, length(vec2(gx, gy)) * uStrength, vUv * uRes, 1.0), 1.0) * uCap * calm(vUv);
  gl_FragColor = vec4(uInk * a, a);
}`,s=`#version 300 es
precision highp float; in vec2 vUv; out vec4 frag;
uniform sampler2D uDye, uVel, uType, uOld; uniform vec2 uRes, uDyeTexel, uVelTexel; uniform vec3 uInk, uPaper;
uniform float uStrength, uCap, uWash, uSoak, uRun, uBend, uTypeOn, uOut, uFrom; uniform vec4 uCalm[4];
${i}${a}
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
}`;function c(i,a){let c={alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:`low-power`,failIfMajorPerformanceCaveat:!0},l=i.getContext(`webgl2`,c),u=!!l;if(l||=i.getContext(`webgl`,c)||i.getContext(`experimental-webgl`,c),!l)throw Error(`no webgl`);e(l);let d,f;if(u){if(!l.getExtension(`EXT_color_buffer_float`)&&!l.getExtension(`EXT_color_buffer_half_float`))throw Error(`no float targets`);f=!0,d={internal:l.RGBA16F,format:l.RGBA,type:l.HALF_FLOAT}}else{let e=l.getExtension(`OES_texture_half_float`);if(!e)throw Error(`no half float`);f=!!l.getExtension(`OES_texture_half_float_linear`),d={internal:l.RGBA,format:l.RGBA,type:e.HALF_FLOAT_OES}}let p=(e,t)=>{let n=l.createShader(e);return l.shaderSource(n,t),l.compileShader(n),n},m=(e,t)=>{let n=l.createProgram(),r=p(l.FRAGMENT_SHADER,e);return l.attachShader(n,t),l.attachShader(n,r),l.bindAttribLocation(n,0,`aPos`),l.linkProgram(n),{p:n,frag:r,vert:t}},h=p(l.VERTEX_SHADER,t),g={};for(let e in n)g[e]=m(e===`advect`&&!f?`#define MANUAL
`+n[e]:n[e],h);return g.show=m(o,h),a&&u&&(g.type=m(s,p(l.VERTEX_SHADER,r))),{gl:l,isGL2:u,fmt:d,linear:f,begun:g,finish:({p:e,frag:t,vert:n})=>{if(!l.getProgramParameter(e,l.LINK_STATUS))throw Error(l.getShaderInfoLog(n)||l.getShaderInfoLog(t)||l.getProgramInfoLog(e)||`link`);let r={},i=l.getProgramParameter(e,l.ACTIVE_UNIFORMS);for(let t=0;t<i;t++){let n=l.getActiveUniform(e,t).name;r[n]=l.getUniformLocation(e,n)}return{p:e,u:r,use(){return l.useProgram(e),r}}},typed:()=>m(s,p(l.VERTEX_SHADER,r))}}var l=new WeakMap;async function u(e,{type:t=!1}={}){if(l.has(e))return;let n=c(e,t),r=n.gl.getExtension(`KHR_parallel_shader_compile`);if(l.set(e,n),!r)return;let i=Object.values(n.begun),a=performance.now();for(;performance.now()-a<4e3&&!i.every(({p:e})=>n.gl.getProgramParameter(e,r.COMPLETION_STATUS_KHR));)await new Promise(e=>setTimeout(e,12))}function d(e,t={}){let n={simRes:128,dyeRes:720,curl:9,pressureIters:18,velDiss:1.5,dyeDiss:.8,dry:.15,force:1700,radius:.027,ink:[.07,.07,.066],paper:[.914,.914,.898],strength:1,cap:1,wash:.16,bend:.1,amount:.36,drift:!0,sleep:0,...t},r=l.get(e)||c(e,!1);l.delete(e);let{gl:i,isGL2:a,fmt:o,linear:s,begun:u,finish:d}=r,f=s?i.LINEAR:i.NEAREST,p={};for(let e in u)e!==`type`&&(p[e]=d(u[e]));i.bindBuffer(i.ARRAY_BUFFER,i.createBuffer()),i.bufferData(i.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),i.STATIC_DRAW),i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,i.createBuffer()),i.bufferData(i.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),i.STATIC_DRAW),i.vertexAttribPointer(0,2,i.FLOAT,!1,0,0),i.enableVertexAttribArray(0);function m(e){e?(i.viewport(0,0,e.w,e.h),i.bindFramebuffer(i.FRAMEBUFFER,e.fb)):(i.viewport(0,0,i.drawingBufferWidth,i.drawingBufferHeight),i.bindFramebuffer(i.FRAMEBUFFER,null)),i.drawElements(i.TRIANGLES,6,i.UNSIGNED_SHORT,0)}function h(e,t){i.activeTexture(i.TEXTURE0);let n=i.createTexture();i.bindTexture(i.TEXTURE_2D,n),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,f),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,f),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.texImage2D(i.TEXTURE_2D,0,o.internal,e,t,0,o.format,o.type,null);let r=i.createFramebuffer();if(i.bindFramebuffer(i.FRAMEBUFFER,r),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,n,0),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error(`incomplete target`);return i.viewport(0,0,e,t),i.clearColor(0,0,0,1),i.clear(i.COLOR_BUFFER_BIT),{tex:n,fb:r,w:e,h:t,attach(e){return i.activeTexture(i.TEXTURE0+e),i.bindTexture(i.TEXTURE_2D,n),e},free(){i.deleteTexture(n),i.deleteFramebuffer(r)}}}function g(e,t){let n=h(e,t),r=h(e,t);return{w:e,h:t,get read(){return n},get write(){return r},swap(){let e=n;n=r,r=e},free(){n.free(),r.free()}}}function _(e){let t=i.drawingBufferWidth/i.drawingBufferHeight,n=t<1?1/t:t,r=Math.round(e),a=Math.round(e*n);return i.drawingBufferWidth>i.drawingBufferHeight?[a,r]:[r,a]}let v=0,y,b,x,S,C;function w(){[y,b,x,S,C].forEach(e=>e&&e.free());let[e,t]=_(n.simRes),[r,i]=_(n.dyeRes);y=g(e,t),b=g(r,i),C=g(e,t),x=h(e,t),S=h(e,t)}function T(){let n=e.clientWidth,r=e.clientHeight,i=Math.min(window.devicePixelRatio||1,t.maxDpr||1.5,v?1.25:9),a=Math.min(i,Math.sqrt(34e5/Math.max(1,n*r))),o=Math.max(2,Math.round(n*a)),s=Math.max(2,Math.round(r*a));return e.width===o&&e.height===s?!1:(e.width=o,e.height=s,!0)}T(),w();let E=()=>e.width/e.height;function ee(e){e*=e,i.uniform1f(p.splat.u.radius,e),i.uniform1f(p.splat.u.aspectRatio,E())}function te(e,t,r,a,o=n.radius){let s=p.splat.use();ee(o*1.25),i.uniform1i(s.uTarget,y.read.attach(0)),i.uniform2f(s.point,e,t),i.uniform3f(s.color,r,a,0),m(y.write),y.swap()}function ne(e,t,r,a=n.radius){let o=p.splat.use();ee(a),i.uniform1i(o.uTarget,b.read.attach(0)),i.uniform2f(o.point,e,t),i.uniform3f(o.color,r,r,r),m(b.write),b.swap()}function D(){let e=0,t=0,r=!1;return{lift(){r=!1},to(i,a,o,{amount:s=n.amount,radius:c=n.radius,force:l=1}={}){if(!r){e=i,t=a,r=!0;return}let u=E(),d=(i-e)*u,f=a-t,p=Math.hypot(d,f);if(p<1e-5)return;let m=Math.min(p/Math.max(o,.004)/2.6,1),h=c*(1.28-.62*m),g=h*.55,_=Math.min(p/g,10),v=Math.ceil(_),y=s*(1.05-.45*m)*_/v;for(let n=0;n<v;n++){let r=(n+.5)/v;ne(e+(i-e)*r,t+(a-t)*r,y,h)}te(i,a,d*n.force*l,f*n.force*l,h),e=i,t=a}}}function re(e){i.disable(i.BLEND);let t=p.curl.use();i.uniform2f(t.texelSize,1/y.w,1/y.h),i.uniform1i(t.uVelocity,y.read.attach(0)),m(S),t=p.vorticity.use(),i.uniform2f(t.texelSize,1/y.w,1/y.h),i.uniform1i(t.uVelocity,y.read.attach(0)),i.uniform1i(t.uCurl,S.attach(1)),i.uniform1f(t.curl,n.curl),i.uniform1f(t.dt,e),m(y.write),y.swap(),t=p.divergence.use(),i.uniform2f(t.texelSize,1/y.w,1/y.h),i.uniform1i(t.uVelocity,y.read.attach(0)),m(x),t=p.clear.use(),i.uniform1i(t.uTexture,C.read.attach(0)),i.uniform1f(t.value,.8),m(C.write),C.swap(),t=p.pressure.use(),i.uniform2f(t.texelSize,1/y.w,1/y.h),i.uniform1i(t.uDivergence,x.attach(0));for(let e=0;e<n.pressureIters;e++)i.uniform1i(t.uPressure,C.read.attach(1)),m(C.write),C.swap();t=p.gradient.use(),i.uniform2f(t.texelSize,1/y.w,1/y.h),i.uniform1i(t.uPressure,C.read.attach(0)),i.uniform1i(t.uVelocity,y.read.attach(1)),m(y.write),y.swap(),t=p.advect.use(),i.uniform2f(t.texelSize,1/y.w,1/y.h),s||i.uniform2f(t.dyeTexelSize,1/y.w,1/y.h);let r=y.read.attach(0);i.uniform1i(t.uVelocity,r),i.uniform1i(t.uSource,r),i.uniform1f(t.dt,e),i.uniform1f(t.dissipation,n.velDiss),i.uniform1f(t.dry,0),m(y.write),y.swap(),s||i.uniform2f(t.dyeTexelSize,1/b.w,1/b.h),i.uniform1i(t.uVelocity,y.read.attach(0)),i.uniform1i(t.uSource,b.read.attach(1)),i.uniform1f(t.dissipation,n.dyeDiss),i.uniform1f(t.dry,n.dry),m(b.write),b.swap()}let ie=new Float32Array(16),ae=null,O=null,k=null,A=null,j=!1,M={soak:t.soaked===!1?0:1,run:0,out:1,from:0};function N(){i.bindFramebuffer(i.FRAMEBUFFER,null),i.viewport(0,0,i.drawingBufferWidth,i.drawingBufferHeight),i.disable(i.BLEND);let t=(j?p.type:p.show).use();i.uniform1i(t.uDye,b.read.attach(0)),i.uniform2f(t.uDyeTexel,1/b.w,1/b.h),i.uniform2f(t.uRes,e.width,e.height),i.uniform4fv(t[`uCalm[0]`],ie),i.uniform3f(t.uInk,n.ink[0],n.ink[1],n.ink[2]),i.uniform1f(t.uStrength,n.strength),i.uniform1f(t.uCap,n.cap),i.uniform1f(t.uWash,n.wash),j&&(i.uniform1i(t.uVel,y.read.attach(1)),i.uniform2f(t.uVelTexel,1/y.w,1/y.h),i.activeTexture(i.TEXTURE2),i.bindTexture(i.TEXTURE_2D,O),i.uniform1i(t.uType,2),i.uniform3f(t.uPaper,n.paper[0],n.paper[1],n.paper[2]),i.uniform1f(t.uSoak,M.soak),i.uniform1f(t.uRun,M.run),i.uniform1f(t.uBend,n.bend),i.uniform1f(t.uTypeOn,1),i.activeTexture(i.TEXTURE3),i.bindTexture(i.TEXTURE_2D,k||O),i.uniform1i(t.uOld,3),i.uniform1f(t.uOut,k?M.out:1),i.uniform1f(t.uFrom,M.from)),m(null)}function P(){if(!A)return!1;let t=e.getBoundingClientRect();if(!t.width)return!1;let n=e.width/t.width,r=e.height/t.height,a=ae||=document.createElement(`canvas`);a.width=e.width,a.height=e.height;let o=a.getContext(`2d`);o.fillStyle=`#fff`,o.textBaseline=`alphabetic`;for(let e of A){let i=getComputedStyle(e),a=e.firstChild;if(!a||a.nodeType!==3)continue;let s=parseFloat(i.fontSize);o.font=`${i.fontWeight} ${s*r}px ${i.fontFamily}`;let c=i.textTransform===`uppercase`,l=o.measureText(`H`).fontBoundingBoxAscent,u=document.createRange();for(let e=0;e<a.length;e++){u.setStart(a,e),u.setEnd(a,e+1);let i=u.getBoundingClientRect(),s=c?a.data[e].toUpperCase():a.data[e];o.fillText(s,(i.left-t.left)*n,(i.top-t.top)*r+l)}}return O||=i.createTexture(),i.activeTexture(i.TEXTURE2),i.bindTexture(i.TEXTURE_2D,O),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!0),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,a),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.generateMipmap(i.TEXTURE_2D),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),!0}let oe=t.calm||[];function F(){let t=e.getBoundingClientRect();ie.fill(0),oe.slice(0,4).forEach((e,n)=>{let r=e?.getBoundingClientRect();r&&r.width&&t.width&&ie.set([(r.left-t.left)/t.width,1-(r.bottom-t.top)/t.height,(r.right-t.left)/t.width,1-(r.top-t.top)/t.height],n*4)})}F();let I=D(),L={x:0,y:0,moved:!1,last:-1e9};function se(t){let n=e.getBoundingClientRect();return[(t.clientX-n.left)/n.width,1-(t.clientY-n.top)/n.height]}let ce=(e,t)=>e>=0&&e<=1&&t>=0&&t<=1;function le(e){let n=e.clientX+`,`+e.clientY;if(n===fe)return;if(fe=n,performance.now()-pe<90||t.gate&&!t.gate(e)){I.lift();return}let[r,i]=se(e);ce(r,i)?(L.x=r,L.y=i,L.moved=!0,L.last=performance.now(),Q()):I.lift()}function ue(e,t,r=1){let i=n.radius*r,a=Math.random()<.5?-1:1;for(let n=0;n<9;n++){let o=Math.random()*6.28,s=n?i*(.5+Math.random()*1.5):0,c=e+Math.cos(o)*s/E(),l=t+Math.sin(o)*s;ne(c,l,n?.42:1.1,i*(n?.7+Math.random()*.6:1.25)),n%2&&te(c,l,-Math.sin(o)*a*210*r+Math.cos(o)*130,Math.cos(o)*a*210*r+Math.sin(o)*130,i*1.2)}}function de(e){let[n,r]=se(e);!ce(n,r)||t.gate&&!t.gate(e)||(ue(n,r),L.last=performance.now(),Q())}let fe=``,pe=-1e9,me=window.scrollY;function he(){Math.abs(window.scrollY-me)>1.5&&(pe=performance.now(),I.lift()),me=window.scrollY}window.addEventListener(`scroll`,he,{passive:!0});let R=t.host||e;R.addEventListener(`pointermove`,le,{passive:!0}),R.addEventListener(`pointerdown`,de,{passive:!0});let ge=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)},z=[0];for(let e=1;e<=96;e++){let t=(e-.5)/96;z.push(z[e-1]+(.25+.75*ge(0,.16,t))*(1-.8*ge(.6,1,t)))}let _e=e=>{let t=e*96,n=Math.min(95,Math.floor(t));return(z[n]+(z[n+1]-z[n])*(t-n))/z[96]},B=[];function ve(e,{dur:t,delay:r=0,amount:i=n.amount,radius:a=n.radius,force:o=1.1}={}){let s=[0];for(let t=1,n=e[0];t<=48;t++){let r=V(e,t/48);s.push(s[t-1]+Math.hypot((r[0]-n[0])*E(),r[1]-n[1])),n=r}let c=t||Math.max(2.8,s[48]/.62);return B.push({pts:e,run:s,dur:c,t:-r,amount:i,radius:a,force:o,brush:D()}),Q(),c}let ye=(e,t)=>{let n=_e(t)*e.run[48],r=1;for(;r<48&&e.run[r]<n;)r++;return V(e.pts,(r-1+(n-e.run[r-1])/Math.max(1e-6,e.run[r]-e.run[r-1]))/48)},V=(e,t)=>{let n=1-t,r=n*n*n,i=3*n*n*t,a=3*n*t*t,o=t*t*t;return[r*e[0][0]+i*e[1][0]+a*e[2][0]+o*e[3][0],r*e[0][1]+i*e[1][1]+a*e[2][1]+o*e[3][1]]};function be(e,t){for(let n=B.length-1;n>=0;n--){let r=B[n];if(r.t+=e,r.t<0)continue;let i=Math.min(r.t/r.dur,1),[a,o]=ye(r,i),s=Math.sin(Math.PI*Math.min(1,.12+i*.88));r.brush.to(a,o,t,{amount:r.amount*(.35+.65*s),radius:r.radius*(.55+.6*s),force:r.force}),i>=1&&B.splice(n,1)}}let H=(e,t)=>e+Math.random()*(t-e),U=[[[1.04,.62],[.72,.18],[.5,.88],[.05,.5]],[[-.04,.74],[.28,.28],[.52,.96],[.98,.32]],[[1.04,.3],[.66,.66],[.42,.1],[.02,.68]],[[-.04,.32],[.3,.96],[.5,.2],[.97,.4]]],xe=0;function Se(){return ve(U[xe++%U.length].map(([e,t],n)=>[e,t+H(-.05,.05)*(n%3?1.4:1)]),{amount:n.amount*.86,radius:n.radius*H(.92,1.12),force:1.15})*1e3}function W(e=!0){i.clearColor(0,0,0,1);for(let t of e?[b.read,y.read,C.read]:[y.read,C.read])i.bindFramebuffer(i.FRAMEBUFFER,t.fb),i.clear(i.COLOR_BUFFER_BIT)}let G=[];function Ce(e){if(v>1||G.push(e)<30)return;let r=G.sort((e,t)=>e-t)[15];G=[],r>45&&v?(v=2,Y=!0,$=!0,B.length=0,Z=[],M.soak=1,M.run=0,M.out=1,W(),t.onStop?.()):r>24&&!v&&(v=1,n.dyeRes=Math.round(n.dyeRes*.65),n.simRes=Math.round(n.simRes*.75),n.pressureIters=Math.min(n.pressureIters,10),T()?(w(),F(),j&&P()):w())}let we=.78,K=n.drift?we:1,q=0,J=!0,Y=!1,X=0,Te=performance.now()+(t.idleAfter||5800),Ee=0,Z=[];function De(e){q=-1,T()&&(w(),F(),j&&P()),X&&Ce(e-X);let t=Math.min((e-(X||e))/1e3,1/30)||1/60;if(X=e,L.moved?(I.to(L.x,L.y,t),L.moved=!1):e-L.last>160&&I.lift(),n.drift&&!n.cued&&e-L.last>3200&&e>Te&&(Te=e+Se()+H(900,1700)),n.drift){let n=e-L.last<2600;K+=((n?1:we)-K)*(1-Math.exp(-(n?8:1.1)*t))}let r=t*K;be(t,r);for(let e=Z.length-1;e>=0;e--){let n=Z[e];n.t+=t;let r=Math.max(0,Math.min(n.t/n.dur,1));M[n.key]=n.from+(n.to-n.from)*r,r>=1&&(Z.splice(e,1),n.done?.())}re(r),N();let a=n.sleep&&e-Math.max(L.last,Ee)>n.sleep&&!B.length&&!Z.length;q=J&&!Y&&!a?requestAnimationFrame(De):0,a&&!Y&&(i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT))}function Q(){!q&&J&&!Y&&(X=0,q=requestAnimationFrame(De))}let Oe=`IntersectionObserver`in window?new IntersectionObserver(([e])=>{J=e.isIntersecting,J&&Q()}):null;Oe?.observe(e);let ke=()=>{document.hidden?(cancelAnimationFrame(q),q=0):Q()};document.addEventListener(`visibilitychange`,ke);let Ae=`ResizeObserver`in window?new ResizeObserver(()=>{!q&&T()&&(w(),F(),j&&P(),Y?($=!1,je()):N())}):null;Ae?.observe(e);let $=!1;function je(){if(!$){$=!0;let e=D();for(let t=0;t<=44;t++){let r=t/44,[i,a]=V([[.08,.34],[.36,.86],[.56,.08],[.93,.6]],r);e.to(i,a,1/60,{amount:n.amount*(.3+.7*Math.sin(Math.PI*r)),radius:n.radius*1.15,force:.8}),re(1/60)}W(!1)}N()}return{setType(e){if(!a)return!1;try{p.type||=d(u.type||r.typed())}catch(e){return console.warn(`ink type:`,e),!1}return A=e,j=P(),j},retype(e,{out:t=1.3,wait:r=.5,dur:i=1.8}={}){return!j||v>1?!1:([O,k]=[k,O],A=e,P()?Y?(M.soak=M.out=1,N(),!0):(n.drift&&performance.now()-L.last>2600&&(M.from=+(U[xe%U.length][0][0]>.5),Se()),M.out=M.soak=0,Z=Z.filter(e=>e.key!==`soak`&&e.key!==`out`),Z.push({key:`out`,from:0,to:1,dur:t,t:0},{key:`soak`,from:0,to:1,dur:i,t:-r}),Q(),!0):([O,k]=[k,O],!1))},soak(e=1.7,t){M.soak=0,Z=Z.filter(e=>e.key!==`soak`),Z.push({key:`soak`,from:0,to:1,dur:e,t:0,done:t}),Q()},setSoak(e){M.soak=e,Q()},setRun(e){Math.abs(M.run-e)>1e-4&&(M.run=e,Q())},stroke:ve,drop(e,t,n){ue(e,t,n),Ee=performance.now(),Q()},shift(e){if(!q)return;let t=p.shift.use();i.uniform2f(t.uBy,0,-e),i.uniform1i(t.uTexture,b.read.attach(0)),m(b.write),b.swap(),i.uniform1i(t.uTexture,y.read.attach(0)),m(y.write),y.swap()},wipe(){I.lift(),L.moved=!1,W(),N()},setPaused(e){v>1||(Y=e,e?(cancelAnimationFrame(q),q=0,B.length=0,M.run=0,M.soak=1,M.out=1,Z=[],W(),$=!1,je()):Q())},setInk(e,t,r){n.ink=e,t&&(n.paper=t),r&&(n.cap=r),(Y||!q)&&N()},setCalm(e){oe=e,F()},redraw(){N()},destroy(){cancelAnimationFrame(q),Oe?.disconnect(),Ae?.disconnect(),document.removeEventListener(`visibilitychange`,ke),window.removeEventListener(`scroll`,he),R.removeEventListener(`pointermove`,le),R.removeEventListener(`pointerdown`,de),[y,b,x,S,C].forEach(e=>e&&e.free()),O&&i.deleteTexture(O),k&&i.deleteTexture(k),i.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{d as createInk,u as warmInk};