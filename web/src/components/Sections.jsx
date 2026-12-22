import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { EMAIL, RESUME, LINKEDIN, CAFE_ADDA_APP, CAPSTONE_SLIDES, CAPSTONE_PPTX, CAPSTONE_REPORT } from '../lib/facts.js'
import { addMotion, gsap, inkRGB, motionOn, ScrollTrigger, themeNow } from '../lib/motion.js'
import { bleedOver, createBleed, readyPicture, warmBleed } from '../lib/bleed.js'
import { canSoak, soak } from '../lib/soak.js'
import { pourRows } from '../lib/pour.js'
import Ink from './Ink.jsx'
import { Arrow } from './About.jsx'

const Globe = lazy(() => import('./Globe.jsx'))

/* Section headings and the big figures soak into the paper the first time they reach the screen (`.rise`, and anything
   marked data-soak). Phones and Safari get a quick rise from a mask instead. With motion off they are simply there. */
export function useHeadRise(ref) {
  useEffect(() => addMotion(() => {
    const el = ref.current
    const ends = []
    const wet = canSoak()
    const ctx = gsap.context(() => {
      el.querySelectorAll('.rise, [data-soak]').forEach((h) => {
        if (wet) {
          h.classList.add('is-dry')
          ScrollTrigger.create({ trigger: h, start: 'top 86%', once: true, onEnter: () => { h.classList.remove('is-dry'); ends.push(soak(h)) } })
        } else if (h.matches('.rise')) {
          gsap.from(h.querySelectorAll('.rise__in'), { yPercent: 108, duration: 1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: h, start: 'top 88%', once: true } })
        }
      })
    }, el)
    return () => { ends.forEach((f) => f()); el.querySelectorAll('.is-dry').forEach((h) => h.classList.remove('is-dry')); ctx.revert() }
  }), [ref])
}
export const Rise = ({ lines, as: Tag = 'h2', id, className = '' }) => (
  <Tag id={id} className={`rise ${className}`}>
    {lines.map((l, i) => <span key={i} className="rise__line"><span className="rise__in">{l}</span></span>)}
  </Tag>
)

/* ------------------------------------------------------------------ grades and achievements */
const MARKS = [
  { label: 'Degree CGPA', num: 7.97, dec: 2, of: '/10', line: 'BBA in Digital Technologies, Marketing & Entrepreneurship. Mahindra University, 2023 to 2026.' },
]

