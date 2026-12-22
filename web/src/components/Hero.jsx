import { useCallback, useEffect, useRef } from 'react'
import Ink from './Ink.jsx'
import { addMotion, gsap, motionOn } from '../lib/motion.js'

const Down = () => (
  <svg className="arrow arrow--down" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v8.5M2.5 6.8 6 10.2l3.5-3.4" /></svg>
)

/* The first screen: his name, written in ink. The letters soak into the paper, one brush stroke crosses them and bends
   them as it goes, and from then on the pointer holds the brush. Scrolling away washes the name out of the paper; scrolling
   back brings it together again. Without WebGL the two lines rise from a mask instead. */
export default function Hero() {
  const host = useRef(null)
  const ink = useRef(null)

  const onReady = useCallback((live, drawsType) => {
    const el = host.current
    ink.current = live
    if (live && drawsType && motionOn()) {
      const wide = window.innerWidth > 760
      live.soak(1.5)
      // the opening stroke: in from the left edge, through the first name, out under the surname
      live.stroke(wide ? [[-0.04, 0.3], [0.3, 0.98], [0.5, 0.2], [0.97, 0.36]] : [[-0.06, 0.42], [0.42, 0.82], [0.42, 0.3], [1.02, 0.5]],
        { delay: 0.9, amount: 0.3, radius: wide ? 0.03 : 0.016, force: wide ? 1.2 : 0.9 })
    }
    el.classList.add('is-in')
  }, [])
  // whatever happens to the ink, the name is on the page within two seconds
  useEffect(() => {
    const t = setTimeout(() => host.current?.classList.add('is-in'), 2000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => addMotion(() => {
    const el = host.current
    const run = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to(run, { v: 1, ease: 'none', onUpdate: () => ink.current?.setRun(run.v), scrollTrigger: { trigger: el, start: 'top top', end: 'bottom 12%', scrub: 0.25 } })
      gsap.to('.hero__foot > *', { opacity: 0, ease: 'none', scrollTrigger: { trigger: el, start: '6% top', end: '34% top', scrub: true } })
    }, el)
    return () => { ctx.revert(); ink.current?.setRun(0) }
  }), [])

  return (
    <section className="hero" id="top" ref={host} aria-labelledby="hero-h">
      <Ink hostRef={host} type=".hero__name .line__in" calm=".hero__who, .hero__hint, .hero__down" onReady={onReady} />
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
