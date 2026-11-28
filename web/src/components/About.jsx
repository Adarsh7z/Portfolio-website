import { useEffect, useRef, useState } from 'react'
import { INTRO_VIDEO } from '../lib/facts.js'

/* About: who Adarsh is, in his own words, beside his introduction. The frame shows his portrait with a play
   control; the video (youtube-nocookie, loaded only on the click) plays inside the same frame. */
export default function About() {
  const [playing, setPlaying] = useState(false)
  const closeRef = useRef(null)
  const playRef = useRef(null)

  useEffect(() => {
    if (!playing) return
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e) => { if (e.key === 'Escape') stop() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [playing])

  function play(e) {
    // a modified click (new tab) still goes to YouTube
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return
    e.preventDefault()
    setPlaying(true)
  }
  function stop() {
    setPlaying(false)
    requestAnimationFrame(() => playRef.current?.focus({ preventScroll: true }))
  }

  return (
    <section className="section" id="about" aria-labelledby="about-h">
      <div className="wrap grid grid--top fill">
        <div className="span-6 about__text">
          <div className="section-head">
            <p className="t-label muted">About</p>
            <h2 id="about-h">A marketer who builds what the data points to</h2>
          </div>
          <div className="about__body">
            <p>I'm a BBA graduate from Mahindra University with a specialisation in Digital Technologies, and a restless drive to push what marketing can do. Brand development, digital marketing and business analytics aren't just skills to me. They're the lens I see opportunity through.</p>
            <p>My obsession sits where artificial intelligence meets marketing, where AI-powered analytics and organic search are quietly rewriting the rules. I don't just follow the data. I let it lead, and then I build something with it.</p>
          </div>
        </div>
        <div className="span-5 start-8 about__film">
          <img src="media/adarsh-portrait.webp" width="1235" height="768" loading="lazy"
            alt="Adarsh Reddy in a navy blazer and white shirt, against a plain white wall" />
          <a className="ly-play about__play" ref={playRef} href={`https://www.youtube.com/watch?v=${INTRO_VIDEO}`} onClick={play} target="_blank" rel="noopener noreferrer">
            <span className="ly-play__disc"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 2.6v12.8c0 .8.9 1.3 1.6.9l10.3-6.4c.6-.4.6-1.3 0-1.7L6.1 1.7c-.7-.4-1.6.1-1.6.9Z" fill="currentColor" /></svg></span>
            <span className="ly-play__label">Watch my introduction<small>0:55, on YouTube</small></span>
          </a>
          {playing && (
            <div className="about__video">
              <iframe src={`https://www.youtube-nocookie.com/embed/${INTRO_VIDEO}?autoplay=1&rel=0&playsinline=1`}
                title="Adarsh Reddy's introduction" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              <button type="button" className="about__video-close" ref={closeRef} onClick={stop}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                Close video
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
