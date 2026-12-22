import { useEffect, useRef, useState } from 'react'
import { motionOn, inkRGB, paperRGB } from '../lib/motion.js'

/* The ink field, mounted after hydration on a canvas that fills its section. `hostRef` is the element whose pointer
   stirs it. With `type` (a selector), the ink also draws those lines of the section itself once their face has loaded,
   and `onReady(ink, drawsType)` hands the live ink to the section. Until it runs (or if WebGL is refused) a still
   smudge stands in and the browser's own text shows, so nothing is ever missing.
   `near` waits until the section comes close before starting. */
export default function Ink({ hostRef, type, calm, near = false, onReady, options }) {
  const ref = useRef(null)
  const ready = useRef(onReady)
  ready.current = onReady
  const [live, setLive] = useState(false)
  useEffect(() => {
    let ink = null, dead = false, io = null, typed = false
    const host = hostRef.current
    const drawType = () => {
      if (!type || typed || !ink || !motionOn()) return
      // the class first: it puts the lines at rest, where the ink measures them
      host.classList.add('has-ink-type')
      typed = ink.setType([...host.querySelectorAll(type)])
      if (!typed) host.classList.remove('has-ink-type')
    }
    const init = async () => {
      if (dead || !ref.current) return
      let made = false
      try {
        const first = type && host.querySelector(type)
        const cs = first && getComputedStyle(first)
        const [{ createInk }] = await Promise.all([
          import('../lib/ink.js').then(async (m) => { if (!dead) await m.warmInk(ref.current, { type: !!type }); return m }),
          first ? document.fonts.load(`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, first.textContent) : null,
        ])
        if (dead) return
        const small = window.innerWidth < 760
        ink = createInk(ref.current, {
          host, ink: inkRGB(), paper: paperRGB(), onStop: () => host.classList.add('no-ink'), calm: calm ? [...host.querySelectorAll(calm)] : [],
          dyeRes: small ? 420 : 720, simRes: small ? 96 : 128, maxDpr: 2, ...(small ? { radius: 0.017, amount: 0.32, pressureIters: 12 } : null), ...options,
        })
        drawType()
        if (!motionOn()) ink.setPaused(true)
        setLive(true)
        made = true
      } catch (e) { console.info('ink:', e.message); host.classList.add('no-ink') }
      if (!dead) ready.current?.(made ? ink : null, typed)
    }
    if (near && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); init() } }, { rootMargin: '700px 0px' })
      io.observe(host)
    } else init()
    const onTheme = () => ink?.setInk(inkRGB(), paperRGB())
    const onMotion = (e) => {
      if (!ink) return
      if (e.detail) { drawType(); if (typed) host.classList.add('has-ink-type'); ink.setPaused(false) }
      else { ink.setPaused(true) }
    }
    window.addEventListener('ar:theme', onTheme)
    window.addEventListener('ar:motion', onMotion)
    return () => {
      dead = true; io?.disconnect(); ink?.destroy(); host?.classList.remove('has-ink-type')
      window.removeEventListener('ar:theme', onTheme); window.removeEventListener('ar:motion', onMotion)
    }
  }, [hostRef, type, calm, near, options])
  return (
    <div className={`ink${live ? ' is-live' : ''}`} aria-hidden="true">
      <div className="ink__still"><i /><i /><i /></div>
      <canvas ref={ref} className="ink__canvas" />
    </div>
  )
}
