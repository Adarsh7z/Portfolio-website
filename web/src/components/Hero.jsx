import { useCallback, useEffect, useRef, useState } from 'react'
import Ink from './Ink.jsx'
import { addMotion, gsap, motionOn } from '../lib/motion.js'

const Down = () => (
  <svg className="arrow arrow--down" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v8.5M2.5 6.8 6 10.2l3.5-3.4" /></svg>
)

/* What he does, in the order a visitor should meet it. Two words each, short enough to stand at full size on a phone;
   every one is backed by the page below or the résumé. They go round, so the two marketers are kept apart. */
const ROLES = [['Digital', 'Marketer'], ['Web', 'Developer'], ['AI-Powered', 'Analytics'], ['Growth', 'Marketer'], ['Content', 'Strategist']]
const FIRST = 5400, HOLD = 5600 // ms until the first change, then between changes: about three seconds of still, clear words

const CUED = { cued: true } // no ink of its own between the changes of title

/* The first screen: what he does, written in ink. The first title soaks into the paper and one brush stroke crosses it.
   Then the titles take turns: water lifts one off the sheet while the next soaks in behind it, with a sweep of ink going
   by. His name stays small at the top left. Scrolling away washes the words out of the paper; scrolling back brings them
   together again. Without WebGL the titles fade into each other; with Motion off the first one stands still. */
export default function Hero() {
  const [role, setRole] = useState(0)
  const host = useRef(null)
  const ink = useRef(null)

  const onReady = useCallback((live, drawsType) => {
    const el = host.current
    ink.current = live
    if (live && drawsType && motionOn()) {
      const wide = window.innerWidth > 760
      live.soak(1.5)
      // the opening stroke: in from the left edge, through the first word, out under the second
      live.stroke(wide ? [[-0.04, 0.3], [0.3, 0.98], [0.5, 0.2], [0.97, 0.36]] : [[-0.06, 0.42], [0.42, 0.82], [0.42, 0.3], [1.02, 0.5]],
        { delay: 0.9, amount: 0.3, radius: wide ? 0.03 : 0.016, force: wide ? 1.2 : 0.9 })
    }
    el.classList.add('is-in')
  }, [])
  // whatever happens to the ink, the words are on the page within two seconds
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
    // the titles take turns only while the first screen is being looked at
    const titles = [...el.querySelectorAll('.role')]
    let timer = 0
    const next = () => {
      if (document.hidden || run.v > 0.02) { timer = setTimeout(next, 700); return }
      const i = (titles.findIndex((t) => t.classList.contains('is-on')) + 1) % titles.length
      ink.current?.retype([...titles[i].querySelectorAll('.line__in')])
      setRole(i)
      timer = setTimeout(next, HOLD)
    }
    timer = setTimeout(next, FIRST)
    return () => { clearTimeout(timer); ctx.revert(); ink.current?.setRun(0) }
  }), [])

  return (
    <section className="hero" id="top" ref={host} aria-labelledby="hero-h">
      <Ink hostRef={host} type=".role.is-on .line__in" calm=".hero__who, .hero__hint, .hero__down" onReady={onReady} options={CUED} />
      <h1 id="hero-h" className="hero__roles">
        <span className="sr-only">Adarsh Reddy: digital marketer, web developer, growth marketer and content strategist who uses AI-powered analytics. BBA graduate in Digital Technologies from Mahindra University.</span>
        {ROLES.map(([a, b], i) => (
          <span className={`role${i === role ? ' is-on' : ''}`} aria-hidden="true" key={a}>
            <span className="line"><span className="line__in">{a}</span></span>
            <span className="line line--2"><span className="line__in">{b}</span></span>
          </span>
        ))}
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
