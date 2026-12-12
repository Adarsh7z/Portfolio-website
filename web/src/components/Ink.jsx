import { useEffect, useRef, useState } from 'react'
import { motionOn, inkRGB } from '../lib/motion.js'

/* The ink field, mounted after hydration on a canvas that fills its section. `hostRef` is the element whose pointer
   stirs it. Until it runs (or if WebGL is refused) a still smudge of ink stands in, so the ground is never empty. */
export default function Ink({ hostRef, seedDelay = 0 }) {
  const ref = useRef(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    let ink = null, dead = false, t = 0
    const init = async () => {
      if (dead || !ref.current) return
      try {
        const { createInk } = await import('../lib/ink.js')
        if (dead) return
        const small = window.innerWidth < 760
        ink = createInk(ref.current, { host: hostRef?.current || ref.current, ink: inkRGB(), dyeRes: small ? 384 : 640, simRes: small ? 96 : 128 })
        ink.setPaused(!motionOn())
        setLive(true)
      } catch (e) { console.warn('ink:', e) }
    }
    t = setTimeout(init, seedDelay)
    const onTheme = () => ink?.setInk(inkRGB())
    const onMotion = (e) => ink?.setPaused(!e.detail)
    window.addEventListener('ar:theme', onTheme)
    window.addEventListener('ar:motion', onMotion)
    return () => {
      dead = true; clearTimeout(t); ink?.destroy()
      window.removeEventListener('ar:theme', onTheme); window.removeEventListener('ar:motion', onMotion)
    }
  }, [hostRef, seedDelay])
  return (
    <div className={`ink${live ? ' is-live' : ''}`} aria-hidden="true">
      <div className="ink__still"><i /><i /><i /></div>
      <canvas ref={ref} className="ink__canvas" />
    </div>
  )
}
