import { useEffect, useRef, useState, useCallback } from 'react'
import { addMotion, gsap, ScrollTrigger, lockScroll } from '../lib/motion.js'
import { Rise, useHeadRise } from './Sections.jsx'
import { Arrow } from './About.jsx'

/* The featured case study, set in the page's own system: paper and ink in both themes, ruled rows instead of cards,
   uppercase Absans headings, Meshed figures and step numbers, Geist for reading. Each chapter carries its name in a
   side column. The figures count up and the build-steps rail fills as you read (motion on only: with motion off
   everything is in place). Every screenshot opens in a viewer that steps through all of them.
   Screenshots in case-studies/clinic-desk/ were captured from the app's demo mode: every patient shown is made up.
   No real patient data appears on this page. */

const DIR = 'case-studies/clinic-desk/'
const SHOTS = {
  dashboard: { f: '02-doctor-dashboard.webp', w: 2160, h: 1350, label: 'doctor dashboard', alt: "Doctor dashboard: today's due, treated, follow-up and missed counts above a list of today's patients with medical alerts" },
  landing: { f: '01-landing.webp', w: 2160, h: 1350, label: 'landing page with Doctor and Reception desk doors', alt: 'Clinic Desk landing page with two doors: Doctor and Reception desk' },
  visits: { f: '05-reception-visits.webp', w: 2160, h: 1350, label: 'reception visits screen', alt: "Reception portal: today's visits with times, patients, reasons and arrival status" },
  treat: { f: '03-treat-modal.webp', w: 2160, h: 1350, label: 'mark as treated window', alt: 'Mark as treated window with quick-pick treatments, private clinical notes and follow-up choices from 1 week to 6 months' },
  history: { f: '04-patient-history.webp', w: 2160, h: 1350, label: 'patient history panel', alt: "Patient panel with date of birth and age, medical alerts, visit history, a private doctor's note and an Undo treated button" },
  newPatient: { f: '06-new-patient.webp', w: 2160, h: 1350, label: 'new patient form', alt: 'New patient form where the age appears next to the date of birth, with one-tap medical alert chips' },
  book: { f: '07-book-visit.webp', w: 2160, h: 1350, label: 'book a visit form', alt: 'Book a visit form with patient search, date, a time list from 10 AM to 6:30 PM and quick-pick reasons' },
  calls: { f: '08-follow-up-calls.webp', w: 2160, h: 1350, label: 'follow-up calls list', alt: "Follow-up call list: follow-ups to confirm, missed appointments to rebook and tomorrow's reminders, each with Call and WhatsApp buttons" },
  mDash: { f: '10-mobile-dashboard.webp', w: 780, h: 1688, phone: true, label: 'doctor dashboard on a phone', alt: 'Doctor dashboard on a phone' },
  mPatient: { f: '11-mobile-patient.webp', w: 780, h: 1688, phone: true, label: 'patient file on a phone', alt: "Patient file on a phone with visit history and a private doctor's note" },
}
// the order the viewer steps through
const ORDER = ['dashboard', 'landing', 'visits', 'treat', 'history', 'newPatient', 'book', 'calls', 'mDash', 'mPatient']

const META = [
  ['My role', 'Solo: product, design, code, launch'],
  ['Timeline', '19 to 21 Nov 2026'],
  ['Built with', 'React, TypeScript, Supabase, Cloudflare'],
  ['Users', '1 receptionist, 2 doctors'],
]
const STATS = [
  { n: 74, label: 'automated security tests, all passing' },
  { n: 3, label: 'days from empty folder to live app' },
  { n: 0, pre: '₹', label: 'monthly running cost, on free tiers' },
  { n: 2, label: 'portals with separate logins: Doctor and Reception' },
]

