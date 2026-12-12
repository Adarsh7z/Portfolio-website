import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { EMAIL, RESUME, CAPSTONE, LINKEDIN } from '../lib/facts.js'
import { addMotion, gsap, ScrollTrigger, themeNow } from '../lib/motion.js'
import Ink from './Ink.jsx'
import { Arrow } from './About.jsx'

const Globe = lazy(() => import('./Globe.jsx'))

/* Section headings rise out of a mask the first time they reach the screen (motion on only; they are in place by
   default). Used by every section below. */
export function useHeadRise(ref) {
  useEffect(() => addMotion(() => {
    const el = ref.current
    const ctx = gsap.context(() => {
      el.querySelectorAll('.rise').forEach((h) => {
        gsap.from(h.querySelectorAll('.rise__in'), {
          yPercent: 108, duration: 1.1, ease: 'expo.out', stagger: 0.07,
          scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        })
      })
    }, el)
    return () => ctx.revert()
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
  { label: 'Class XII, CBSE', num: 80.4, dec: 1, of: '%', line: 'Commerce and Informatics Practices. Sadhu Vaswani International School, 2023.' },
]

export function Grades() {
  const ref = useRef(null)
  useHeadRise(ref)
  useEffect(() => addMotion(() => {
    const el = ref.current
    const ctx = gsap.context(() => {
      el.querySelectorAll('[data-count]').forEach((n) => {
        const to = parseFloat(n.dataset.count), dec = +n.dataset.dec
        const o = { v: 0 }
        gsap.to(o, {
          v: to, duration: 1.8, ease: 'expo.out',
          onUpdate: () => { n.textContent = o.v.toFixed(dec) },
          onComplete: () => { n.textContent = to.toFixed(dec) },
          scrollTrigger: { trigger: n, start: 'top 85%', once: true },
        })
      })
      gsap.from('.fig', { '--rule': 0, duration: 1.4, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.figures', start: 'top 85%', once: true } })
    }, el)
    return () => { ctx.revert(); el.querySelectorAll('[data-count]').forEach((n) => { n.textContent = parseFloat(n.dataset.count).toFixed(+n.dataset.dec) }) }
  }), [])

  return (
    <section className="sec grades" id="grades" ref={ref} aria-labelledby="grades-h">
      <div className="wrap">
        <div className="sec__head">
          <Rise id="grades-h" className="display" lines={['Grades and', 'achievements']} />
          <p className="lead">My marks from university and school, and what I earned on two programmes abroad during my degree.</p>
        </div>
        <dl className="figures">
          {MARKS.map((m) => (
            <div className="fig" key={m.label}>
              <dt className="label">{m.label}</dt>
              <dd className="fig__n"><span data-count={m.num} data-dec={m.dec}>{m.num.toFixed(m.dec)}</span><small>{m.of}</small></dd>
              <dd className="fig__line">{m.line}</dd>
            </div>
          ))}
        </dl>
        <div className="grades__foot">
          <ul className="wins">
            <li><span className="wins__name">Top 20% of the NUS cohort</span><span className="wins__what">Letter of commendation, AI-Powered Business Analytics</span><span className="wins__when label">June 2025</span></li>
            <li><span className="wins__name">Cornell University summer immersion</span><span className="wins__what">Business core and global leadership, under Prof. Neil Tarallo</span><span className="wins__when label">2024</span></li>
          </ul>
          <a className="pill grades__cap" href={CAPSTONE} download>Download my capstone (PDF, 22 MB)<Arrow /></a>
        </div>
      </div>
    </section>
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
    let io = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '800px 0px' })
      io.observe(el)
    } else setNear(true)
    return () => { window.removeEventListener('ar:theme', on); io?.disconnect() }
  }, [])

  useEffect(() => addMotion(() => {
    const el = ref.current
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px)', () => {
      const track = el.querySelector('.prog__track')
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth)
      el.classList.add('is-sideways')
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      el.querySelectorAll('.prog__ph img').forEach((img) => {
        gsap.fromTo(img, { scale: 1.12, xPercent: -4 }, { scale: 1, xPercent: 4, ease: 'none', scrollTrigger: { trigger: img.closest('.prog__ph'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
      })
      return () => el.classList.remove('is-sideways')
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
  useHeadRise(ref)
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
                <button type="button" className="cert" aria-pressed={on === i} aria-controls="cert-frame" onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
                  <span className="cert__name">{name}</span>
                  <span className="cert__org">{org}</span>
                  <span className="cert__when label">{when}</span>
                </button>
                <img className="cert__thumb" src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
        </div>
        <div className="cert-frame" id="cert-frame" aria-live="polite">
          {CERTS.map(([key, , , , src, w, h, alt], i) => (
            <img key={key} className={`cert-frame__img${on === i ? ' is-on' : ''}`} src={src} width={w} height={h} alt={on === i ? alt : ''} aria-hidden={on === i ? undefined : true} loading="lazy" decoding="async" />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ the close: ink again, and every way to reach him */
export function Contact() {
  const ref = useRef(null)
  const [copied, setCopied] = useState(false)
  useHeadRise(ref)
  async function copy() {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2200) }
    catch (e) { window.location.href = `mailto:${EMAIL}` }
  }
  return (
    <footer className="contact" id="contact" ref={ref} aria-labelledby="contact-h">
      <Ink hostRef={ref} seedDelay={400} />
      <div className="wrap contact__in">
        <div className="contact__top">
          <a className="head__name contact__mark" href="#top" aria-label="Adarsh Reddy, back to the top"><span>Adarsh</span><span>Reddy</span></a>
          <a className="label contact__up" href="#top">Back to top<Arrow up /></a>
        </div>
        <Rise id="contact-h" className="contact__h" lines={['Get in', 'touch.']} />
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
          <li>
            <span className="label">Capstone</span>
            <a className="reach__v" href={CAPSTONE} download>PDF, 22 MB</a>
            <a className="pill pill--sm" href={CAPSTONE} download tabIndex={-1} aria-hidden="true">Download</a>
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
