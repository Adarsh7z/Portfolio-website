import { useEffect, useRef, useState } from 'react'
import { addMotion, gsap, ScrollTrigger, inkRGB } from '../lib/motion.js'
import { stepScroll } from '../lib/steps.js'
import { createBleed, readyPicture, warmBleed } from '../lib/bleed.js'
import { Arrow } from './About.jsx'

/* The portfolio showcase. On a wide screen with motion on, the section holds still while you scroll through the four
   sites: the text on the left changes, the screenshot on the right bleeds into the next one through ink, and the tab
   bar fills as you go (a tab jumps to its site).
   Clicking the screenshot opens the site it shows, on the wide layout and in the list. Everywhere else it is a plain list, one site after another.
   To add work: add an entry to WORK with a 16:10 screenshot. */
const WORK = [
  { key: 'dental', title: "Dr. Anam's Dental", role: 'Website · Design and build', desc: "The clinic's public website: every treatment, the specialists and the way to the clinic.",
    img: 'media/work/dental.webp', href: 'https://anamsdentalclinic.pages.dev/',
    alt: "Dr. Anam's Dental home page: a treatment room behind the headline Dental Care for Confident Smiles" },
  { key: 'clinic', title: 'Clinic Desk', role: 'Web app · Design and build', desc: "The reception desk and doctor's dashboard for my father's dental clinic, with a separate sign-in for each.",
    img: 'media/work/clinic.webp', href: 'https://anams-clinic.anamadarshreddy.workers.dev/', more: '#clinic-desk',
    alt: "Clinic Desk's sign-in page: the Dr. Anam's Dental logo above a Doctor card and a Reception desk card" },
  { key: 'erise', title: 'Male Order Erise', role: 'Pitch site · Design and build', desc: 'A website for a made-to-measure menswear store in Ahmedabad: tailored shirts, kurtas and blazers.',
    img: 'media/work/erise.webp', href: 'https://themaleerise.pages.dev/',
    alt: "Male Order Erise's home page: Tailored shirts, kurtas and blazers, above a ring of a kurta and two blazers" },
  { key: 'matcha', title: 'Komorebi', role: 'Concept site · Next.js', desc: 'A Next.js site for a dirty matcha: the pour, the three layers and where to buy it.',
    img: 'media/work/matcha.webp', href: 'https://matcha3d.anamadarshreddy.workers.dev/',
    alt: "Komorebi's home page: a layered dirty matcha in a clear cup on dark slate" },
]
const N = WORK.length

