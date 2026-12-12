import { useEffect, useState } from 'react'

/* The first visit of a session opens on a short count to 100 while the page and its faces arrive, then the sheet
   lifts. Later visits, and motion switched off, skip it. A CSS timer hides it even if this never runs. */
export default function Loader() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const h = document.documentElement
    const done = () => { window.__arLoaded = true; window.dispatchEvent(new Event('ar:loaded')) }
    if (!h.classList.contains('is-loading')) { done(); return }
    let raf = 0, finished = false
    const start = performance.now()
    const finish = () => {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      setN(100)
      h.classList.add('is-loaded')
      try { sessionStorage.setItem('ar-seen', '1') } catch (e) {}
      setTimeout(done, 380)
      setTimeout(() => h.classList.remove('is-loading', 'is-loaded'), 1100)
    }
    const step = (now) => {
      let k = Math.min((now - start) / 1300, 1)
      if (document.readyState !== 'complete') k = Math.min(k, 0.9)
      setN(Math.round((1 - Math.pow(1 - k, 2)) * 100))
      if (k >= 1) finish(); else raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    const cap = setTimeout(finish, 2600)
    return () => { cancelAnimationFrame(raf); clearTimeout(cap) }
  }, [])
  return (
    <div className="loader" aria-hidden="true">
      <span className="loader__name">Adarsh Reddy</span>
      <span className="loader__line label">Mixing the ink</span>
      <span className="loader__n">{String(n).padStart(3, '0')}</span>
    </div>
  )
}
