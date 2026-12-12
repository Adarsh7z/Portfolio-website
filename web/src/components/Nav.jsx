import { useEffect, useRef, useState } from 'react'
import Roll from './Roll.jsx'
import { EMAIL, LINKEDIN, RESUME } from '../lib/facts.js'
import { setMotion, setTheme, lockScroll, scrollToEl } from '../lib/motion.js'

export const LINKS = [
  ['about', 'About'], ['grades', 'Grades'], ['toolkit', 'Toolkit'], ['experience', 'Experience'],
  ['certificates', 'Certificates'], ['work', 'Work'], ['contact', 'Contact'],
]

/* The two switches. Their look follows <html data-theme / data-motion>, which the head script sets before the first
   paint, so the server markup never disagrees with what shows; aria-checked catches up after hydration. */
function Switches({ className = '' }) {
  const [dark, setDark] = useState(false)
  const [moving, setMoving] = useState(true)
  useEffect(() => {
    const h = document.documentElement
    const sync = () => { setDark(h.dataset.theme === 'dark'); setMoving(h.dataset.motion !== 'off') }
    sync()
    window.addEventListener('ar:theme', sync); window.addEventListener('ar:motion', sync)
    return () => { window.removeEventListener('ar:theme', sync); window.removeEventListener('ar:motion', sync) }
  }, [])
  return (
    <div className={`switches ${className}`}>
      <button type="button" role="switch" aria-checked={moving} className="sw sw--motion" onClick={() => setMotion(!moving)}>
        <span className="sw__label">Motion</span><span className="sw__track" aria-hidden="true"><span className="sw__knob" /></span>
      </button>
      <button type="button" role="switch" aria-checked={dark} className="sw sw--theme" onClick={() => setTheme(dark ? 'light' : 'dark')}>
        <span className="sw__label">Dark</span><span className="sw__track" aria-hidden="true"><span className="sw__knob" /></span>
      </button>
    </div>
  )
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const btnRef = useRef(null)
  const menuRef = useRef(null)

  // past the first screen the header's links give way to the Menu button
  useEffect(() => {
    const h = document.documentElement
    const on = () => h.classList.toggle('is-past', window.scrollY > window.innerHeight * 0.6)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const first = menuRef.current?.querySelector('a')
    requestAnimationFrame(() => first?.focus({ preventScroll: true }))
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab') {
        const f = [...menuRef.current.querySelectorAll('a, button')].filter((x) => x.offsetParent !== null)
        if (!f.length) return
        const i = f.indexOf(document.activeElement)
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); lockScroll(false) }
  }, [open])

  function close() { setOpen(false); requestAnimationFrame(() => btnRef.current?.focus({ preventScroll: true })) }
  function go(e, id) {
    e.preventDefault()
    setOpen(false)
    lockScroll(false)
    const el = document.getElementById(id)
    if (el) requestAnimationFrame(() => scrollToEl(el))
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="head">
        <a className="head__name" href="#top" aria-label="Adarsh Reddy, back to the top">
          <Roll text="Adarsh" /><Roll text="Reddy" />
        </a>
        <nav className="head__nav" aria-label="Main">
          {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} className="head__link"><Roll text={label} /></a>)}
        </nav>
        <Switches className="head__switches" />
      </header>

      <button type="button" ref={btnRef} className={`menu-btn${open ? ' is-open' : ''}`} aria-expanded={open} aria-controls="menu" onClick={() => (open ? close() : setOpen(true))}>
        <span className="menu-btn__label">{open ? 'Close' : 'Menu'}</span>
        <span className="menu-btn__lines" aria-hidden="true"><i /><i /></span>
      </button>

      <div id="menu" className={`menu${open ? ' is-open' : ''}`} ref={menuRef} role="dialog" aria-modal="true" aria-label="Menu" hidden={!open}>
        <nav className="menu__nav" aria-label="Sections">
          {LINKS.map(([id, label], i) => (
            <a key={id} href={`#${id}`} onClick={(e) => go(e, id)} style={{ '--i': i }}><Roll text={label} /></a>
          ))}
        </nav>
        <div className="menu__foot">
          <a className="link" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <a className="link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="link" href={RESUME} download>Résumé (PDF)</a>
          <Switches />
        </div>
      </div>
    </>
  )
}