export default function Showcase() {
  const ref = useRef(null)
  const canvasRef = useRef(null)
  const imgsRef = useRef([])
  const fx = useRef(null)
  const st = useRef(null)
  const shown = useRef(0)
  const [index, setIndex] = useState(0)
  const [gl, setGl] = useState(false)

  useEffect(() => addMotion(() => {
    const el = ref.current
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px)', () => {
      el.classList.add('is-pinned')
      const bars = el.querySelectorAll('.wtab__bar i')
      const trig = ScrollTrigger.create({
        trigger: el, start: 'top top', end: () => '+=' + window.innerHeight * 0.8 * (N - 1), pin: '.work__stage', pinSpacing: true, anticipatePin: 1,
        onUpdate: (s) => {
          // the next site comes up as soon as the move towards it begins
          const f = s.progress * (N - 1)
          setIndex(s.direction > 0 ? Math.ceil(f - 0.12) : Math.floor(f + 0.12))
          bars.forEach((b, i) => { b.style.transform = `scaleX(${Math.max(0, Math.min(1, f - i + 1))})` })
        },
      })
      const steps = stepScroll({ count: N, range: () => [trig.start, trig.end] })
      st.current = steps
      // the canvas picture, once the screenshots are in
      let dead = false
      const ready = Promise.all(imgsRef.current.map((im) => (im.complete && im.naturalWidth ? null : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }) }))))
      ready.then(async () => {
        const all = imgsRef.current.map(readyPicture)
        try { await Promise.all([warmBleed(), all[shown.current]]) } catch { /* createBleed reports it */ }
        if (dead) return
        try {
          fx.current = createBleed(canvasRef.current, { ink: inkRGB(), lag: 0.4 })
          fx.current.set(imgsRef.current[shown.current])
          setGl(true)
        } catch (e) { console.info('bleed:', e.message) }
      })
      return () => {
        dead = true
        steps.destroy(); trig.kill(); st.current = null
        fx.current?.destroy(); fx.current = null; setGl(false)
        bars.forEach((b) => { b.style.transform = '' })
        el.classList.remove('is-pinned')
      }
    })
    return () => mm.revert()
  }), [])

  // forward, the ink comes in from the right; back, from the left; a quick scroll turns it again mid-spread
  useEffect(() => {
    const on = index > shown.current
    if (index === shown.current) return
    shown.current = index
    fx.current?.turn(imgsRef.current[index], { origin: [on ? 0.96 : 0.04, 0.35 + Math.random() * 0.3], dur: 1 })
  }, [index])
  useEffect(() => {
    const on = () => fx.current?.setInk(inkRGB())
    window.addEventListener('ar:theme', on)
    return () => window.removeEventListener('ar:theme', on)
  }, [])

  // a tab, or focus landing on a hidden project's link, scrolls the pinned section to that project
  function goTo(i) {
    const s = st.current
    if (!s) { document.getElementById(`work-${WORK[i].key}`)?.scrollIntoView(); return }
    s.to(i)
  }
  function onPointer(e) {
    if (!fx.current) return
    const r = e.currentTarget.getBoundingClientRect()
    fx.current.pointer((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, e.type !== 'pointerleave')
  }

  return (
    <section className="sec work" id="work" ref={ref} aria-labelledby="work-h">
      <div className="work__stage">
        <div className="wrap work__in">
          <div className="work__top">
            <h2 id="work-h" className="work__h">Portfolio showcase</h2>
            <span className="label work__count" aria-hidden="true">{String(index + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
          </div>
          <div className="work__body">
            <div className="work__texts">
              {WORK.map((w, i) => (
                <article key={w.key} id={`work-${w.key}`} className={`wtext${i === index ? ' is-on' : ''}`} onFocus={() => i !== index && goTo(i)}>
                  <h3 className="wtext__title"><span className="rise__line"><span className="rise__in">{w.title}</span></span></h3>
                  <p className="label wtext__role">{w.role}</p>
                  <p className="wtext__desc">{w.desc}</p>
                  <figure className="wtext__pic">
                    <a href={w.href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                      <img src={w.img} width="1600" height="1000" alt={w.alt} loading="lazy" decoding="async" />
                    </a>
                  </figure>
                  <div className="pills">
                    <a className="pill" href={w.href} target="_blank" rel="noopener noreferrer">Visit the site<Arrow up /></a>
                    {w.more && <a className="pill pill--ghost" href={w.more}>Read the case study<Arrow /></a>}
                  </div>
                </article>
              ))}
            </div>
            {/* the picture opens the site on show; the "Visit the site" link beside it is the keyboard's way there */}
            <a className="work__frame" href={WORK[index].href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true"
              onPointerMove={onPointer} onPointerLeave={onPointer}>
              {WORK.map((w, i) => (
                <img key={w.key} ref={(el) => { imgsRef.current[i] = el }} className={`work__img${i === index ? ' is-on' : ''}`}
                  src={w.img} width="1600" height="1000" alt="" aria-hidden="true" loading="lazy" decoding="async" />
              ))}
              <canvas ref={canvasRef} className={`work__canvas${gl ? ' is-live' : ''}`} aria-hidden="true" />
              <span className="label work__hint">Visit {WORK[index].title}<Arrow up /></span>
            </a>
          </div>
          <div className="wtabs" role="group" aria-label="Jump to a project">
            {WORK.map((w, i) => (
              <button key={w.key} type="button" className={`wtab${i === index ? ' is-on' : ''}`} aria-current={i === index ? 'true' : undefined} onClick={() => goTo(i)}>
                <span className="wtab__bar" aria-hidden="true"><i /></span>
                <span className="wtab__name">{w.title}</span>
              </button>
            ))}
            <span className="wtab wtab--soon"><span className="wtab__bar" aria-hidden="true"><i /></span><span className="wtab__name">Video and marketing: soon</span></span>
          </div>
        </div>
      </div>
    </section>
  )
}
