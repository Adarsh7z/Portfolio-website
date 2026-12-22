import { useEffect, useRef } from 'react'
import { addMotion, inkRGB, paperRGB, themeNow } from '../lib/motion.js'
import { trackEntry } from '../lib/pour.js'

// as dense as it can be with the muted text over it still at 4.5:1 or better
const cap = () => (themeNow() === 'dark' ? 0.14 : 0.1)

/* The ink between the first screen and the last: one thin sheet behind the whole page. Moving the mouse leaves a
   pale wash that dries in a couple of seconds. Scrolling draws nothing: whatever is still wet goes with the page and is
   gone within a quarter of a second. It is
   kept faint enough to read over, is for mouse and trackpad only, starts with the first movement past the opening and
   sleeps when nothing moves. */
export default function PageInk() {
  const ref = useRef(null)
  useEffect(() => trackEntry(), [])
  useEffect(() => addMotion(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches) return
    const h = document.documentElement, close = document.getElementById('contact')
    let ink = null, dead = false, asked = false, y = window.scrollY, rest = 0
    const canvas = document.createElement('canvas')
    ref.current.appendChild(canvas)
    const between = () => h.classList.contains('is-past') && close.getBoundingClientRect().top > window.innerHeight * 0.75
    const first = async () => {
      if (asked || !between()) return
      asked = true
      try {
        const { createInk, warmInk } = await import('../lib/ink.js')
        if (dead) return
        await warmInk(canvas)
        if (dead) return
        ink = createInk(canvas, {
          host: window, gate: (e) => e.pointerType !== 'touch' && between(), ink: inkRGB(), paper: paperRGB(),
          cap: cap(), drift: false, sleep: 2600, maxDpr: 1, dyeRes: 480, simRes: 96, radius: 0.03, amount: 0.4, dyeDiss: 0.9, dry: 0.2,
        })
      } catch (e) { console.info('ink:', e.message) }
    }
    const onScroll = () => { const d = window.scrollY - y; y = window.scrollY; 
      if (!ink) return
      if (Math.abs(d) < window.innerHeight) ink.shift(d / window.innerHeight)
      if (Math.abs(d) < 1.5) return
      canvas.classList.add('is-away')
      clearTimeout(rest)
      rest = setTimeout(() => { ink?.wipe(); canvas.classList.remove('is-away') }, 260)
    }
    const onTheme = () => ink?.setInk(inkRGB(), paperRGB(), cap())
    window.addEventListener('pointermove', first, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('ar:theme', onTheme)
    return () => {
      dead = true; clearTimeout(rest); ink?.destroy(); canvas.remove()
      window.removeEventListener('pointermove', first); window.removeEventListener('scroll', onScroll); window.removeEventListener('ar:theme', onTheme)
    }
  }), [])
  return <div className="page-ink" ref={ref} aria-hidden="true" />
}
