// Type that soaks into the paper: the letters start as uneven wet blots, draw together and dry sharp. An SVG filter
// does it (blur, a ragged displacement, then a threshold that closes to the true outline), so the words stay real
// text the whole time. The filter lasts under a second and is taken off when it ends.
import { gsap } from './motion.js'

const NS = 'http://www.w3.org/2000/svg'
let n = 0

// Safari draws these filters on the processor, and phones have better uses for the time: both keep the plain rise
export const canSoak = () => {
  const ua = navigator.userAgent
  return !(/safari/i.test(ua) && !/chrome|chromium|android/i.test(ua)) && window.matchMedia('(min-width: 900px) and (hover: hover)').matches
}

export function soak(el, { delay = 0, dur = 1, size } = {}) {
  const px = size || parseFloat(getComputedStyle(el).fontSize)
  const s = Math.min(1.5, Math.max(0.5, px / 90))
  const id = `soak-${++n}`
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0'
  svg.innerHTML = `<filter id="${id}" x="-4%" y="-14%" width="108%" height="128%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${0.018 / s} ${0.03 / s}" numOctaves="2" seed="${n % 60}" result="n"/>
<feGaussianBlur in="SourceGraphic" stdDeviation="0" result="b"/>
<feDisplacementMap in="b" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feComponentTransfer in="d"><feFuncA type="linear" slope="1" intercept="0"/></feComponentTransfer></filter>`
  document.body.appendChild(svg)
  const [blur, disp, fn] = ['feGaussianBlur', 'feDisplacementMap', 'feFuncA'].map((t) => svg.querySelector(t))
  const o = { k: 0 }
  const paint = () => {
    const k = o.k, wet = 1 - k
    const slope = 1 + 9 * wet * k * 1.6 + 2 * wet
    // the threshold opens wide (blots swell) and closes on the true edge
    const th = 0.5 + 0.34 * Math.max(0, 1 - k / 0.3) - 0.24 * Math.sin(Math.PI * Math.min(1, k))
    blur.setAttribute('stdDeviation', (7 * s * wet * wet).toFixed(2))
    disp.setAttribute('scale', (34 * s * wet * wet).toFixed(1))
    fn.setAttribute('slope', slope.toFixed(2)); fn.setAttribute('intercept', (k > 0.995 ? 0 : 0.5 - slope * th).toFixed(3))
  }
  paint()
  el.style.filter = `url(#${id})`
  el.style.opacity = '0'
  const end = () => { el.style.filter = ''; el.style.opacity = ''; svg.remove() }
  const tl = gsap.timeline({ delay, onComplete: end })
    .to(el, { opacity: 1, duration: 0.16, ease: 'none' }, 0)
    .to(o, { k: 1, duration: dur, ease: 'power2.out', onUpdate: paint }, 0)
  return () => { tl.kill(); end() }
}