export function Grades() {
  const ref = useRef(null)
  useHeadRise(ref)
  useEffect(() => addMotion(() => {
    const el = ref.current
    const ctx = gsap.context(() => {
      gsap.from('.fig', { '--rule': 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.figures', start: 'top 85%', once: true } })
    }, el)
    return () => ctx.revert()
  }), [])

  return (
    <section className="sec grades" id="grades" ref={ref} aria-labelledby="grades-h">
      <div className="wrap">
        <div className="sec__head">
          <Rise id="grades-h" className="display" lines={['Grades and', 'achievements']} />
          <p className="lead">My degree marks, and the capstone project I finished in my final year.</p>
        </div>
        <dl className="figures">
          {MARKS.map((m) => (
            <div className="fig" key={m.label}>
              <dt className="label">{m.label}</dt>
              <dd className="fig__n"><span data-soak="">{m.num.toFixed(m.dec)}</span><small>{m.of}</small></dd>
              <dd className="fig__line">{m.line}</dd>
            </div>
          ))}
        </dl>
        <Capstone />
      </div>
    </section>
  )
}

/* The final-year capstone, a row under the CGPA that opens to show the project: what the team found at Cafe Adda and
   what we built, beside the cover slide (it opens the slides) with the app on a phone. Closed, the panel is inert, so
   nothing inside it takes focus. Nothing here loads a document until it is asked for: the
   slides (1.6 MB) and the report (3.9 MB, its photos re-saved as JPEG) open as PDFs in the browser; the PowerPoint
   downloads. */
const CAP_LINKS = [
  { label: 'Web app', text: 'Cafe Adda Buzzer System', href: CAFE_ADDA_APP, act: 'Open', open: true },
  { label: 'Slides', text: '18 slides, PDF, 1.6 MB', href: CAPSTONE_SLIDES, act: 'View', open: true },
  { label: 'PowerPoint', text: 'PPTX, 15.6 MB', href: CAPSTONE_PPTX, act: 'Download' },
  { label: 'Report', text: 'Final report, PDF, 3.9 MB', href: CAPSTONE_REPORT, act: 'View', open: true },
]
function Capstone() {
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)
  // the page grows or shrinks as the panel slides: once it settles, the pinned sections below measure again
  useEffect(() => {
    const el = panelRef.current
    const done = (e) => { if (e.target === el) ScrollTrigger.refresh() }
    el.addEventListener('transitionend', done)
    return () => el.removeEventListener('transitionend', done)
  }, [])
  return (
    <div className={`cap${open ? ' is-open' : ''}`}>
      <h3 className="cap__h">
        <button type="button" id="cap-btn" className="cap__toggle" aria-expanded={open} aria-controls="cap-panel" onClick={() => setOpen((v) => !v)}>
          <span className="cap__name">Final year capstone project</span>
          <span className="cap__what">Cafe Adda: a systems fix for a campus cafe, with Rushil and our team</span>
          <span className="label cap__state">{open ? 'Hide' : 'View'}<i className="cap__plus" aria-hidden="true" /></span>
        </button>
      </h3>
      <div id="cap-panel" className="cap__panel" ref={panelRef} role="region" aria-labelledby="cap-btn" inert={!open}>
        <div className="cap__inner">
          <div className="cap__body">
            <div className="cap__text">
              <p>Students rated the food 4.29 out of 5 and the wait 2.66, and more than half of the 93 we surveyed said the queue had made them late for class. So we left the food alone and fixed the service.</p>
              <p>We set up a single-file queue with cones and chains, put up signs for the queue and litter rules, and built the Cafe Adda Buzzer System: a web app that buzzes a student&rsquo;s phone when their token is ready, so nobody has to wait at the counter. We priced it for the cafe at &#8377;6,000, plus &#8377;1,500 a year.</p>
              <ul className="reach cap__links">
                {CAP_LINKS.map((l) => {
                  const go = l.open ? { target: '_blank', rel: 'noopener noreferrer' } : { download: true }
                  return (
                    <li key={l.label}>
                      <span className="label">{l.label}</span>
                      <a className="reach__v" href={l.href} {...go}>{l.text}</a>
                      <a className="pill pill--sm" href={l.href} {...go} tabIndex={-1} aria-hidden="true">{l.act}{l.open && <Arrow up />}</a>
                    </li>
                  )
                })}
              </ul>
            </div>
            <figure className="cap__stage">
              <a className="cap__cover" href={CAPSTONE_SLIDES} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
                <img src="media/capstone/cafe-adda-cover.webp" srcSet="media/capstone/cafe-adda-cover-800.webp 800w, media/capstone/cafe-adda-cover.webp 1600w"
                  sizes="(max-width: 899px) 92vw, 52vw" width="1600" height="900" alt="" loading="lazy" decoding="async" />
                <span className="label cap__hint">View the slides<Arrow up /></span>
              </a>
              <img className="cap__phone" src="media/capstone/cafe-adda-buzzer.webp" width="480" height="800" loading="lazy" decoding="async"
                alt="The Cafe Adda Buzzer System on a phone: enter your token number, then Track Order" />
            </figure>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ the two programmes abroad, walked sideways */
const TRIPS = [
  { src: 'media/cornell-lecture-hall.webp', w: 1280, h: 960, alt: 'A Cornell lecture hall set for class, with a name card and a Cornell water bottle at every seat',
    title: 'Cornell University', when: 'June to July 2024 · Ithaca, New York', text: 'The business core and global leadership course, taught by Prof. Neil Tarallo.' },
  { src: 'media/nus-school-of-computing.webp', w: 1600, h: 1200, alt: 'Five students in suits beside the NUS School of Computing sign in Singapore',
    title: 'NUS School of Computing', when: '9 to 19 June 2025 · Singapore', text: 'Eleven days of AI-Powered Business Analytics at the intermediate level.' },
  { src: 'media/nus-cohort.webp', w: 1600, h: 1200, alt: "A project team and two faculty members in front of a slide titled Unlocking Airbnb's Revenue Potential",
    title: 'Top 20% of the cohort', when: 'NUS final project · June 2025', text: 'A data-driven pricing plan for Airbnb, and a letter of commendation for a top 20% finish.' },
]

export function Programmes() {
  const ref = useRef(null)
  const globeRef = useRef(null)
  const [near, setNear] = useState(false)
  const [theme, setThemeKey] = useState('light')
  useHeadRise(ref)

  useEffect(() => {
    setThemeKey(themeNow())
    const on = (e) => setThemeKey(e.detail)
    window.addEventListener('ar:theme', on)
    const el = ref.current
    let io = null, ahead = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '800px 0px' })
      io.observe(el)
      // the photographs stand side by side, so the browser would fetch each one only as it slides in, too late for its
      // ink: all three are fetched two screens before the section
      ahead = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.querySelectorAll('.prog__pic img').forEach((i) => { i.loading = 'eager' }); ahead.disconnect() } }, { rootMargin: '1800px 0px' })
      ahead.observe(el)
    } else setNear(true)
    return () => { window.removeEventListener('ar:theme', on); io?.disconnect(); ahead?.disconnect() }
  }, [])

  useEffect(() => addMotion(() => {
    const el = ref.current
    const mm = gsap.matchMedia()
    const figs = [...el.querySelectorAll('.prog__pic')]
    // each photograph bleeds open as it comes in: from its lower left when walked sideways, from below on a phone
    const open = (origin) => figs.map((fig, i) => bleedOver(fig.querySelector('img'), { ink: inkRGB(), origin: [origin[0], origin[1] + i * 0.14], lag: 0.2, dpr: 1.5, pad: 72 }))
    const onTheme = (bs) => { const f = () => bs.forEach((b) => b.ink(inkRGB())); window.addEventListener('ar:theme', f); return () => window.removeEventListener('ar:theme', f) }
    mm.add('(min-width: 900px)', () => {
      const track = el.querySelector('.prog__track')
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth)
      el.classList.add('is-sideways')
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: () => '+=' + dist(), pin: true, pinType: 'transform', scrub: 0.8, invalidateOnRefresh: true },
      })
      const bs = open([0.02, 0.3]), off = onTheme(bs)
      figs.forEach((fig, i) => {
        const o = { v: 0 }
        gsap.to(o, { v: 1, ease: 'none', onUpdate: () => bs[i].set(o.v), scrollTrigger: { trigger: fig, containerAnimation: tween, start: 'left 96%', end: 'left 34%', scrub: true } })
        const img = fig.querySelector('img'), d = { v: -4 }
        gsap.to(d, { v: 4, ease: 'none', onUpdate: () => { img.style.transform = `translateX(${d.v}%) scale(1.1)`; bs[i].view(1.1, d.v / 100) }, scrollTrigger: { trigger: fig, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
      })
      return () => { off(); bs.forEach((b) => b.destroy()); figs.forEach((f) => { f.querySelector('img').style.transform = '' }); el.classList.remove('is-sideways') }
    })
    mm.add('(max-width: 899px)', () => {
      const bs = open([0.3, 0.05]), off = onTheme(bs)
      figs.forEach((fig, i) => {
        const o = { v: 0 }
        gsap.to(o, { v: 1, ease: 'none', onUpdate: () => bs[i].set(o.v), scrollTrigger: { trigger: fig, start: 'top 88%', end: 'top 34%', scrub: 0.3 } })
      })
      return () => { off(); bs.forEach((b) => b.destroy()) }
    })
    return () => mm.revert()
  }), [])

  return (
    <section className="sec programmes" id="programmes" ref={ref} aria-labelledby="programmes-h">
      <div className="prog__track">
        <div className="prog__panel prog__intro">
          <div className="prog__intro-text">
            <Rise id="programmes-h" className="display" lines={['Two', 'programmes', 'abroad']} />
            <p className="lead">Cornell University in 2024 and the National University of Singapore in 2025, both taken alongside my degree.</p>
          </div>
          <div className="globe" ref={globeRef} role="img" aria-label="A globe with two arcs from Hyderabad: one to Ithaca, New York, for Cornell in 2024, and one to Singapore for NUS in 2025">
            {near ? <Suspense fallback={null}><Globe key={theme} /></Suspense> : null}
          </div>
        </div>
        {TRIPS.map((t) => (
          <article className="prog__panel prog__ph" key={t.title}>
            <figure className="prog__pic"><img src={t.src} width={t.w} height={t.h} alt={t.alt} loading="lazy" decoding="async" /></figure>
            <div className="prog__txt">
              <h3 className="prog__title">{t.title}</h3>
              <p className="label">{t.when}</p>
              <p className="prog__p">{t.text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ tools and applications, and the band of disciplines */
const TOOLS = [
  ['claude-code.svg', 'Claude Code', 'AI coding agent'], ['antigravity.svg', 'Google Antigravity', 'AI code editor'],
  ['nextjs.svg', 'Next.js', 'React framework', 'ic-ink'], ['react.svg', 'React', 'Interface library'],
  ['typescript.svg', 'TypeScript', 'Typed JavaScript'], ['tailwindcss.svg', 'Tailwind CSS', 'Styling'],
  ['supabase.svg', 'Supabase', 'Database and sign-in'], ['cloudflare.svg', 'Cloudflare', 'Hosting', 'ic-wide'],
  ['github.svg', 'GitHub', 'Code and versions', 'ic-ink'],
]
const APPS = [
  ['canva.svg', 'Canva', 'Design'], ['capcut.svg', 'CapCut', 'Video editing', 'ic-ink'], ['filmora.svg', 'Filmora', 'Video editing'],
  ['wix.svg', 'Wix', 'Website builder', 'ic-wide ic-ink'], ['xlsx.svg', 'Excel', 'Analysis and reports'],
]
const BAND = ['Growth marketing', 'Organic search', 'Content strategy', 'Business analytics', 'Web development', 'Brand development']

const Kit = ({ items }) => (
  <ul className="kit">
    {items.map(([f, name, use, cls]) => (
      <li key={name}>
        <img className={`kit__ic ${cls || ''}`} src={`assets/icons/${f}`} alt="" width="28" height="28" loading="lazy" />
        <span className="kit__name">{name}</span>
        <span className="kit__use">{use}</span>
      </li>
    ))}
  </ul>
)

export function Toolkit() {
  const ref = useRef(null)
  useHeadRise(ref)
  // the band drifts on its own and is carried along by the scroll, in the direction you scroll
  useEffect(() => addMotion(() => {
    const el = ref.current.querySelector('.band'), run = el.querySelector('.band__run')
    let x = 0, v = 0, way = -1, slow = 1, slowTo = 1, w = 0
    const measure = () => { w = run.scrollWidth / 2 }
    const tick = (_, ms) => {
      const dt = Math.min(ms, 50) / 1000
      v *= Math.exp(-3.2 * dt)
      slow += (slowTo - slow) * (1 - Math.exp(-6 * dt))
      x += (way * 46 * slow + v) * dt
      if (w) x = ((x % w) - w) % w
      run.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${Math.max(-7, Math.min(7, v * -0.006)).toFixed(2)}deg)`
    }
    const st = ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top', onRefresh: measure,
      onToggle: (s) => { if (s.isActive) { measure(); gsap.ticker.add(tick) } else gsap.ticker.remove(tick) },
      onUpdate: (s) => { const k = s.getVelocity(); if (Math.abs(k) > 60) way = k > 0 ? -1 : 1; v += (Math.max(-1500, Math.min(1500, -k * 0.55)) - v) * 0.25 },
    })
    const still = () => { slowTo = 0.12 }, go = () => { slowTo = 1 }
    el.addEventListener('pointerenter', still); el.addEventListener('pointerleave', go)
    run.classList.add('is-driven')
    return () => { gsap.ticker.remove(tick); st.kill(); el.removeEventListener('pointerenter', still); el.removeEventListener('pointerleave', go); run.classList.remove('is-driven'); run.style.transform = '' }
  }), [])
  return (
    <section className="sec toolkit" id="toolkit" ref={ref} aria-labelledby="toolkit-h">
      <div className="wrap">
        <div className="sec__head">
          <Rise id="toolkit-h" className="display" lines={['Tools and', 'applications']} />
          <p className="lead">Tools for building and shipping websites. Applications for the designs, videos and numbers around them.</p>
        </div>
        <div className="kits">
          <div className="kits__tools"><h3 className="label">Tools I build with</h3><Kit items={TOOLS} /></div>
          <div className="kits__apps"><h3 className="label">Applications I create with</h3><Kit items={APPS} /></div>
        </div>
      </div>
      <div className="band" aria-label="What I work on">
        <div className="band__run">
          {[0, 1].map((k) => (
            <ul key={k} className="band__set" aria-hidden={k === 1 ? true : undefined}>
              {BAND.map((b) => <li key={b}>{b}</li>)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ where I've worked and led */
const JOBS = [
  { when: '30 Jun to 25 Jul 2025', role: 'Brand Development & Marketing Intern', org: 'Standard Group of Companies Pvt. Ltd.', what: 'Worked across design and digital marketing on live brand projects, and helped tighten how the brand team ran its work.' },
  { when: 'Sep 2025 to May 2026', role: 'Logistics Lead & Podcast Host', org: 'Vocalyx Podcast Club, Mahindra University', what: "Ran logistics for the university's podcast club and hosted episodes with outside guests and industry professionals." },
  { when: '2023', role: 'Volunteer Team Lead', org: 'Powerlifting Meet 2023', what: 'Led the volunteers who set up the competition equipment, kept the schedule and worked with the judges on the rules.' },
]

export function Experience() {
  const ref = useRef(null)
  useHeadRise(ref)
  useEffect(() => addMotion(() => pourRows(ref.current.querySelectorAll('.job'))), [])
  return (
    <section className="sec experience" id="experience" ref={ref} aria-labelledby="experience-h">
      <div className="wrap">
        <div className="sec__head">
          <Rise id="experience-h" className="display" lines={["Where I've", 'worked and led']} />
          <div className="sec__side">
            <p className="lead">A marketing internship, a podcast club and a sports event, before and during my degree.</p>
            <div className="pills">
              <a className="pill" href={RESUME} download>Download my résumé<Arrow /></a>
              <a className="pill" href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn<Arrow up /></a>
            </div>
          </div>
        </div>
        <ol className="jobs">
          {JOBS.map((j) => (
            <li className="job" key={j.role}>
              <span className="job__when label">{j.when}</span>
              <div className="job__head"><h3 className="job__role">{j.role}</h3><p className="job__org">{j.org}</p></div>
              <p className="job__what">{j.what}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ six certificates: the list, and the paper it points at */
const CERTS = [
  ['nus-commendation', 'Commendation, top 20% of the cohort', 'National University of Singapore', 'June 2025', 'media/certs/nus-commendation.webp', 1241, 1755, 'The NUS letter of commendation for a top 20% finish'],
  ['nus-completion', 'AI-Powered Business Analytics', 'NUS School of Computing', 'June 2025', 'media/certs/nus-completion.webp', 1241, 1754, 'The NUS certificate of completion for AI-Powered Business Analytics'],
  ['cornell', 'Business core and global leadership', 'Cornell University', 'Summer 2024', 'media/cornell-certificate.webp', 1200, 1600, 'The Cornell University programme certificate'],
  ['redbull', 'Off-Premise Sales Job Simulation', 'Red Bull, on Forage', 'February 2025', 'media/certs/redbull-forage.webp', 1755, 1240, 'The Forage certificate for the Red Bull off-premise sales job simulation'],
  ['hubspot', 'Inbound Sales', 'HubSpot Academy', 'Valid to June 2028', 'media/certs/hubspot-inbound.webp', 1140, 880, 'The HubSpot Academy Inbound Sales certificate'],
  ['unitar', 'Climate Change: From Learning to Action', 'UNITAR, UN CC:Learn', 'Online course', 'media/certs/unitar-climate.webp', 1754, 1241, 'The UN CC:Learn certificate for Climate Change: From Learning to Action'],
]

export function Certificates() {
  const ref = useRef(null)
  const [on, setOn] = useState(0)
  const frame = useRef(null)
  const fx = useRef(null)
  const shown = useRef(0)
  const from = useRef(0.5)
  useHeadRise(ref)
  // on a wide screen one certificate bleeds into the next, the ink coming in level with the row you point at
  useEffect(() => addMotion(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px)', () => {
      const el = frame.current, canvas = el.querySelector('canvas')
      let dead = false
      const first = el.querySelectorAll('img')[shown.current]
      const start = async () => {
        const all = [...el.querySelectorAll('img')].map(readyPicture)
        try { await Promise.all([warmBleed(), all[shown.current]]) } catch { /* createBleed reports it */ }
        if (dead) return
        try { fx.current = createBleed(canvas, { ink: inkRGB(), fit: [0, 0.86], lag: 0.36, grain: 2 }); fx.current.set(el.querySelectorAll('img')[shown.current]); el.classList.add('is-inked') }
        catch (e) { console.info('bleed:', e.message) }
      }
      if (first.complete && first.naturalWidth) start(); else first.addEventListener('load', start, { once: true })
      const onTheme = () => fx.current?.setInk(inkRGB())
      const ro = new ResizeObserver(() => fx.current?.draw()); ro.observe(canvas)
      window.addEventListener('ar:theme', onTheme)
      return () => { dead = true; ro.disconnect(); window.removeEventListener('ar:theme', onTheme); el.classList.remove('is-inked'); fx.current?.destroy(); fx.current = null }
    })
    return () => mm.revert()
  }), [])
  useEffect(() => {
    if (shown.current === on) return
    shown.current = on
    const img = frame.current.querySelectorAll('img')[on]
    const go = () => { if (shown.current === on) fx.current?.turn(img, { origin: [0, from.current], dur: 0.95 }) }
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true })
  }, [on])
  function pick(e, i) {
    const r = frame.current.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect()
    if (r.height) from.current = Math.max(0, Math.min(1, 1 - (b.top + b.height / 2 - r.top) / r.height))
    setOn(i)
  }
  return (
    <section className="sec certs" id="certificates" ref={ref} aria-labelledby="certificates-h">
      <div className="wrap certs__grid">
        <div className="certs__list">
          <div className="sec__head sec__head--stack">
            <Rise id="certificates-h" className="display" lines={['Six', 'certificates']} />
            <p className="lead">Courses and job simulations I finished alongside my degree. Point at one to see it.</p>
          </div>
          <ul className="cert-rows">
            {CERTS.map(([key, name, org, when, src, w, h, alt], i) => (
              <li key={key}>
                <button type="button" className="cert" aria-pressed={on === i} aria-controls="cert-frame" onMouseEnter={(e) => pick(e, i)} onFocus={(e) => pick(e, i)} onClick={(e) => pick(e, i)}>
                  <span className="cert__name">{name}</span>
                  <span className="cert__org">{org}</span>
                  <span className="cert__when label">{when}</span>
                </button>
                <img className="cert__thumb" src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
        <div className="cert-frame" id="cert-frame" aria-live="polite" ref={frame}>
          {CERTS.map(([key, , , , src, w, h, alt], i) => (
            <img key={key} className={`cert-frame__img${on === i ? ' is-on' : ''}`} src={src} width={w} height={h} alt={on === i ? alt : ''} aria-hidden={on === i ? undefined : true} loading="lazy" decoding="async" />
          ))}
          <canvas className="cert-frame__ink" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ the close: ink again, and every way to reach him */
export function Contact() {
  const ref = useRef(null)
  const [copied, setCopied] = useState(false)
  const ink = useRef(null)
  const met = useRef(false)
  useHeadRise(ref)
  // the last screen: strokes come in from the edges to where the words will be, and "Get in touch." dries out of them
  const gather = useCallback(() => {
    const k = ink.current
    if (!k || met.current) return
    met.current = true
    const wide = window.innerWidth > 760, R = wide ? 0.034 : 0.017
    k.soak(1.9)
    k.stroke([[-0.05, 0.9], [0.1, 0.5], [0.24, 0.86], [0.46, 0.66]], { dur: 2.1, amount: 0.36, radius: R })
    k.stroke([[1.05, 0.95], [0.86, 0.5], [0.78, 0.34], [0.5, 0.5]], { dur: 2.4, delay: 0.15, amount: 0.36, radius: R * 1.15 })
    k.stroke([[0.05, -0.05], [0.12, 0.36], [0.3, 0.42], [0.55, 0.52]], { dur: 2.2, delay: 0.3, amount: 0.3, radius: R * 0.9 })
  }, [])
  const onReady = useCallback((live, drawsType) => {
    ink.current = live
    const el = ref.current
    if (live && drawsType && motionOn()) live.setSoak(0)
    else met.current = true
    el.classList.add('is-in')
    if (!met.current && el.getBoundingClientRect().top < window.innerHeight * 0.55) gather()
  }, [gather])
  useEffect(() => addMotion(() => {
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top 55%', once: true, onEnter: gather })
    return () => st.kill()
  }), [gather])
  async function copy() {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2200) }
    catch (e) { window.location.href = `mailto:${EMAIL}` }
  }
  return (
    <footer className="contact" id="contact" ref={ref} aria-labelledby="contact-h">
      <Ink hostRef={ref} type=".contact__h > span" calm=".reach, .contact__foot, .contact__top" near onReady={onReady} />
      <div className="wrap contact__in">
        <div className="contact__top">
          <a className="head__name contact__mark" href="#top" aria-label="Adarsh Reddy, back to the top"><span>Adarsh</span><span>Reddy</span></a>
          <a className="label contact__up" href="#top">Back to top<Arrow up /></a>
        </div>
        <h2 id="contact-h" className="contact__h"><span>Get in</span><span>touch.</span></h2>
        <ul className="reach">
          <li>
            <span className="label">Email</span>
            <a className="reach__v" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" className="pill pill--sm" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
            <span className="sr-only" aria-live="polite">{copied ? 'Email address copied' : ''}</span>
          </li>
          <li>
            <span className="label">LinkedIn</span>
            <a className="reach__v" href={LINKEDIN} target="_blank" rel="noopener noreferrer">in/adarsh-reddy</a>
            <a className="pill pill--sm" href={LINKEDIN} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">Open<Arrow up /></a>
          </li>
          <li>
            <span className="label">Résumé</span>
            <a className="reach__v" href={RESUME} download>PDF</a>
            <a className="pill pill--sm" href={RESUME} download tabIndex={-1} aria-hidden="true">Download</a>
          </li>
        </ul>
        <div className="contact__foot label">
          <span>Hyderabad, India</span>
          <span className="contact__note">Questions about my application? Write any time.</span>
          <span>&copy; 2026 Adarsh Reddy</span>
        </div>
      </div>
    </footer>
  )
}

export { ScrollTrigger }