const STEPS = [
  { date: 'Step 1 · 19 Nov', title: 'Cut the scope to what a small clinic uses',
    text: 'An earlier attempt of mine was overbuilt. I kept its good ideas and rebuilt around what a one-receptionist clinic does every day.',
    list: ['Patients, visits, follow-ups and doctor’s notes: nothing else', 'Clinic rules written down first: Mon to Sat, last booking 6:30 PM'],
    visual: 'cut' },
  { date: 'Step 2 · 19 Nov', title: 'Design every screen before the database',
    text: 'I built all the screens in React and Tailwind on top of sample data, so the flow could be clicked through and changed cheaply before anything was stored.',
    list: ['Branding matched to the clinic’s website: ivory, espresso and bronze', 'One landing page with two doors: Doctor and Reception desk'],
    visual: 'landing' },
  { date: 'Step 3 · 20 Nov', title: 'Lock down the database, then prove it',
    text: 'Patient data sits in Postgres on Supabase. The security rules live in the database itself, not just in the screens, so a hidden button can’t be worked around.',
    list: ['Row Level Security on every table', 'Clinic hours enforced by the database: no Sunday or 7 PM bookings', '74 automated tests run against a real Postgres before every change'],
    visual: 'term' },
  { date: 'Step 4 · 20 Nov', title: 'Two doors, real logins',
    text: 'Each person signs in to their own portal. The receptionist can’t get through the doctor’s door, and even if someone forced the page open, the database would still refuse every doctor-only action.',
    list: ['Doctor sessions log out after 15 idle minutes', 'Sessions end when the browser closes, on a shared PC', <>Short usernames like <code>reception</code> instead of long emails</>],
    visual: 'visits' },
  { date: 'Step 5 · 20 Nov', title: 'Connect real data, updating live',
    text: 'When reception marks a patient as arrived, the doctor’s dashboard updates on its own. No refreshing, no shouting across the clinic.',
    list: ['Live updates on patients, visits and notes', 'Marking treated books the follow-up in the same step', 'Tested end to end on the live database, then wiped clean'],
    visual: 'treat' },
  { date: 'Step 6 · 21 Nov', title: 'Go live for ₹0, then polish',
    text: 'Deployed to Cloudflare with strict security headers, then refined after testing with my family: editing patients and bookings, an undo for the doctor, and a fix for tapping patients on phones.',
    list: ['Content Security Policy and HTTPS-only headers', 'Responsive layout checked at phone size', 'A go-live guide so the clinic can run it without me'],
    visual: 'history' },
]

const CUTS = [
  ['12 database tables', '4 tables'],
  ['Paid WhatsApp API', 'Free wa.me links'],
  ['Interactive tooth chart', 'Quick-pick treatments'],
  ['Login that took any password', 'Real role-checked logins'],
]

// each tool with its real logo (assets/icons), grey until the row is hovered, as in the toolkit; ic-ink marks a black logo
const TOOLS = [
  ['react.svg', 'React 19'], ['typescript.svg', 'TypeScript'], ['tailwindcss.svg', 'Tailwind CSS'], ['vitejs.svg', 'Vite'],
  ['supabase.svg', 'Supabase · Postgres'], ['cloudflare-workers.svg', 'Cloudflare Workers'], ['xlsx.svg', 'ExcelJS'],
  ['whatsapp.svg', 'WhatsApp links'], ['github.svg', 'Git & GitHub', 'ic-ink'], ['claude-code.svg', 'Claude Code'],
]

/* The relay diagram's icons: two Lucide glyphs (ISC) in ink, and the same Cloudflare and Supabase logo files the toolkit
   uses, grey until the pointer comes over them, as in the toolkit. The marks belong to their owners and only name the
   services the app really runs on. */
