import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { EMAIL, RESUME, CAPSTONE, LINKEDIN } from '../lib/facts.js'

const Globe = lazy(() => import('./Globe.jsx'))

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true"><path className="m-arrow__stem" d="M1 6h8" /><path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" /></svg>
)

/* ------------------------------------------------------------------ the two programmes abroad (photo-chapters) */
export function Programmes() {
  return (
    <section className="section" id="programmes" data-moment="photo-chapters" aria-labelledby="programmes-h">
      <div className="wrap mo-ph">
        <div className="mo-ph__head">
          <h2 id="programmes-h">Two summer programmes abroad</h2>
          <p>Cornell University in 2024 and the National University of Singapore in 2025, both taken alongside my degree.</p>
        </div>
        <ol className="mo-ph__list">
          <li className="mo-ph__ch">
            <figure className="mo-ph__pic"><img src="media/cornell-lecture-hall.webp" alt="A Cornell lecture hall set for class, with a name card and a Cornell water bottle at every seat" width="1280" height="960" loading="lazy" /></figure>
            <h3>Cornell University, June to July 2024</h3>
            <p>In Ithaca, New York: the business core and global leadership course, taught by Prof. Neil Tarallo.</p>
          </li>
          <li className="mo-ph__ch">
            <figure className="mo-ph__pic"><img src="media/nus-school-of-computing.webp" alt="Five students in suits beside the NUS School of Computing sign in Singapore" width="1600" height="1200" loading="lazy" /></figure>
            <h3>NUS School of Computing, June 2025</h3>
            <p>Eleven days in Singapore, 9 to 19 June: AI-Powered Business Analytics at the intermediate level.</p>
          </li>
          <li className="mo-ph__ch">
            <figure className="mo-ph__pic"><img src="media/nus-cohort.webp" alt="A project team and two faculty members in front of a slide titled Unlocking Airbnb's Revenue Potential" width="1600" height="1200" loading="lazy" /></figure>
            <h3>Top 20% of the NUS cohort</h3>
            <p>Our final project was a data-driven pricing plan for Airbnb, and I left with a letter of commendation for a top 20% finish.</p>
          </li>
        </ol>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ toolkit: tools and applications, apart */
const TOOLS = [
  ['claude-code.svg', 'Claude Code', 'AI coding agent'], ['antigravity.svg', 'Google Antigravity', 'AI code editor'],
  ['nextjs.svg', 'Next.js', 'React framework', 'ic-ink'], ['react.svg', 'React', 'Interface library'],
  ['typescript.svg', 'TypeScript', 'Typed JavaScript'], ['tailwindcss.svg', 'Tailwind CSS', 'Styling'],
  ['supabase.svg', 'Supabase', 'Database and sign-in'], ['cloudflare.svg', 'Cloudflare', 'Hosting', 'ic-wide'],
  ['github.svg', 'GitHub', 'Code and versions', 'ic-ink'],
]
const APPS = [
  ['canva.svg', 'Canva', 'Design'], ['capcut.svg', 'CapCut', 'Video editing'], ['filmora.svg', 'Filmora', 'Video editing'],
  ['wix.svg', 'Wix', 'Website builder', 'ic-wide ic-ink'], ['xlsx.svg', 'Excel', 'Analysis and reports'],
]
const Kit = ({ items }) => (
  <ul className="kit ic-dark">
    {items.map(([f, name, use, cls]) => (
      <li key={name}>
        <img className={`ic ic-svg ${cls || ''}`} src={`assets/icons/${f}`} alt="" width="28" height="28" loading="lazy" />
        <span className="kit__name">{name}<small>{use}</small></span>
      </li>
    ))}
  </ul>
)

export function Toolkit() {
  return (
    <section className="section ground-surface" id="toolkit" aria-labelledby="toolkit-h">
      <div className="wrap stack-8 fill">
        <div className="section-head">
          <h2 id="toolkit-h">The tools and applications I work with</h2>
          <p>Tools for building and shipping websites. Applications for the designs, videos and numbers around them.</p>
        </div>
        <div className="grid grid--top kit-grid">
          <div className="span-7 stack-4">
            <h3 className="t-label muted">Tools I build with</h3>
            <Kit items={TOOLS} />
          </div>
          <div className="span-4 start-9 stack-4">
            <h3 className="t-label muted">Applications I create with</h3>
            <Kit items={APPS} />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ experience: where I have worked and led */
export function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap grid grid--top fill">
        <div className="span-5">
          <div className="section-head">
            <h2 id="experience-h">Where I've worked and led</h2>
            <p>A marketing internship, a podcast club and a sports event, before and during my degree.</p>
          </div>
          <div className="exp__links">
            <a className="link" href={RESUME} download>Download my résumé<Arrow /></a>
            <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">See me on LinkedIn<Arrow /></a>
          </div>
        </div>
        <ul className="rows span-6 start-7">
          <li><span className="rows__name">Brand Development &amp; Marketing Intern<small>Standard Group of Companies Pvt. Ltd.</small></span><span className="rows__value">30 Jun to 25 Jul 2025</span>
            <p>Worked across design and digital marketing on live brand projects, and helped tighten how the brand team ran its work.</p></li>
          <li><span className="rows__name">Logistics Lead &amp; Podcast Host<small>Vocalyx Podcast Club, Mahindra University</small></span><span className="rows__value">Sep 2025 to May 2026</span>
            <p>Ran logistics for the university's podcast club and hosted episodes with outside guests and industry professionals.</p></li>
          <li><span className="rows__name">Volunteer Team Lead<small>Powerlifting Meet 2023</small></span><span className="rows__value">2023</span>
            <p>Led the volunteers who set up the competition equipment, kept the schedule and worked with the judges on the rules.</p></li>
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ grades and achievements (the record, beside the globe) */
const MARKS = [
  { label: 'Degree CGPA', num: '7.97', of: '/ 10', line: 'BBA in Digital Technologies, Marketing & Entrepreneurship · Mahindra University, 2023 to 2026' },
  { label: 'Class XII, CBSE', num: '80.4', of: '%', line: 'Commerce and Informatics Practices · Sadhu Vaswani International School, 2023' },
]

export function Grades() {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setNear(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '600px 0px' })
    io.observe(el)
    // also fetch it once the page is idle after load, so the globe is ready before anyone scrolls to it
    let t = 0
    const idle = () => { t = setTimeout(() => (window.requestIdleCallback || ((f) => f()))(() => setNear(true)), 1500) }
    if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true })
    return () => { io.disconnect(); clearTimeout(t); window.removeEventListener('load', idle) }
  }, [])
  return (
    <section className="section ground-surface" id="grades" aria-labelledby="grades-h" style={{ '--hm': 2 }}>
      <div className="wrap grid grid--top fill">
        <div className="span-6 grades__text">
          <div className="section-head">
            <h2 id="grades-h">Grades and achievements</h2>
            <p>My marks from university and school, and the two programmes abroad I earned a place on during my degree.</p>
          </div>
          <dl className="marks">
            {MARKS.map((m) => (
              <div className="marks__item" key={m.label}>
                <dt>{m.label}</dt>
                <dd><span className="marks__num">{m.num}</span><span className="marks__of">{m.of}</span></dd>
                <dd className="marks__line">{m.line}</dd>
              </div>
            ))}
          </dl>
          <ul className="rows grades__wins">
            <li><span className="rows__name">Top 20% of the NUS cohort<small>Letter of commendation, AI-Powered Business Analytics</small></span><span className="rows__value">June 2025</span></li>
            <li><span className="rows__name">Cornell University summer immersion<small>Business core and global leadership, under Prof. Neil Tarallo</small></span><span className="rows__value">2024</span></li>
          </ul>
          <a className="link grades__capstone" href={CAPSTONE} download>Download my capstone (PDF, 22 MB)<Arrow /></a>
        </div>
        <div className="span-5 start-8 globe" ref={ref} role="img" aria-label="A globe with two arcs from Hyderabad: one to Ithaca, New York, for Cornell in 2024, and one to Singapore for NUS in 2025">
          {near ? <Suspense fallback={null}><Globe /></Suspense> : null}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ certificates (peek-list) */
const CERTS = [
  ['nus-commendation', 'Commendation, top 20% of the cohort', 'National University of Singapore', 'June 2025', 'media/certs/nus-commendation.webp', 1241, 1755, 'The NUS letter of commendation for a top 20% finish'],
  ['nus-completion', 'AI-Powered Business Analytics', 'National University of Singapore, School of Computing', 'June 2025', 'media/certs/nus-completion.webp', 1241, 1754, 'The NUS certificate of completion for AI-Powered Business Analytics'],
  ['cornell', 'Business core and global leadership', 'Cornell University', 'Summer 2024', 'media/cornell-certificate.webp', 1200, 1600, 'The Cornell University programme certificate'],
  ['redbull', 'Off-Premise Sales Job Simulation', 'Red Bull, on Forage', 'February 2025', 'media/certs/redbull-forage.webp', 1755, 1240, 'The Forage certificate for the Red Bull off-premise sales job simulation'],
  ['hubspot', 'Inbound Sales', 'HubSpot Academy', 'Valid to June 2028', 'media/certs/hubspot-inbound.webp', 1140, 880, 'The HubSpot Academy Inbound Sales certificate'],
  ['unitar', 'Climate Change: From Learning to Action', 'UNITAR, UN CC:Learn', 'Online course', 'media/certs/unitar-climate.webp', 1754, 1241, 'The UN CC:Learn certificate for Climate Change: From Learning to Action'],
]

export function Certificates() {
  return (
    <section className="section ground-surface" id="certificates" aria-labelledby="certificates-h" style={{ '--hm': 2 }}>
      <div className="wrap">
        <div className="section-head"><h2 id="certificates-h">Six certificates</h2><p>Courses and job simulations I finished alongside my degree.</p></div>
        <div className="grid grid--top fill" data-peek>
          <ul className="rows span-6">
            {CERTS.map(([key, name, org, when]) => (
              <li key={key} data-peek-to={key} tabIndex={0}><span className="rows__name">{name}</span><span className="rows__value">{when}</span><p>{org}</p></li>
            ))}
          </ul>
          <div className="frame frame--photo frame--fill span-6 start-7">
            {CERTS.map(([key, , , , src, w, h, alt], i) => (
              <img key={key} className="frame__img" data-peek-for={key} src={src} width={w} height={h} alt={alt} loading="lazy" hidden={i > 0} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ the close and the footer (close-type, footer-dark) */
export function Closing() {
  return (
    <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h">Questions about my application? Email Adarsh</h2>
            <p>Write to {EMAIL}, or download my résumé and capstone first.</p>
          </div>
          <a className="btn btn--primary btn--xl btn--wide" href={`mailto:${EMAIL}`}>Email Adarsh<Arrow /></a>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="#top"><span className="mark" data-mark="dots" aria-hidden="true"></span>Adarsh Reddy</a>
              <p className="footer__lede">Marketing, SEO and content, and the websites they run on.</p>
            </div>
            <div className="span-2 footer__col"><h3>About</h3><ul><li><a href="#about">About me</a></li><li><a href="#grades">Grades</a></li><li><a href="#programmes">Programmes</a></li><li><a href="#toolkit">Toolkit</a></li><li><a href="#experience">Experience</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Proof</h3><ul><li><a href="#certificates">Certificates</a></li><li><a href={RESUME} download>Résumé</a></li><li><a href={CAPSTONE} download>Capstone</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Work</h3><ul><li><a href="#work">Portfolio showcase</a></li><li><a href="#clinic-desk">Clinic Desk</a></li></ul></div>
            <div className="span-2 footer__col"><h3>Elsewhere</h3><ul><li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a></li><li><a href={`mailto:${EMAIL}`}>Email</a></li></ul></div>
          </div>
          <div className="footer__legal">
            <span>&copy; 2026 Adarsh Reddy</span>
            <span>Built with React, Three.js, Tailwind and Vite</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
