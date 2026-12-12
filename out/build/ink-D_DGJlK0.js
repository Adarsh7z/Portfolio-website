var e={clear:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uTexture; uniform float value;
    void main () { gl_FragColor = value * texture2D(uTexture, vUv); }`,splat:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
    void main () {
      vec2 p = vUv - point; p.x *= aspectRatio;
      vec3 s = exp(-dot(p, p) / radius) * color;
      gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.0);
    }`,advect:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uVelocity, uSource; uniform vec2 texelSize, dyeTexelSize; uniform float dt, dissipation;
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
    }`,display:`precision highp float; precision highp sampler2D; varying vec2 vUv, vL, vR, vT, vB;
uniform sampler2D uTexture; uniform vec3 uInk; uniform float uStrength;
    void main () {
      float d = texture2D(uTexture, vUv).r;
      float a = clamp(d * uStrength, 0.0, 0.86);
      a = a * a * (3.0 - 2.0 * a);
      gl_FragColor = vec4(uInk * a, a);
    }`};function t(t,n={}){let r={simRes:128,dyeRes:640,curl:30,pressureIters:18,velDiss:1.1,dyeDiss:.62,force:5200,radius:.07,ink:[.07,.07,.07],strength:1.05,drift:!0,...n},i={alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:`low-power`},a=t.getContext(`webgl2`,i),o=!!a;if(a||=t.getContext(`webgl`,i)||t.getContext(`experimental-webgl`,i),!a)throw Error(`no webgl`);let s,c;if(o){if(!a.getExtension(`EXT_color_buffer_float`)&&!a.getExtension(`EXT_color_buffer_half_float`))throw Error(`no float targets`);c=!!a.getExtension(`OES_texture_float_linear`)||!0,s={internal:a.RGBA16F,format:a.RGBA,type:a.HALF_FLOAT}}else{let e=a.getExtension(`OES_texture_half_float`);if(!e)throw Error(`no half float`);c=!!a.getExtension(`OES_texture_half_float_linear`),s={internal:a.RGBA,format:a.RGBA,type:e.HALF_FLOAT_OES}}let l=c?a.LINEAR:a.NEAREST;function u(e,t){let n=a.createShader(e);if(a.shaderSource(n,t),a.compileShader(n),!a.getShaderParameter(n,a.COMPILE_STATUS))throw Error(a.getShaderInfoLog(n));return n}let d=u(a.VERTEX_SHADER,`