const Line = ({ children }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const NET = [
  { name: 'Clinic PC', icon: <Line><rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8m-4-4v4" /></Line> },
  { name: 'App', icon: <Line><rect width="20" height="16" x="2" y="4" rx="2" /><path d="M6 8h.01M10 8h.01M14 8h.01" /></Line> },
  { name: 'My bridge', sub: 'Cloudflare Worker', icon: <img className="cl-net__logo cl-net__logo--wide" src="assets/icons/cloudflare.svg" alt="" width="36" height="16" loading="lazy" /> },
  { name: 'Supabase', icon: <img className="cl-net__logo" src="assets/icons/supabase.svg" alt="" width="26" height="26" loading="lazy" /> },
]

/* ---------------------------------------------------------------- the pieces */
function Shot({ k, open, className = '' }) {
  const s = SHOTS[k]
  return (
    <button type="button" className={`cl-shot${s.phone ? ' cl-shot--phone' : ''} ${className}`} onClick={(e) => open(k, e.currentTarget)} aria-label={`Enlarge: ${s.label}`}>
      <img src={DIR + s.f} width={s.w} height={s.h} alt={s.alt} loading="lazy" decoding="async" />
      <span className="cl-shot__hint label" aria-hidden="true">View</span>
    </button>
  )
}

function Chapter({ n, name, children }) {
  return (
    <div className="cl-ch">
      <p className="cl-ch__tag label"><span>{n}</span>{name}</p>
      <div className="cl-ch__body">{children}</div>
    </div>
  )
}

const TERM = [
  ['g', 'Logged-out visitor'], ['ok', 'cannot read patients', '(refused)'], ['ok', 'cannot read doctor notes', '(refused)'],
  ['g', 'Reception'], ['ok', 'cannot book on a Sunday', '(refused)'], ['ok', 'cannot book 7:00 PM', '(refused)'], ['ok', 'cannot add themselves as doctor', '(refused)'],
  ['g', 'Reception, after treatment'], ['ok', 'sees ZERO doctor notes'],
  ['g', 'Undo treated'], ['ok', 'the doctor’s private note is kept'], ['ok', '…and changed nothing (all-or-nothing)'],
]
function Terminal() {
  return (
    <div className="cl-term" role="img" aria-label="Terminal output of the security test run: 74 passed, 0 failed">
      <p className="cl-term__bar" aria-hidden="true">npm run test:db</p>
      <pre aria-hidden="true">
        {TERM.map(([t, a, b], i) => t === 'g'
          ? <span key={i} className="t-grp">{a}{'\n'}</span>
          : <span key={i}>{'  '}<span className="t-ok">{'✓'}</span> {a}{b ? <span className="t-dim"> {b}</span> : null}{'\n'}</span>)}
        {'\n'}<span className="t-sum">74 passed, 0 failed</span>
      </pre>
    </div>
  )
}

function Cut() {
  return (
    <div className="cl-cut">
      <p className="cl-cut__head label"><span>First attempt</span><span>Clinic Desk</span></p>
      <ul>
        {CUTS.map(([a, b]) => <li key={a}><s>{a}</s><Arrow /><b>{b}</b></li>)}
      </ul>
    </div>
  )
}

/* ---------------------------------------------------------------- the viewer */
function Viewer({ at, setAt, opener }) {
  const closeRef = useRef(null)
  const boxRef = useRef(null)
  const isOpen = at >= 0
  const close = useCallback(() => setAt(-1), [setAt])
  const step = useCallback((d) => setAt((i) => (i + d + ORDER.length) % ORDER.length), [setAt])

  useEffect(() => {
    if (!isOpen) return
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Tab') {
        const f = [...boxRef.current.querySelectorAll('button')]
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      lockScroll(false)
      opener.current?.focus({ preventScroll: true })
    }
  }, [isOpen, close, step, opener])

  if (!isOpen) return null
  const s = SHOTS[ORDER[at]]
  const shut = (e) => { if (e.target === e.currentTarget) close() }
  return (
    <div className="cl-view" role="dialog" aria-modal="true" aria-label="Screenshot viewer" ref={boxRef} onClick={shut}>
      <div className="cl-view__top">
        <p className="label cl-view__n">{String(at + 1).padStart(2, '0')} / {String(ORDER.length).padStart(2, '0')}</p>
        <button type="button" className="pill pill--sm" ref={closeRef} onClick={close}>Close</button>
      </div>
      <figure className="cl-view__fig" onClick={shut}>
        <img key={s.f} className={s.phone ? 'is-phone' : ''} src={DIR + s.f} width={s.w} height={s.h} alt={s.alt} />
      </figure>
      <div className="cl-view__foot">
        <button type="button" className="pill pill--sm cl-view__prev" onClick={() => step(-1)} aria-label="Previous screen"><Arrow /></button>
        <p className="cl-view__cap">{s.alt}</p>
        <button type="button" className="pill pill--sm" onClick={() => step(1)} aria-label="Next screen"><Arrow /></button>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- the section */
export default function ClinicDesk() {
  const ref = useRef(null)
  const opener = useRef(null)
  const [at, setAt] = useState(-1)
  const open = useCallback((k, el) => { opener.current = el; setAt(ORDER.indexOf(k)) }, [])
  useHeadRise(ref)

  useEffect(() => addMotion(() => {
    const el = ref.current
    const steps = el.querySelectorAll('.cl-step')
    const ctx = gsap.context(() => {
      // the figures count up once
      el.querySelectorAll('[data-count]').forEach((n) => {
        const to = +n.dataset.count
        if (!to) return
        const o = { v: 0 }
        gsap.to(o, {
          v: to, duration: 1.6, ease: 'expo.out',
          onUpdate: () => { n.textContent = Math.round(o.v) },
          onComplete: () => { n.textContent = to },
          scrollTrigger: { trigger: n, start: 'top 88%', once: true },
        })
      })
      gsap.from('.cl-stat', { '--rule': 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.cl-stats', start: 'top 88%', once: true } })
      // the rail fills as you read the six steps, and each step comes up as you reach it
      steps.forEach((s) => s.classList.remove('is-on'))
      gsap.fromTo('.cl-rail i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.cl-steps', start: 'top 62%', end: 'bottom 62%', scrub: 0.4 } })
      steps.forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 62%', end: 'max', toggleClass: { targets: s, className: 'is-on' } }))
    }, el)
    return () => {
      ctx.revert()
      el.querySelectorAll('[data-count]').forEach((n) => { n.textContent = n.dataset.count })
      steps.forEach((s) => s.classList.add('is-on'))
    }
  }), [])

  return (
    <section className="sec clinic" id="clinic-desk" ref={ref} aria-labelledby="cs-title">
      <div className="wrap">
        <header className="cl-intro">
          <Rise id="cs-title" className="display cl-title" lines={['Clinic Desk']} />
          <p className="lead cl-lead">
            The reception desk and doctor&rsquo;s dashboard for <strong>Dr. Anam&rsquo;s Dental Clinic</strong>, my father&rsquo;s new practice.
            I planned, designed, built, secured and launched it on my own, and it costs <strong>&#8377;0 a month</strong> to run.
          </p>
        </header>

        <dl className="cl-meta">
          {META.map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}
        </dl>

        <div className="cl-stage">
          <Shot k="dashboard" open={open} className="cl-stage__main" />
          <div className="cl-stage__phone" aria-hidden="true">
            <img src={DIR + SHOTS.mDash.f} width="780" height="1688" alt="" loading="lazy" decoding="async" />
          </div>
          <p className="cl-live label"><span aria-hidden="true" />Live on Cloudflare &middot; staff login only</p>
        </div>

        <dl className="cl-stats">
          {STATS.map((s) => (
            <div className="cl-stat" key={s.label}>
              <dt className="cl-stat__l">{s.label}</dt>
              <dd className="cl-stat__n">{s.pre}<span data-count={s.n}>{s.n}</span></dd>
            </div>
          ))}
        </dl>

        <Chapter n="01" name="The brief">
          <Rise as="h3" className="cl-h" lines={['A new clinic, a paper register, and', <span className="cl-h__soft" key="s">no budget for software.</span>]} />
          <div className="cl-brief">
            <div className="cl-brief__col">
              <h4 className="cl-h4">The problem</h4>
              <p>My parents were opening a dental clinic. With a paper register, follow-ups get forgotten, missed appointments go unnoticed, and the doctor&rsquo;s notes live in a notebook nobody else should read.</p>
              <p>Clinic software charges a monthly fee and is built for hospitals. This clinic needed <strong>one simple screen for the front desk</strong>, one for the doctors, and nothing it would pay for every month.</p>
              <ul className="cl-tags" aria-label="What it had to be">
                {['Usable on day one', 'Private medical notes', 'Free to run', 'Works on a phone'].map((t) => <li key={t} className="label">{t}</li>)}
              </ul>
            </div>
            <div className="cl-brief__col">
              <h4 className="cl-h4">Who uses it</h4>
              <ul className="cl-users">
                <li><strong>The receptionist</strong> registers patients, books visits, marks arrivals and works through the follow-up call list.</li>
                <li><strong>The doctors</strong> (my parents, sharing one login) see who is due, mark treatments, write private notes and set follow-ups.</li>
                <li><strong>The reception PC</strong> is a modest Dell i3 with a hard drive, so the app had to stay small and fast.</li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter n="02" name="How I built it">
          <Rise as="h3" className="cl-h" lines={['Six steps,', <span className="cl-h__soft" key="s">from scope to go-live.</span>]} />
          <p className="cl-sub">Each step ended with something that worked and was committed to Git, so nothing was built on guesswork.</p>
          <div className="cl-steps">
            <span className="cl-rail" aria-hidden="true"><i /></span>
            <ol>
              {STEPS.map((s, i) => (
                <li className="cl-step is-on" key={s.title}>
                  <span className="cl-step__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div className="cl-step__text">
                    <p className="label cl-step__date">{s.date}</p>
                    <h4 className="cl-h4">{s.title}</h4>
                    <p>{s.text}</p>
                    <ul className="cl-dash">{s.list.map((l, j) => <li key={j}>{l}</li>)}</ul>
                  </div>
                  <div className="cl-step__vis">
                    {s.visual === 'cut' ? <Cut /> : s.visual === 'term' ? <Terminal /> : <Shot k={s.visual} open={open} />}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Chapter>

        <Chapter n="03" name="What makes it different">
          <Rise as="h3" className="cl-h" lines={['The problems', <span className="cl-h__soft" key="s">nobody asked me to solve.</span>]} />
          <p className="cl-sub">Most of the work wasn&rsquo;t the screens. It was the details that decide whether a small clinic can trust the app with its patients.</p>
          <div className="cl-feats">
            <article className="cl-feat">
              <h4 className="cl-h4">One-click Excel backup</h4>
              <p>The free database plan has no automatic backups, so I built one. A single button saves every patient, visit and note into a tidy three-sheet workbook. The Excel library loads only when the button is pressed, keeping the app fast, and the dashboard nudges the doctor if a week passes without a backup.</p>
              <div className="cl-xls" aria-hidden="true">
                <p className="cl-xls__file label">anams-clinic-backup.xlsx</p>
                <table>
                  <thead><tr><th>Name</th><th>Mobile</th><th>Age</th><th>Medical alerts</th></tr></thead>
                  <tbody>
                    <tr><td>Arjun Reddy</td><td>90000 00003</td><td>31 yrs</td><td></td></tr>
                    <tr><td>Lakshmi Devi</td><td>90000 00002</td><td>64 yrs</td><td>Blood thinners</td></tr>
                    <tr><td>Priya Sharma</td><td>90000 00006</td><td>36 yrs</td><td>Pregnant</td></tr>
                  </tbody>
                </table>
                <p className="cl-xls__tabs label"><span className="is-on">Patients</span><span>Visits</span><span>Doctor&rsquo;s notes (private)</span></p>
              </div>
            </article>

            <article className="cl-feat">
              <h4 className="cl-h4">Beat an internet provider&rsquo;s block</h4>
              <p>Halfway through, the app couldn&rsquo;t reach its database: some Indian internet providers block Supabase&rsquo;s addresses outright. I traced it to the provider, then built a small Cloudflare Worker that relays the traffic, so the clinic works on any connection.</p>
              <div className="cl-net" aria-hidden="true">
                <ol>{NET.map((n) => (
                  <li key={n.name}>
                    <span className="cl-net__ic">{n.icon}</span>
                    <span className="label">{n.name}</span>
                    {n.sub && <span className="cl-net__sub">{n.sub}</span>}
                  </li>
                ))}</ol>
                <p className="cl-net__no"><s>Clinic PC &rarr; Supabase directly</s> blocked by the provider</p>
              </div>
            </article>

            <article className="cl-feat">
              <h4 className="cl-h4">Free WhatsApp reminders</h4>
              <p>Instead of a paid messaging service, one click opens WhatsApp with the reminder already written. Messages carry only name, date and time, never anything medical.</p>
              <p className="cl-wa" aria-hidden="true">Hello Sneha, this is a reminder from Dr. Anam&rsquo;s Dental Clinic about your appointment on Tue, 24 Nov at 10:30 AM.<small>10:02</small></p>
            </article>

            <article className="cl-feat">
              <h4 className="cl-h4">Notes only a doctor can read</h4>
              <p>Clinical notes sit in their own table that only the doctor role can open. Reception sees treatments, never the notes, and the tests prove it.</p>
              <ul className="cl-checks" aria-hidden="true">
                <li>reception sees ZERO doctor notes</li>
                <li>cannot write a doctor note</li>
                <li>cannot change staff roles</li>
              </ul>
            </article>

            <article className="cl-feat">
              <h4 className="cl-h4">An app that never falls asleep</h4>
              <p>Free Supabase projects pause after a week of quiet. A scheduled Cloudflare job checks in every six hours, so the clinic never opens to a sleeping app.</p>
              <p className="cl-cron" aria-hidden="true"><code>0 */6 * * *</code><span className="label">Keep-alive check, four times a day</span></p>
            </article>

            <article className="cl-feat">
              <h4 className="cl-h4">A safe demo mode</h4>
              <p>A sample-data mode lets me test, train staff and take screenshots without touching real records. It only works on my laptop and can never switch on in the live app. Every patient on this page comes from it.</p>
              <ul className="cl-tags" aria-hidden="true">
                {['Made-up patients', 'Laptop only', 'Off in production'].map((t) => <li key={t} className="label">{t}</li>)}
              </ul>
            </article>

            <article className="cl-feat cl-feat--full">
              <h4 className="cl-h4">Small touches for the front desk</h4>
              <ul className="cl-dash cl-dash--two">
                <li>Age appears the moment a date of birth is typed</li>
                <li>Sundays and after-hours times can&rsquo;t be booked</li>
                <li>Family members can share one phone number</li>
                <li>Medical alerts are one tap and show in red everywhere</li>
                <li>Indian numbers accepted with +91, 0 or spaces</li>
                <li>The doctor&rsquo;s follow-ups land in reception&rsquo;s call list</li>
              </ul>
            </article>
          </div>
        </Chapter>

        <Chapter n="04" name="Inside the app">
          <Rise as="h3" className="cl-h" lines={['Every screen,', <span className="cl-h__soft" key="s">click to look closer.</span>]} />
          <div className="cl-gallery">
            {[['newPatient', 'New patient', 'Reception'], ['book', 'Book a visit', 'Reception'], ['calls', 'Follow-up calls', 'Reception'], ['mDash', 'Dashboard', 'Phone'], ['mPatient', 'Patient file', 'Phone']].map(([k, name, where]) => (
              <div className={`cl-g${SHOTS[k].phone ? ' cl-g--phone' : ''}`} key={k}>
                <p className="cl-g__head label"><span>{name}</span><span>{where}</span></p>
                <Shot k={k} open={open} />
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter n="05" name="Takeaways">
          <Rise as="h3" className="cl-h" lines={['What this project', <span className="cl-h__soft" key="s">taught me.</span>]} />
          <div className="cl-outro">
            <ol className="cl-learn">
              <li><strong>Cutting scope is a feature.</strong> Dropping two thirds of my first plan is why the clinic got a working app in three days.</li>
              <li><strong>Security belongs in the database.</strong> Rules that live under the screens hold, even if someone gets clever with the browser.</li>
              <li><strong>Real users find real bugs.</strong> A tap that failed only on phones turned up in family testing, never on my laptop.</li>
            </ol>
            <div className="cl-tools">
              <h4 className="cl-h4">Tools I used</h4>
              <ul>{TOOLS.map(([f, name, cls]) => (
                <li key={name}><img className={`cl-tools__ic ${cls || ''}`} src={`assets/icons/${f}`} alt="" width="20" height="20" loading="lazy" decoding="async" />{name}</li>
              ))}</ul>
            </div>
          </div>
          <div className="pills cl-cta">
            <a href="#contact" className="pill pill--solid">Ask me about this project<Arrow /></a>
            <a href="#work" className="pill">See my other work<Arrow up /></a>
          </div>
        </Chapter>
      </div>
      <Viewer at={at} setAt={setAt} opener={opener} />
    </section>
  )
}
