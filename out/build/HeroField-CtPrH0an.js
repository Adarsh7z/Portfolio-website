import{n as e,r as t,t as n}from"./index-DfkgOwTa.js";var r=t(),i=e();function a(){let e=(0,r.useRef)(null);return(0,r.useEffect)(()=>{let t=e.current;if(!t)return;let r=!1,i=()=>{},a=()=>n(()=>import(`./three-lite-f7zXhCFH.js`).then(e=>{if(!r)try{i=l(e,t)}catch(e){console.warn(`hero field:`,e)}}),[],import.meta.url),o=setTimeout(()=>(window.requestIdleCallback||(e=>e()))(a,{timeout:1200}),120);return()=>{r=!0,clearTimeout(o),i()}},[]),(0,i.jsx)(`div`,{ref:e,className:`hero__field`,"aria-hidden":`true`})}var o=`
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
`,s=`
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
`;function c(e,t){return getComputedStyle(document.documentElement).getPropertyValue(e).trim()||t}function l(e,t){let n=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,r=new e.WebGLRenderer({antialias:!1,alpha:!0,powerPreference:`low-power`});r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)),r.setClearColor(0,0),t.appendChild(r.domElement);let i=new e.Scene,a=new e.PerspectiveCamera(42,1,.1,60);a.position.set(0,2.1,6.2),a.lookAt(0,-.2,-6);let l=new Float32Array(19200),u=0;for(let e=0;e<64;e++){let t=4+e/63*-30;for(let e=0;e<150;e++)l[u++]=-15+e/149*30,l[u++]=t}let d=new e.BufferGeometry;d.setAttribute(`aGrid`,new e.BufferAttribute(l,2)),d.setAttribute(`position`,new e.BufferAttribute(new Float32Array(28800),3)),d.boundingSphere=null;let f={uTime:{value:8},uMouse:{value:{x:99,y:99}},uLift:{value:0},uSize:{value:26},uColor:{value:new e.Color(c(`--p-muted`,`#8f9aaa`))},uHot:{value:new e.Color(c(`--p-accent`,`#a7c4e8`))}},p=new e.ShaderMaterial({vertexShader:o,fragmentShader:s,uniforms:f,transparent:!0,depthWrite:!1}),m=new e.Points(d,p);m.frustumCulled=!1,i.add(m);let h=0,g=0;function _(){let e=t.getBoundingClientRect();h=Math.max(1,Math.round(e.width)),g=Math.max(1,Math.round(e.height)),r.setSize(h,g,!1),a.aspect=h/g,a.fov=h<640?58:42,a.updateProjectionMatrix(),f.uSize.value=26*r.getPixelRatio()*(g/820)}_();let v={x:99,y:99},y=new e.Vector3,b=0,x=0;function S(e){let n=t.getBoundingClientRect(),r=(e.clientX-n.left)/n.width*2-1,i=-((e.clientY-n.top)/n.height)*2+1;if(r<-1||r>1||i<-1||i>1||(y.set(r,i,.5).unproject(a).sub(a.position).normalize(),y.y>=-.01)){x=0;return}let o=-a.position.y/y.y;v.x=a.position.x+y.x*o,v.y=a.position.z+y.z*o,x=.9}let C=()=>{x=0},w=0,T=!0,E=performance.now(),D=8,O=f.uMouse.value;function k(e){w=0;let t=Math.max(0,Math.min(64,e-E));E=e,D+=t/1e3,f.uTime.value=D,b+=(x-b)*Math.min(1,t/260),O.x===99&&(O.x=v.x,O.y=v.y),O.x+=(v.x-O.x)*Math.min(1,t/180),O.y+=(v.y-O.y)*Math.min(1,t/180),f.uLift.value=b,r.render(i,a),T&&!document.hidden&&(w=requestAnimationFrame(k))}let A=()=>{!w&&!n&&(E=performance.now(),w=requestAnimationFrame(k))},j=new IntersectionObserver(([e])=>{T=e.isIntersecting,T&&A()});j.observe(t);let M=()=>{document.hidden||A()};document.addEventListener(`visibilitychange`,M);let N=new ResizeObserver(()=>{_(),n&&r.render(i,a)});return N.observe(t),n||(window.addEventListener(`pointermove`,S,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,C)),n?r.render(i,a):A(),requestAnimationFrame(()=>t.classList.add(`is-on`)),()=>{cancelAnimationFrame(w),j.disconnect(),N.disconnect(),document.removeEventListener(`visibilitychange`,M),window.removeEventListener(`pointermove`,S),document.documentElement.removeEventListener(`pointerleave`,C),d.dispose(),p.dispose(),r.dispose(),r.domElement.remove()}}export{a as default};