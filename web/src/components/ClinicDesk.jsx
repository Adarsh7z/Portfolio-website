import { useEffect } from 'react'
import clinicHtml from '../clinic/clinic.html?raw'
import lightboxHtml from '../clinic/lightbox.html?raw'
import '../clinic/clinic-base.css'
import '../clinic/clinic-raw.css'
import '../clinic/clinic-theme.css'

/* The featured case study, kept exactly as it was built for the old site: the same markup, the same CSS
   (scoped to .cd-host) and the same behaviour (fade-ins, count-ups, the build-steps rail, the lightbox).
   React renders it once and never touches it again. */
const markup = clinicHtml + lightboxHtml

export default function ClinicDesk() {
  useEffect(() => {
    const cleanups = [initFadeIn(), initLightbox()]
    let alive = true
    initCaseStudy().then((c) => { if (alive) cleanups.push(c); else c?.() })
    return () => { alive = false; cleanups.forEach((c) => c?.()) }
  }, [])
  return <div className="cd-host" dangerouslySetInnerHTML={{ __html: markup }} />
}

function initFadeIn() {
  const els = document.querySelectorAll('.cd-host .fade-el')
  if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('visible')); return }
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } })
  }, { threshold: 0, rootMargin: '0px 0px -40px 0px' })
  els.forEach((el) => obs.observe(el))
  return () => obs.disconnect()
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox')
  const lightboxImg = document.getElementById('lightbox-img')
  const caption = document.getElementById('lightbox-caption')
  const closeBtn = document.getElementById('close-lightbox')
  const prevBtn = document.getElementById('lb-prev')
  const nextBtn = document.getElementById('lb-next')
  if (!lightbox || !lightboxImg) return

  let group = []
  let index = 0
  let opener = null

  function show(img, isPhone) {
    lightboxImg.src = img.currentSrc || img.src
    lightboxImg.alt = img.alt || ''
    lightboxImg.classList.toggle('lb-phone', !!isPhone)
    caption.textContent = img.alt || ''
    lightboxImg.style.animation = 'none'; void lightboxImg.offsetWidth; lightboxImg.style.animation = ''
  }
  function open(el) {
    const img = el.querySelector('img')
    if (!img) return
    opener = el
    if (el.hasAttribute('data-cs-group')) {
      group = [...document.querySelectorAll('[data-cs-group]')]
      index = group.indexOf(el)
    } else group = []
    lightbox.classList.toggle('has-group', group.length > 1)
    show(img, el.hasAttribute('data-cs-phone'))
    lightbox.style.display = 'flex'
    document.body.style.overflow = 'hidden'
    closeBtn?.focus({ preventScroll: true })
  }
  function step(dir) {
    if (group.length < 2) return
    index = (index + dir + group.length) % group.length
    const el = group[index]
    show(el.querySelector('img'), el.hasAttribute('data-cs-phone'))
  }
  function close() {
    if (lightbox.style.display !== 'flex') return
    lightbox.style.display = 'none'
    document.body.style.overflow = ''
    opener?.focus({ preventScroll: true })
  }

  const zooms = document.querySelectorAll('.cd-host .cs-zoom')
  const onZoom = (e) => open(e.currentTarget)
  zooms.forEach((el) => el.addEventListener('click', onZoom))
  const onPrev = (e) => { e.stopPropagation(); step(-1) }
  const onNext = (e) => { e.stopPropagation(); step(1) }
  const onBackdrop = (e) => { if (e.target === lightbox) close() }
  const onKey = (e) => {
    if (lightbox.style.display !== 'flex') return
    if (e.key === 'Escape') close()
    else if (e.key === 'ArrowRight') step(1)
    else if (e.key === 'ArrowLeft') step(-1)
  }
  closeBtn?.addEventListener('click', close)
  prevBtn?.addEventListener('click', onPrev)
  nextBtn?.addEventListener('click', onNext)
  lightbox.addEventListener('click', onBackdrop)
  document.addEventListener('keydown', onKey)
  return () => {
    zooms.forEach((el) => el.removeEventListener('click', onZoom))
    closeBtn?.removeEventListener('click', close)
    prevBtn?.removeEventListener('click', onPrev)
    nextBtn?.removeEventListener('click', onNext)
    lightbox.removeEventListener('click', onBackdrop)
    document.removeEventListener('keydown', onKey)
  }
}

async function initCaseStudy() {
  const section = document.getElementById('clinic-desk')
  if (!section) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const offs = []

  // the numbers count up once when they come into view (the final values are already in the HTML)
  const nums = section.querySelectorAll('[data-count]')
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        obs.unobserve(entry.target)
        const el = entry.target
        const end = parseInt(el.dataset.count, 10) || 0
        if (end === 0) return
        const dur = 1400
        const t0 = performance.now()
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur)
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)))
          if (p < 1) requestAnimationFrame(tick)
        }
        el.textContent = '0'
        requestAnimationFrame(tick)
      })
    }, { threshold: 0.6 })
    nums.forEach((n) => io.observe(n))
    offs.push(() => io.disconnect())
  }

  // the rail fills as you read through the build steps; each step lights up as you reach it
  const timeline = document.getElementById('cs-steps')
  const fill = document.getElementById('cs-rail-fill')
  const steps = section.querySelectorAll('.cs-step')
  if (!timeline || !fill) return () => offs.forEach((f) => f())
  const lightAll = () => { fill.style.transform = 'scaleY(1)'; steps.forEach((s) => s.classList.add('is-active')) }
  if (reduce) { lightAll(); return () => offs.forEach((f) => f()) }
  let gsap, ScrollTrigger
  try {
    ;({ gsap } = await import('gsap'))
    ;({ ScrollTrigger } = await import('gsap/ScrollTrigger'))
  } catch { lightAll(); return () => offs.forEach((f) => f()) }
  gsap.registerPlugin(ScrollTrigger)
  ScrollTrigger.config({ ignoreMobileResize: true })
  const ctx = gsap.context(() => {
    gsap.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: timeline, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } })
    steps.forEach((s) => {
      ScrollTrigger.create({ trigger: s, start: 'top 60%', onEnter: () => s.classList.add('is-active'), onLeaveBack: () => s.classList.remove('is-active') })
    })
  })
  // the page below changes height once the kit lays out its moment and fonts arrive: measure again then
  let t = 0
  const refresh = () => { clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 150) }
  window.addEventListener('load', refresh)
  document.fonts?.ready.then(refresh)
  const ro = new ResizeObserver(() => refresh())
  ro.observe(document.body)
  offs.push(() => { window.removeEventListener('load', refresh); ro.disconnect(); ctx.revert() })
  return () => offs.forEach((f) => f())
}