precision highp float;
attribute vec2 aPos;
uniform vec2 texelSize;
varying vec2 vUv, vL, vR, vT, vB;
void main () {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0); vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y); vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`);function f(e){let t=a.createProgram();if(a.attachShader(t,d),a.attachShader(t,u(a.FRAGMENT_SHADER,e)),a.bindAttribLocation(t,0,`aPos`),a.linkProgram(t),!a.getProgramParameter(t,a.LINK_STATUS))throw Error(a.getProgramInfoLog(t));let n={},r=a.getProgramParameter(t,a.ACTIVE_UNIFORMS);for(let e=0;e<r;e++){let r=a.getActiveUniform(t,e).name;n[r]=a.getUniformLocation(t,r)}return{p:t,u:n,use(){return a.useProgram(t),n}}}let p={};for(let t in e)p[t]=f(t===`advect`&&!c?`#define MANUAL
`+e[t]:e[t]);a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),a.STATIC_DRAW),a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),a.STATIC_DRAW),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0),a.enableVertexAttribArray(0);function m(e){e?(a.viewport(0,0,e.w,e.h),a.bindFramebuffer(a.FRAMEBUFFER,e.fb)):(a.viewport(0,0,a.drawingBufferWidth,a.drawingBufferHeight),a.bindFramebuffer(a.FRAMEBUFFER,null)),a.drawElements(a.TRIANGLES,6,a.UNSIGNED_SHORT,0)}function h(e,t){a.activeTexture(a.TEXTURE0);let n=a.createTexture();a.bindTexture(a.TEXTURE_2D,n),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,l),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texImage2D(a.TEXTURE_2D,0,s.internal,e,t,0,s.format,s.type,null);let r=a.createFramebuffer();if(a.bindFramebuffer(a.FRAMEBUFFER,r),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,n,0),a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE)throw Error(`incomplete target`);return a.viewport(0,0,e,t),a.clearColor(0,0,0,1),a.clear(a.COLOR_BUFFER_BIT),{tex:n,fb:r,w:e,h:t,attach(e){return a.activeTexture(a.TEXTURE0+e),a.bindTexture(a.TEXTURE_2D,n),e},free(){a.deleteTexture(n),a.deleteFramebuffer(r)}}}function g(e,t){let n=h(e,t),r=h(e,t);return{w:e,h:t,get read(){return n},get write(){return r},swap(){let e=n;n=r,r=e},free(){n.free(),r.free()}}}function _(e){let t=a.drawingBufferWidth/a.drawingBufferHeight,n=t<1?1/t:t,r=Math.round(e),i=Math.round(e*n);return a.drawingBufferWidth>a.drawingBufferHeight?[i,r]:[r,i]}let v,y,b,x,S;function C(){[v,y,b,x,S].forEach(e=>e&&e.free());let[e,t]=_(r.simRes),[n,i]=_(r.dyeRes);v=g(e,t),y=g(n,i),S=g(e,t),b=h(e,t),x=h(e,t)}function w(){let e=Math.min(window.devicePixelRatio||1,1.5),n=Math.max(2,Math.round(t.clientWidth*e)),r=Math.max(2,Math.round(t.clientHeight*e));return t.width===n&&t.height===r?!1:(t.width=n,t.height=r,!0)}w(),C();let T=()=>t.width/t.height;function E(e,t,n,i,o,s=r.radius){let c=s/100;T()>1&&(c*=T());let l=p.splat.use();a.uniform1i(l.uTarget,v.read.attach(0)),a.uniform1f(l.aspectRatio,T()),a.uniform2f(l.point,e,t),a.uniform3f(l.color,n,i,0),a.uniform1f(l.radius,c),m(v.write),v.swap(),a.uniform1i(l.uTarget,y.read.attach(0)),a.uniform3f(l.color,o,o,o),m(y.write),y.swap()}function D(e){a.disable(a.BLEND);let t=p.curl.use();a.uniform2f(t.texelSize,1/v.w,1/v.h),a.uniform1i(t.uVelocity,v.read.attach(0)),m(x),t=p.vorticity.use(),a.uniform2f(t.texelSize,1/v.w,1/v.h),a.uniform1i(t.uVelocity,v.read.attach(0)),a.uniform1i(t.uCurl,x.attach(1)),a.uniform1f(t.curl,r.curl),a.uniform1f(t.dt,e),m(v.write),v.swap(),t=p.divergence.use(),a.uniform2f(t.texelSize,1/v.w,1/v.h),a.uniform1i(t.uVelocity,v.read.attach(0)),m(b),t=p.clear.use(),a.uniform1i(t.uTexture,S.read.attach(0)),a.uniform1f(t.value,.8),m(S.write),S.swap(),t=p.pressure.use(),a.uniform2f(t.texelSize,1/v.w,1/v.h),a.uniform1i(t.uDivergence,b.attach(0));for(let e=0;e<r.pressureIters;e++)a.uniform1i(t.uPressure,S.read.attach(1)),m(S.write),S.swap();t=p.gradient.use(),a.uniform2f(t.texelSize,1/v.w,1/v.h),a.uniform1i(t.uPressure,S.read.attach(0)),a.uniform1i(t.uVelocity,v.read.attach(1)),m(v.write),v.swap(),t=p.advect.use(),a.uniform2f(t.texelSize,1/v.w,1/v.h),c||a.uniform2f(t.dyeTexelSize,1/v.w,1/v.h);let n=v.read.attach(0);a.uniform1i(t.uVelocity,n),a.uniform1i(t.uSource,n),a.uniform1f(t.dt,e),a.uniform1f(t.dissipation,r.velDiss),m(v.write),v.swap(),c||a.uniform2f(t.dyeTexelSize,1/y.w,1/y.h),a.uniform1i(t.uVelocity,v.read.attach(0)),a.uniform1i(t.uSource,y.read.attach(1)),a.uniform1f(t.dissipation,r.dyeDiss),m(y.write),y.swap()}function O(){a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,a.drawingBufferWidth,a.drawingBufferHeight),a.clearColor(0,0,0,0),a.clear(a.COLOR_BUFFER_BIT),a.enable(a.BLEND),a.blendFunc(a.ONE,a.ONE_MINUS_SRC_ALPHA);let e=p.display.use();a.uniform1i(e.uTexture,y.read.attach(0)),a.uniform3f(e.uInk,r.ink[0],r.ink[1],r.ink[2]),a.uniform1f(e.uStrength,r.strength),m(null)}function k(){for(let e=0;e<9;e++){let e=Math.random()*Math.PI*2;E(.12+Math.random()*.76,.18+Math.random()*.64,Math.cos(e)*1400,Math.sin(e)*1400,.22+Math.random()*.22,r.radius*(.9+Math.random()*.8))}}let A={x:0,y:0,px:0,py:0,moved:!1,has:!1,last:0};function j(e){let n=t.getBoundingClientRect();return[(e.clientX-n.left)/n.width,1-(e.clientY-n.top)/n.height,n]}function M(e){let[t,n]=j(e);t<0||t>1||n<0||n>1?A.has=!1:(A.has||=(A.px=t,A.py=n,!0),A.x=t,A.y=n,A.moved=!0,A.last=performance.now(),H())}function N(e){let[t,n]=j(e);if(!(t<0||t>1||n<0||n>1)){for(let e=0;e<3;e++){let e=Math.random()*Math.PI*2;E(t,n,Math.cos(e)*900,Math.sin(e)*900,.42,r.radius*1.5)}A.last=performance.now(),H()}}let P=n.host||t;P.addEventListener(`pointermove`,M,{passive:!0}),P.addEventListener(`pointerdown`,N,{passive:!0});let F=0,I=!0,L=!1,R=0,z=0,B=performance.now();function V(e){F=0,w()&&C();let t=Math.min((e-(R||e))/1e3,1/30)||1/60;if(R=e,A.moved){let e=(A.x-A.px)*(T()>1?T():1),t=(A.y-A.py)/(T()<1?T():1),n=Math.min(Math.hypot(e,t)*40,1);E(A.x,A.y,e*r.force,t*r.force,.035+n*.16),A.px=A.x,A.py=A.y,A.moved=!1}if(r.drift&&e-A.last>2600&&e-z>1100){z=e;let t=(e-B)/1e3,n=.5+.34*Math.sin(t*.37),i=.5+.28*Math.sin(t*.53+1.3),a=t*.9;E(n,i,Math.cos(a)*700,Math.sin(a)*700,.2,r.radius*1.2)}D(t),O(),I&&!L&&(F=requestAnimationFrame(V))}function H(){!F&&I&&!L&&(R=0,F=requestAnimationFrame(V))}let U=`IntersectionObserver`in window?new IntersectionObserver(([e])=>{I=e.isIntersecting,I&&H()}):null;U?.observe(t);let W=()=>{document.hidden?(cancelAnimationFrame(F),F=0):H()};document.addEventListener(`visibilitychange`,W),k();function G(){for(let e=0;e<70;e++)D(1/60);O()}return{setPaused(e){L=e,e?(cancelAnimationFrame(F),F=0,G()):H()},setInk(e){r.ink=e,(L||!F)&&O()},start(){L?G():H()},destroy(){cancelAnimationFrame(F),U?.disconnect(),document.removeEventListener(`visibilitychange`,W),P.removeEventListener(`pointermove`,M),P.removeEventListener(`pointerdown`,N),[v,y,b,x,S].forEach(e=>e&&e.free()),a.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{t as createInk};