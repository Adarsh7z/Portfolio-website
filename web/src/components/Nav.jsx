import { EMAIL, RESUME } from '../lib/facts.js'

const Chev = () => (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
)

/* nav-mega: one fixed, opaque bar, its links in the page's order; "Work" opens a full-width panel on hover and goes to
   the showcase on click.
   system.js turns the bar into a sheet on a phone. */
export default function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Skip to content</a>
        <nav className="nav__links" aria-label="Main">
          <div className="nav__item"><a className="nav__link" href="#about">About</a></div>
          <div className="nav__item"><a className="nav__link" href="#grades">Grades</a></div>
          <div className="nav__item"><a className="nav__link" href="#toolkit">Toolkit</a></div>
          <div className="nav__item"><a className="nav__link" href="#experience">Experience</a></div>
          <div className="nav__item"><a className="nav__link" href="#certificates">Certificates</a></div>
          <div className="nav__item">
            <a className="nav__link" href="#work">Work <Chev /></a>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-3">
                  <p className="t-label">Portfolio showcase</p>
                  <a href="#work">Web design<span>Four websites, from a clinic to a menswear store</span></a>
                  <a href="#work">Video editing and marketing<span>Coming soon</span></a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Case study</p>
                  <a href="#clinic-desk">Clinic Desk<span>A dental clinic's reception and records</span></a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Programmes abroad</p>
                  <a href="#programmes">Cornell University<span>Summer immersion, 2024</span></a>
                  <a href="#programmes">National University of Singapore<span>Top 20% of the cohort, 2025</span></a>
                </div>
                <a className="menu-card span-3 start-10" href="#clinic-desk">
                  <div className="panel"><img className="frame__img" src="case-studies/clinic-desk/poster.webp" alt="Clinic Desk's doctor dashboard on a phone" width="720" height="1280" loading="lazy" /></div>
                  <span className="t-card">Clinic Desk</span>
                  <span className="t-small muted">Built and launched in three days</span>
                </a>
              </div>
            </div>
          </div>
        </nav>
        <div className="nav__actions">
          <a className="nav__link" href={RESUME} download>Résumé</a>
          <a className="btn btn--primary" href={`mailto:${EMAIL}`}>Email Adarsh</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  )
}
