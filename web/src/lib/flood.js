// The flood: ink running out over the whole page from a point, as a clip path whose edge breaks into tongues that
// catch each other up. Used by the menu (ink over the page) and by the Dark switch (one paper over the other).
const EASE = 'cubic-bezier(0.45, 0, 0.15, 1)'

export function floodFrames(x, y, { steps = 14, points = 220 } = {}) {
  const w = window.innerWidth, h = window.innerHeight
  const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y))
  const s = Math.random() * 6.28
  // rounded lobes with a few longer runs among them
  const tongue = (a) => {
    const slow = Math.sin(a * 3 + s) * 0.5 + Math.sin(a * 5 - s * 1.7) * 0.34
    const run = Math.pow(0.5 + 0.5 * Math.sin(a * 11 + Math.sin(a * 4 + s) * 1.6), 3)
    return slow + run * (0.55 + 0.45 * Math.sin(a * 2 - s)) * 0.6
  }
  const frames = []
  for (let i = 0; i <= steps; i++) {
    const k = i / steps, rough = 0.24 * Math.sin(Math.PI * Math.min(1, k * 0.94 + 0.06))
    const pts = []
    for (let j = 0; j < points; j++) {
      const a = (j / points) * Math.PI * 2
      const r = Math.max(0, reach * 1.36 * k * (1 + rough * (tongue(a + k * 0.35) - 0.12)))
      pts.push(`${(x + Math.cos(a) * r).toFixed(1)}px ${(y + Math.sin(a) * r).toFixed(1)}px`)
    }
    frames.push(`polygon(${pts.join(',')})`)
  }
  return frames
}

export const floodIn = (el, x, y, duration = 760) => el.animate({ clipPath: floodFrames(x, y) }, { duration, easing: EASE, fill: 'both' })

// Swap the page's state under a flood that starts at x, y; a plain swap where the browser can't, or motion is off.
// Pressed again while the flood is still running, it turns round from where it stands and the state goes back.
let live = null
export function floodSwap(x, y, swap) {
  const h = document.documentElement
  if (!document.startViewTransition || h.dataset.motion === 'off') { swap(); return }
  if (live) {
    live.back = !live.back
    if (live.back) live.undo = swap
    live.anim?.updatePlaybackRate(live.back ? -1.3 : 1)
    live.anim?.play()
    return
  }
  const me = live = { back: false, undo: null, anim: null }
  h.classList.add('is-flooding')
  const t = document.startViewTransition(swap)
  const undo = () => { if (me.back) { me.undo?.(); me.back = false; t.skipTransition() } }
  t.ready.then(() => {
    me.anim = h.animate({ clipPath: floodFrames(x, y) }, { duration: 900, easing: EASE, fill: 'both', pseudoElement: '::view-transition-new(root)' })
    me.anim.onfinish = undo
    if (me.back) undo()
  }).catch(() => {})
  t.finished.finally(() => { undo(); live = null; h.classList.remove('is-flooding') })
}
