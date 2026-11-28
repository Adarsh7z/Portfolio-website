import { useCallback, useEffect, useRef, useState } from 'react'

/* The portfolio showcase: a coverflow of tall cards, filtered by category. The card in the middle stands
   forward and opens its site; the cards either side turn towards it and bring themselves to the middle on a
   click. It turns on its own every few seconds while on screen, and stops while a card is hovered or focused,
   in a hidden tab and under reduced motion. Arrows, the dots, the keyboard and a swipe all move it.
   To add work: add an entry to ITEMS with its category (web, video or marketing) and a 9:16 poster. */
const ITEMS = [
  {
    cat: 'web', title: 'Clinic Desk', tag: 'Web app',
    desc: "The reception and doctor's dashboard for my father's dental clinic, with a sign-in for each.",
    poster: 'media/showcase/clinic.webp', href: 'https://anams-clinic.anamadarshreddy.workers.dev/',
    alt: "Clinic Desk's sign-in page: Dr. Anam's Dental Clinic above a Doctor card and a Reception card",
  },
  {
    cat: 'web', title: 'Male Order Erise', tag: 'Pitch site',
    desc: 'A website for a made-to-measure menswear store in Ahmedabad: tailored shirts, kurtas and blazers.',
    poster: 'media/showcase/erise.webp', href: 'https://themaleerise.pages.dev/',
    alt: "Male Order Erise's home page: Tailored shirts, kurtas and blazers, over a ring of blazers and kurtas",
  },
  {
    cat: 'web', title: "Dr. Anam's Dental Clinic", tag: 'Website',
    desc: "The clinic's public website: every treatment, the specialists and the way to the clinic.",
    poster: 'media/showcase/dental.webp', href: 'https://anamsdentalclinic.pages.dev/',
    alt: "Dr. Anam's Dental home page: a treatment room under the headline Experienced Care, Confident Smiles",
  },
  {
    cat: 'web', title: 'Komorebi', tag: 'Concept site',
    desc: 'A Next.js site for a dirty matcha: the pour, the three layers and where to buy it.',
    poster: 'media/showcase/matcha.webp', href: 'https://matcha3d.anamadarshreddy.workers.dev/',
    alt: "Komorebi's home page: a layered dirty matcha in a clear cup on dark slate",
  },
]

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web design' },
  { id: 'video', label: 'Video editing', soon: 'Video edits are on their way. Check back soon.' },
  { id: 'marketing', label: 'Marketing', soon: 'Marketing campaigns are on their way. Check back soon.' },
]

const TURN_MS = 3800

