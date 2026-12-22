// One switch for all scroll motion. Sections register a setup (GSAP ScrollTrigger work inside a gsap.context) that
// returns its cleanup; while motion is on the setups run in page order over Lenis smooth scrolling, and switching
// motion off (the header's Motion switch, or reduced motion on first visit) reverts every one of them to the plain,
// fully visible page and stops Lenis.
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

const setups = []
const active = new Map()
let lenis = null
let started = false
const tick = (t) => lenis?.raf(t * 1000)

// a section may take over the wheel while it holds the screen: its handler returns false for an event it has dealt with
const wheels = new Set()
export const onWheel = (fn) => { wheels.add(fn); return () => wheels.delete(fn) }
export const getLenis = () => lenis

export const motionOn = () => typeof document !== 'undefined' && document.documentElement.dataset.motion !== 'off'
export { gsap, ScrollTrigger }

export function addMotion(fn) {
  setups.push(fn)
  if (started && motionOn()) { run(fn); ScrollTrigger.refresh() }
  return () => { stop(fn); const i = setups.indexOf(fn); if (i > -1) setups.splice(i, 1) }
}
function run(fn) {
  if (active.has(fn)) return
  let c = null
  try { c = fn() } catch (e) { console.warn('motion:', e) }
  active.set(fn, c)
}
function stop(fn) {
  if (!active.has(fn)) return
  const c = active.get(fn)
  active.delete(fn)
  try { c?.() } catch (e) { console.warn('motion:', e) }
}

function startLenis() {
  if (lenis) return
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, smoothWheel: true, virtualScroll: (d) => { for (const fn of wheels) if (fn(d) === false) return false; return true } })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
}
function stopLenis() {
  if (!lenis) return
  gsap.ticker.remove(tick)
  lenis.destroy()
  lenis = null
}

function apply() {
  if (motionOn()) {
    startLenis()
    setups.forEach(run)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  } else {
    ;[...active.keys()].reverse().forEach(stop)
    stopLenis()
    ScrollTrigger.getAll().forEach((t) => t.kill())
  }
}

export function startMotion() {
  if (started) return
  started = true
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
  apply()
  document.fonts?.ready.then(() => ScrollTrigger.refresh())
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
  // in-page links glide with Lenis and leave the address bar tidy
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return
    const id = a.getAttribute('href').slice(1)
    const el = id ? document.getElementById(id) : document.body
    if (!el) return
    e.preventDefault()
    scrollToEl(el)
    history.replaceState(null, '', id ? `#${id}` : location.pathname)
  })
}

export function scrollToEl(el, offset = 0) {
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.3, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'auto', block: 'start' })
  // keep keyboard focus with the destination
  if (el.id && !el.matches('a, button, input, textarea, select, [tabindex]')) {
    el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
  }
}
export function lockScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start()
  document.documentElement.classList.toggle('is-locked', on)
}

export function setMotion(on) {
  document.documentElement.dataset.motion = on ? 'on' : 'off'
  try { localStorage.setItem('ar-motion', on ? 'on' : 'off') } catch (e) {}
  apply()
  window.dispatchEvent(new CustomEvent('ar:motion', { detail: on }))
}

export function setTheme(t) {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#121211' : '#e9e9e5')
  try { localStorage.setItem('ar-theme', t) } catch (e) {}
  window.dispatchEvent(new CustomEvent('ar:theme', { detail: t }))
}
export const themeNow = () => (typeof document !== 'undefined' && document.documentElement.dataset.theme) || 'light'
// the ink colour each theme draws with
export const inkRGB = (t = themeNow()) => (t === 'dark' ? [0.925, 0.925, 0.902] : [0.0706, 0.0706, 0.0667])
export const paperRGB = (t = themeNow()) => (t === 'dark' ? [0.0706, 0.0706, 0.0667] : [0.914, 0.914, 0.898])
