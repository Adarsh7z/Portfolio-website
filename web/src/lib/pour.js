// Ink poured into a row from the point where the pointer came in. The pour is paper and ink added together, with a difference blend, so the
// paper turns to ink and the words on it turn to paper exactly where the front has reached: the row reads at every
// frame. Leave early and it draws back from wherever it stood. Mouse and trackpad only.
import { createBleed } from './bleed.js'

export function pourRows(rows) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}
  const offs = [...rows].map((row) => {
    let b = null, canvas = null, failed = false
    const at = (e) => { const r = row.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height))] }
    const enter = (e) => {
      if (failed || e.pointerType === 'touch') return
      if (!b) {
        canvas = document.createElement('canvas')
        canvas.className = 'pour'; canvas.setAttribute('aria-hidden', 'true')
        row.appendChild(canvas)
        try { b = createBleed(canvas, { ink: [0.9843, 0.9843, 0.9647], grain: 1.5, dpr: 1.5 }); b.state.p = 0 } catch (err) { failed = true; canvas.remove(); row.classList.add('no-ink'); return }
      }
      row.classList.add('is-wet')
      if (b.state.p < 0.02) b.state.origin = at(e)
      b.run(1, 0.75)
    }
    const leave = (e) => {
      if (!b) return
      if (b.state.p > 0.98) b.state.origin = at(e)
      b.run(0, 0.6, () => row.classList.remove('is-wet'))
    }
    row.addEventListener('pointerenter', enter); row.addEventListener('pointerleave', leave)
    return () => {
      row.removeEventListener('pointerenter', enter); row.removeEventListener('pointerleave', leave)
      b?.destroy(); canvas?.remove(); row.classList.remove('is-wet')
    }
  })
  return () => offs.forEach((f) => f())
}

// where the pointer came into a control, for the fills and rules that grow from that point (CSS reads --mx and --my)
export function trackEntry() {
  const on = (e) => {
    const t = e.target.closest?.('.pill, .kit li, .cert, .cap__toggle, .reach li, .cl-tools li')
    if (!t || t.contains(e.relatedTarget)) return
    const r = t.getBoundingClientRect()
    t.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
    t.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
  }
  document.addEventListener('pointerover', on, { passive: true })
  document.addEventListener('pointerout', on, { passive: true })
  return () => { document.removeEventListener('pointerover', on); document.removeEventListener('pointerout', on) }
}
