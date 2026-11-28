import { useEffect } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import ClinicDesk from './components/ClinicDesk.jsx'
import Showcase from './components/Showcase.jsx'
import { Toolkit, Programmes, Experience, Education, Certificates, Closing } from './components/Sections.jsx'

/* The design kit's behaviour (the phone nav sheet, the hero's entrance, hover motion, the photo-chapters moment,
   the peek list) loads once React has put the page in place, from the kit's own files in assets/, in order. */
function useKit() {
  useEffect(() => {
    if (window.__kitLoaded) return
    window.__kitLoaded = true
    const url = (p) => new URL(p, document.baseURI).href
    ;(async () => {
      for (const p of ['assets/system.js', 'assets/motion/motion.js', 'assets/layout/layout.js']) {
        try { await import(/* @vite-ignore */ url(p)) } catch (e) { console.warn('kit:', p, e) }
      }
    })()
  }, [])
}

export default function App() {
  useKit()
  return (
    <>
      <Nav />
      <main id="top">
        <Hero />
        <About />
        <ClinicDesk />
        <Showcase />
        <Toolkit />
        <Programmes />
        <Experience />
        <Education />
        <Certificates />
      </main>
      <Closing />
    </>
  )
}
