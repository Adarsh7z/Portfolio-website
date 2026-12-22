import { useEffect, useRef, useState } from 'react'
import { EMAIL, LINKEDIN, INTRO_VIDEO } from '../lib/facts.js'
import { addMotion, gsap, inkRGB, lockScroll } from '../lib/motion.js'
import { bleedOver } from '../lib/bleed.js'

export const Arrow = ({ up }) => (
  <svg className={`arrow${up ? ' arrow--up' : ''}`} viewBox="0 0 12 12" aria-hidden="true">
    {up ? <path d="M3 9l6-6M4 3h5v5" /> : <path d="M1.5 6h8.5M6.8 2.5 10.2 6l-3.4 3.5" />}
  </svg>
)

/* About, in two beats: "Hi, I'm Adarsh." set large around his portrait, which comes up out of a blot of ink; then his own
   words, his introduction video and the ways to reach him. */
export default function About() {
  const ref = useRef(null)
  const [video, setVideo] = useState(false)
  const playRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => addMotion(() => {
    const el = ref.current
    const pic = bleedOver(el.querySelector('.hi__photo img'), { ink: inkRGB(), origin: [0.5, 0.56], gray: 1, lag: 0.2, grain: 2.1, pad: 90 })
    const onTheme = () => pic.ink(inkRGB())
    window.addEventListener('ar:theme', onTheme)
    const ctx = gsap.context(() => {
      const o = { v: 0 }
      gsap.to(o, { v: 1, ease: 'none', onUpdate: () => pic.set(o.v), scrollTrigger: { trigger: '.hi__photo', start: 'top 92%', end: 'top 30%', scrub: 0.4 } })
      gsap.fromTo('.hi__l1', { xPercent: -6 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.hi', start: 'top bottom', end: 'center center', scrub: true } })
      gsap.fromTo('.hi__l2', { xPercent: 6 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.hi', start: 'top bottom', end: 'center center', scrub: true } })
    }, el)
    return () => { window.removeEventListener('ar:theme', onTheme); ctx.revert(); pic.destroy() }
  }), [])

  useEffect(() => {
    if (!video) return
    lockScroll(true)
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => { if (e.key === 'Escape') stop() }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); lockScroll(false) }
  }, [video])

  function play(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
    e.preventDefault()
    setVideo(true)
  }
  function stop() {
    setVideo(false)
    requestAnimationFrame(() => playRef.current?.focus({ preventScroll: true }))
  }

  return (
    <section className="about" id="about" ref={ref} aria-labelledby="about-h">
      <div className="hi">
        <h2 id="about-h" className="hi__h">
          <span className="hi__l1">Hi, I'm</span>
          <span className="hi__l2">Adarsh.</span>
        </h2>
        <figure className="hi__photo">
          <img src="media/adarsh-portrait.webp" width="1235" height="768" loading="lazy" decoding="async"
            alt="Adarsh Reddy in a navy blazer and white shirt, against a plain white wall" />
        </figure>
      </div>

      <div className="wrap about__body">
        <div className="about__text">
          <p>I'm a BBA graduate from Mahindra University with a specialisation in Digital Technologies. Brand development, digital marketing and business analytics are the lens I see opportunity through.</p>
          <p>My interest sits where artificial intelligence meets marketing, where AI-powered analytics and organic search are changing the rules. I don't just follow the data. I let it lead, and then I build something with it.</p>
        </div>
        <div className="about__side">
          <p>Hear it from me: a 55-second introduction, recorded for this portfolio.</p>
          <div className="pills">
            <a className="pill pill--solid" ref={playRef} href={`https://www.youtube.com/watch?v=${INTRO_VIDEO}`} onClick={play} target="_blank" rel="noopener noreferrer">
              <svg className="pill__play" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.8v8.4c0 .5.6.8 1 .5l6.6-4.2c.4-.3.4-.8 0-1.1L4 1.3c-.4-.3-1 0-1 .5Z" /></svg>
              Watch my introduction
            </a>
            <a className="pill" href={`mailto:${EMAIL}`}>Email<Arrow up /></a>
            <a className="pill" href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn<Arrow up /></a>
          </div>
        </div>
      </div>

      {video && (
        <div className="video" role="dialog" aria-modal="true" aria-label="Adarsh Reddy's introduction video" onClick={(e) => { if (e.target === e.currentTarget) stop() }}>
          <div className="video__frame">
            <iframe src={`https://www.youtube-nocookie.com/embed/${INTRO_VIDEO}?autoplay=1&rel=0&playsinline=1`}
              title="Adarsh Reddy's introduction" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          </div>
          <button type="button" className="pill video__close" ref={closeRef} onClick={stop}>Close video</button>
        </div>
      )}
    </section>
  )
}
