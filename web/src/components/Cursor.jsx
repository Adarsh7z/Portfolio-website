import { useEffect, useRef } from 'react'

/* A drop of ink for a cursor, on mouse and trackpad only, with motion on. It trails the pointer a touch, swells
   over anything you can press, and shrinks while pressed. The system cursor stays over text fields and frames. */
export default function Cursor() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const h = document.documentElement
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, on = false
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0
    }
    const move = (e) => {
      x = e.clientX; y = e.clientY
      if (!on) { on = true; cx = x; cy = y; el.classList.add('is-on') }
      const t = e.target.closest?.('a, button, [role="switch"], [data-cursor]')
      el.classList.toggle('is-link', !!t)
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const leave = () => { on = false; el.classList.remove('is-on') }
    const down = () => el.classList.add('is-down')
    const up = () => el.classList.remove('is-down')
    const apply = () => {
      const use = fine.matches && h.dataset.motion !== 'off'
      h.classList.toggle('has-cursor', use)
      if (use) {
        window.addEventListener('pointermove', move, { passive: true })
        document.addEventListener('pointerleave', leave)
        window.addEventListener('pointerdown', down); window.addEventListener('pointerup', up)
      } else {
        window.removeEventListener('pointermove', move)
        document.removeEventListener('pointerleave', leave)
        window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up)
        leave()
      }
    }
    apply()
    fine.addEventListener('change', apply)
    window.addEventListener('ar:motion', apply)
    return () => {
      cancelAnimationFrame(raf)
      fine.removeEventListener('change', apply); window.removeEventListener('ar:motion', apply)
      window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up)
      h.classList.remove('has-cursor')
    }
  }, [])
  return <div className="cursor" ref={ref} aria-hidden="true" />
}
