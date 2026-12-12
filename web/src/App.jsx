import { useEffect } from 'react'
import Loader from './components/Loader.jsx'
import Cursor from './components/Cursor.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Showcase from './components/Showcase.jsx'
import ClinicDesk from './components/ClinicDesk.jsx'
import { Grades, Programmes, Toolkit, Experience, Certificates, Contact } from './components/Sections.jsx'
import { startMotion } from './lib/motion.js'

export default function App() {
  // children register their scroll motion first (their effects run before this one), then it starts in page order
  useEffect(() => { startMotion() }, [])
  return (
    <>
      <Loader />
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Grades />
        <Programmes />
        <Toolkit />
        <Experience />
        <Certificates />
        <Showcase />
        <ClinicDesk />
      </main>
      <Contact />
    </>
  )
}
