import { useEffect, useRef } from 'react'
import Ink from './Ink.jsx'
import { addMotion, gsap } from '../lib/motion.js'

const Down = () => (
  <svg className="arrow arrow--down" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v8.5M2.5 6.8 6 10.2l3.5-3.4" /></svg>
)

/* The first screen: his name in stirred ink. The two lines rise once the page has loaded; scrolling away lifts the
   name a little faster than the page and thins the ink. */
export default function Hero() {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    const go = () => el.classList.add('is-in')
    if (window.__arLoaded) go()
    else window.addEventListener('ar:loaded', go, { once: true })
    const safety = setTimeout(go, 3200)
    return () => { clearTimeout(safety); window.removeEventListener('ar:loaded', go) }
  }, [])

  useEffect(() => addMotion(() => {
    const el = host.current
    const ctx = gsap.context(() => {
      gsap.to('.hero__name', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.ink', { opacity: 0.35, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    }, el)
    return () => ctx.revert()
  }), [])

  return (
    <section className="hero" id="top" ref={host} aria-labelledby="hero-h">
      <Ink hostRef={host} />
      <h1 id="hero-h" className="hero__name">
        <span className="sr-only">Adarsh Reddy, BBA graduate in Digital Technologies from Mahindra University</span>
        <span className="line" aria-hidden="true"><span className="line__in">Adarsh</span></span>
        <span className="line line--2" aria-hidden="true"><span className="line__in">Reddy</span></span>
      </h1>
      <div className="hero__foot">
        <p className="label hero__who">BBA in Digital Technologies, Mahindra University<br />Hyderabad, India</p>
        <p className="hero__hint">
          <span className="if-fine">Stir the ink with your cursor. Click for another drop.</span>
          <span className="if-coarse">Tap the page for another drop of ink.</span>
        </p>
        <a className="label hero__down" href="#grades"><span>See my grades</span><Down /></a>
      </div>
    </section>
  )
}
