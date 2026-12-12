function e(e){let t=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!t)throw Error(`no webgl`);let n=(e,n)=>{let r=t.createShader(e);if(t.shaderSource(r,n),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(r));return r},r=t.createProgram();if(t.attachShader(r,n(t.VERTEX_SHADER,`attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`)),t.attachShader(r,n(t.FRAGMENT_SHADER,`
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
}`)),t.bindAttribLocation(r,0,`aPos`),t.linkProgram(r),!t.getProgramParameter(r,t.LINK_STATUS))throw Error(`link`);t.useProgram(r);let i=e=>t.getUniformLocation(r,e),a={A:i(`uA`),B:i(`uB`),frame:i(`uFrame`),sA:i(`uSizeA`),sB:i(`uSizeB`),mouse:i(`uMouse`),p:i(`uP`),hover:i(`uHover`),time:i(`uTime`),seed:i(`uSeed`),ink:i(`uInk`)};t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.enableVertexAttribArray(0),t.uniform1i(a.A,0),t.uniform1i(a.B,1);let o=new Map;function s(e){if(o.has(e))return o.get(e);let n=t.createTexture();t.bindTexture(t.TEXTURE_2D,n),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e);let r={t:n,w:e.naturalWidth,h:e.naturalHeight};return o.set(e,r),r}let c={a:null,b:null,p:1,hover:0,hoverTo:0,mx:.5,my:.5,ink:[.07,.07,.07],seed:0},l=0,u=performance.now(),d=null;function f(){let t=Math.min(window.devicePixelRatio||1,2),n=Math.round(e.clientWidth*t),r=Math.round(e.clientHeight*t);n&&r&&(e.width!==n||e.height!==r)&&(e.width=n,e.height=r)}function p(n){if(f(),!c.a)return;let r=c.b||c.a;t.viewport(0,0,e.width,e.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,c.a.t),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,r.t),t.uniform2f(a.frame,e.width,e.height),t.uniform2f(a.sA,c.a.w,c.a.h),t.uniform2f(a.sB,r.w,r.h),t.uniform2f(a.mouse,c.mx,c.my),t.uniform1f(a.p,c.p),t.uniform1f(a.hover,c.hover),t.uniform1f(a.time,(n-u)/1e3),t.uniform1f(a.seed,c.seed),t.uniform3f(a.ink,c.ink[0],c.ink[1],c.ink[2]),t.drawArrays(t.TRIANGLE_STRIP,0,4)}function m(e){if(l=0,c.hover+=(c.hoverTo-c.hover)*.08,d){let t=Math.min((e-d.start)/d.dur,1);c.p=1-(1-t)**3,t>=1&&(c.a=c.b,c.b=null,c.p=1,d=null)}p(e),(d||c.hoverTo>0||c.hover>.002)&&(l=requestAnimationFrame(m))}let h=()=>{l||=requestAnimationFrame(m)};return{show(e,t=!0){let n=s(e);if(!c.a||!t){c.a=n,c.b=null,d=null,c.p=1,p(performance.now());return}if(d&&(c.a=c.b),c.a===n)return;c.b=n,c.seed=Math.random()*10;let r=c.a;c.a=r,d={start:performance.now(),dur:1100},c.p=0,h()},pointer(e,t,n){c.mx=e,c.my=t,c.hoverTo=+!!n,h()},setInk(e){c.ink=e,p(performance.now())},resize(){p(performance.now())},destroy(){cancelAnimationFrame(l),o.forEach(e=>t.deleteTexture(e.t)),t.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{e as createDissolve};