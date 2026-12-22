// One scroll, one stop. While a pinned section holds the screen, a single wheel click, trackpad swipe or arrow key moves
// it on by exactly one item, however hard it was scrolled; past the first or last item the page scrolls on as usual.
// Touch and the scroll bar stay native and settle on the nearest item in the direction they were going.
import { getLenis, onWheel } from './motion.js'

const HOLD = 620 // ms an item keeps the screen before the next scroll the same way counts
const NEAR = 12 // px: this close to the first or last item is on it
const ease = (t) => 1 - Math.pow(1 - t, 4)

// `range` returns the scroll positions of the first and the last of `count` items
export function stepScroll({ count, range }) {
  let at = 0, moving = false, held = 0, leaving = 0, way = 1
  let lastT = -1e9, lastSize = 0, lastDir = 0
  let idle = 0, touching = false, y0 = window.scrollY, dir = 1
  const step = () => { const [a, b] = range(); return (b - a) / (count - 1) }

  function to(i, duration = 0.8) {
    const lenis = getLenis()
    at = Math.max(0, Math.min(count - 1, i))
    const y = range()[0] + at * step()
    if (!lenis) { window.scrollTo(0, y); return }
    way = Math.sign(y - lenis.scroll) || way
    moving = true; held = performance.now() + HOLD; leaving = 0
    lenis.scrollTo(y, { duration, easing: ease, onComplete: () => { moving = false } })
  }
  const here = (y) => { if (!moving) at = Math.round((y - range()[0]) / step()) }

  const wheel = ({ deltaX, deltaY, event }) => {
    const lenis = getLenis()
    if (event.type !== 'wheel' || event.ctrlKey || !lenis || lenis.isStopped || !deltaY || Math.abs(deltaX) > Math.abs(deltaY)) return true
    const now = performance.now(), size = Math.abs(deltaY), d = Math.sign(deltaY)
    // A new scroll, or the glide of the last one? A trackpad's glide only fades; a new swipe comes after a pause, grows
    // or turns round, and a wheel mouse repeats the same size of click.
    const fresh = now - lastT > 130 || size > lastSize * 1.35 + 3 || (size >= 60 && Math.abs(size - lastSize) < 1) || d !== lastDir
    lastT = now; lastSize = size; lastDir = d
    const [a, b] = range(), y = lenis.scroll
    const stop = () => { if (event.cancelable) event.preventDefault(); return false }
    if (y < a - NEAR || y > b + NEAR) {
      if (moving && d === way) return stop()
      moving = false
      // arriving: stop on the first item met, never past it
      const next = lenis.targetScroll + deltaY
      if ((y < a && next >= a) || (y > b && next <= b)) { to(d > 0 ? 0 : count - 1, 0.7); return stop() }
      leaving = 0
      return true
    }
    if (leaving === d) return true
    // turning back never waits
    if (!fresh || (now < held && d === way)) return stop()
    here(y)
    if (at + d < 0 || at + d > count - 1) { leaving = d; return true }
    to(at + d)
    return stop()
  }

  const key = (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !getLenis() || getLenis().isStopped) return
    if (e.target.closest?.('input, textarea, select, [contenteditable]') || (e.key === ' ' && e.target.closest?.('a, button'))) return
    const d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key]
    const [a, b] = range(), y = window.scrollY
    if (!d || y < a - NEAR || y > b + NEAR) return
    here(y)
    if (at + d < 0 || at + d > count - 1) return
    e.preventDefault()
    to(at + d, 0.45)
  }

  // whatever was not a wheel or a key: let it come to rest, then finish the move it began
  const settle = () => {
    const [a, b] = range(), y = window.scrollY, f = (y - a) / step()
    if (moving || touching || y <= a + 2 || y >= b - 2 || Math.abs(f - Math.round(f)) < 0.02) return
    to(dir > 0 ? Math.ceil(f - 0.12) : Math.floor(f + 0.12), 0.6)
  }
  const wait = () => { clearTimeout(idle); idle = setTimeout(settle, 200) }
  const scroll = () => { const y = window.scrollY; if (y !== y0) dir = Math.sign(y - y0); y0 = y; wait() }
  const down = () => { touching = true; moving = false }
  const up = () => { touching = false; wait() }

  const off = onWheel(wheel)
  window.addEventListener('keydown', key)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('touchstart', down, { passive: true })
  window.addEventListener('touchend', up, { passive: true }); window.addEventListener('touchcancel', up, { passive: true })
  return {
    to,
    destroy() {
      off(); clearTimeout(idle)
      window.removeEventListener('keydown', key); window.removeEventListener('scroll', scroll)
      window.removeEventListener('touchstart', down); window.removeEventListener('touchend', up); window.removeEventListener('touchcancel', up)
    },
  }
}