export default function Showcase() {
  const [tab, setTab] = useState('all')
  const [index, setIndex] = useState(0)
  const [inView, setInView] = useState(false)
  const [held, setHeld] = useState(false)
  const [reduced, setReduced] = useState(false)
  const sectionRef = useRef(null)
  const drag = useRef(null)
  const moved = useRef(false)

  const items = tab === 'all' ? ITEMS : ITEMS.filter((it) => it.cat === tab)
  const total = items.length
  const soon = TABS.find((t) => t.id === tab)?.soon

  const go = useCallback((i) => { if (total > 0) setIndex(((i % total) + total) % total) }, [total])
  const next = useCallback(() => go(index + 1), [go, index])
  const prev = useCallback(() => go(index - 1), [go, index])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    on(); mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // it turns on its own only while it can be seen and nobody is reading a card
  useEffect(() => {
    if (!inView || held || reduced || total < 2) return
    let t = 0
    const arm = () => { clearTimeout(t); if (!document.hidden) t = setTimeout(() => setIndex((i) => (i + 1) % total), TURN_MS) }
    arm()
    document.addEventListener('visibilitychange', arm)
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', arm) }
  }, [inView, held, reduced, total, index])

  function pick(id) { setTab(id); setIndex(0) }

  function onKey(e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); next() }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
  }

  // a swipe or a drag of 40px moves one card; the click that ends a drag opens nothing
  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    moved.current = false
  }
  function onUp(e) {
    const d = drag.current; drag.current = null
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { moved.current = true; dx < 0 ? next() : prev() }
  }

  function onCard(e, i) {
    if (moved.current) { e.preventDefault(); moved.current = false; return }
    if (i !== index) { e.preventDefault(); go(i) }
  }

  // each card's place relative to the middle, the shortest way round
  const place = (i) => {
    let o = i - index
    if (total > 2) {
      if (o > Math.floor(total / 2)) o -= total
      if (o < -Math.floor((total - 1) / 2)) o += total
    }
    return o
  }

  const current = items[index]

  return (
    <section className="section showcase" id="work" aria-labelledby="work-h" ref={sectionRef}>
      <div className="wrap showcase__wrap fill">
        <div className="showcase__head">
          <div className="section-head">
            <h2 id="work-h">Portfolio showcase</h2>
            <p>Websites I designed, built and launched, with video editing and marketing work to follow.</p>
          </div>
          <div className="showcase__tabs" role="group" aria-label="Filter the showcase by kind of work">
            {TABS.map((t) => {
              const n = t.id === 'all' ? ITEMS.length : ITEMS.filter((it) => it.cat === t.id).length
              return (
                <button key={t.id} type="button" aria-pressed={tab === t.id} aria-controls="sc-stage"
                  className="showcase__tab" onClick={() => pick(t.id)}>
                  {t.label}<span className="showcase__count">{n ? n : 'Soon'}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="showcase__stage" id="sc-stage" role="region" aria-label="Portfolio carousel. Use the arrow keys to move between projects."
          aria-roledescription="carousel" tabIndex={-1}
          onKeyDown={onKey} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { drag.current = null }}
          onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false) }}>
          <div className="showcase__glow" aria-hidden="true" />
          {total === 0 ? (
            <div className="showcase__deck" key={tab}>
              <div className="cf-card cf-ghost" data-o="-1" aria-hidden="true" />
              <div className="cf-card cf-soon" data-o="0">
                <span className="cf-soon__icon" aria-hidden="true">
                  {tab === 'video'
                    ? <svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="14" rx="2.5" /><path d="M16 10.5l5-3v9l-5-3" /></svg>
                    : <svg viewBox="0 0 24 24"><path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /></svg>}
                </span>
                <span className="cf-soon__title">Coming soon</span>
                <span className="cf-soon__line">{soon}</span>
              </div>
              <div className="cf-card cf-ghost" data-o="1" aria-hidden="true" />
            </div>
          ) : (
            <div className="showcase__deck" key={tab}>
              {items.map((it, i) => {
                const o = place(i)
                const far = Math.abs(o) > 2
                return (
                  <a key={it.title} className="cf-card" data-o={Math.max(-3, Math.min(3, o))} href={it.href} target="_blank" rel="noopener noreferrer"
                    tabIndex={o === 0 ? 0 : -1} aria-hidden={far ? true : undefined}
                    aria-label={o === 0 ? `${it.title}: open the site in a new tab` : `Show ${it.title}`}
                    onClick={(e) => onCard(e, i)} draggable={false}>
                    <img src={it.poster} width="720" height="1279" alt={it.alt} loading="lazy" decoding="async" draggable={false} />
                    <span className="cf-tag">{it.tag}</span>
                    <span className="cf-info">
                      <span className="cf-title">{it.title}</span>
                      <span className="cf-desc">{it.desc}</span>
                      <span className="cf-open" aria-hidden="true">Visit site
                        <svg viewBox="0 0 12 12"><path d="M3.5 8.5l5-5M4.5 3.5h4v4" /></svg>
                      </span>
                    </span>
                  </a>
                )
              })}
            </div>
          )}
          <p className="sr-only" aria-live="polite">{current ? `${index + 1} of ${total}: ${current.title}` : 'Coming soon'}</p>
        </div>

        <div className={`showcase__controls${total ? "" : " is-empty"}`} aria-hidden={total < 2 ? true : undefined}>
          <button type="button" className="showcase__arrow" onClick={prev} aria-label="Previous project" disabled={total < 2}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" /></svg>
          </button>
          <div className="showcase__dots">
            {items.map((it, i) => (
              <button key={it.title} type="button" className="showcase__dot" aria-label={`Show ${it.title}`} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)} />
            ))}
          </div>
          <span className="showcase__num" aria-hidden="true">{total ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : '00 / 00'}</span>
          <button type="button" className="showcase__arrow" onClick={next} aria-label="Next project" disabled={total < 2}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" /></svg>
          </button>
        </div>
      </div>
    </section>
  )
}
