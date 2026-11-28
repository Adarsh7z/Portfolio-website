import { lazy, Suspense, useEffect, useState } from 'react'
import { EMAIL, RESUME } from '../lib/facts.js'

const HeroField = lazy(() => import('./HeroField.jsx'))

/* hero--statement: the name set large, the line of what Adarsh does, the buttons, and four facts docked at the
   foot, over a ground of rolling dots (HeroField, Three.js). The ground mounts after hydration only. */
export default function Hero() {
  const [client, setClient] = useState(false)
  useEffect(() => setClient(true), [])
  return (
    <section className="hero hero--statement hero--name" data-enter aria-labelledby="hero-h">
      <div className="hero__ground" aria-hidden="true">
        {client && <Suspense fallback={null}><HeroField /></Suspense>}
      </div>
      <div className="wrap"><div className="hero-text hero__in">
        <div>
          <h1 id="hero-h">
            <span className="hero__name">Adarsh Reddy</span>
            <span className="hero__role">Growth marketer, content strategist &amp; web developer</span>
          </h1>
          <p className="hero__lead">Combining business analytics, organic search and intuitive web design to push what marketing can do.</p>
          <div className="btn-row">
            <a className="btn btn--primary" href={`mailto:${EMAIL}`}>Email Adarsh</a>
            <a className="btn btn--secondary" href="#clinic-desk">See my work</a>
          </div>
        </div>
        <dl className="hero__facts">
          <div><dt>Degree</dt><dd>BBA, Digital Technologies</dd></div>
          <div><dt>University</dt><dd>Mahindra University, 2026</dd></div>
          <div><dt>International student immersions</dt><dd>Cornell and NUS</dd></div>
          <div><dt>Based in</dt><dd>Hyderabad, India</dd></div>
        </dl>
      </div></div>
    </section>
  )
}
