// Pointer and scroll effects for the main site. Desktop pointer effects only
// run with a fine pointer (mouse or trackpad); everything is skipped for
// visitors who ask for reduced motion.

export function startFx(): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = window.matchMedia('(pointer: fine)').matches
  const cleanups: (() => void)[] = []

  // Thin accent bar showing how far down the page you are.
  const progress = document.createElement('div')
  progress.className = 'fx-progress'
  progress.setAttribute('aria-hidden', 'true')
  document.body.appendChild(progress)
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  cleanups.push(() => {
    window.removeEventListener('scroll', onScroll)
    progress.remove()
  })

  if (reduce || !fine) return () => cleanups.forEach((c) => c())

  // Soft glow that follows the pointer.
  const glow = document.createElement('div')
  glow.className = 'fx-glow'
  glow.setAttribute('aria-hidden', 'true')
  document.body.appendChild(glow)
  let gx = window.innerWidth / 2
  let gy = window.innerHeight / 3
  let tx = gx
  let ty = gy
  let raf = 0
  const loop = () => {
    gx += (tx - gx) * 0.12
    gy += (ty - gy) * 0.12
    glow.style.transform = `translate(${gx}px, ${gy}px)`
    raf = requestAnimationFrame(loop)
  }
  loop()

  // Buttons lean towards the pointer; the hero console tilts with it.
  const magnets = Array.from(document.querySelectorAll<HTMLElement>('.tile-btn, .nav .cta'))
  const consoleEl = document.querySelector<HTMLElement>('.console')

  const onMove = (e: PointerEvent) => {
    tx = e.clientX
    ty = e.clientY
    glow.classList.add('on')
    // Only the button under (or right beside) the pointer moves, and only a
    // few pixels, so stacked buttons never slide into each other.
    for (const m of magnets) {
      const r = m.getBoundingClientRect()
      const near =
        e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12
      if (near) {
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
        m.style.transform = `translate(${(dx * 6).toFixed(1)}px, ${(dy * 3).toFixed(1)}px)`
      } else if (m.style.transform) {
        m.style.transform = ''
      }
    }
    if (consoleEl) {
      const r = consoleEl.getBoundingClientRect()
      if (r.bottom > 0 && r.top < window.innerHeight) {
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        consoleEl.style.setProperty('--rx', `${(-py * 4).toFixed(2)}deg`)
        consoleEl.style.setProperty('--ry', `${(px * 6).toFixed(2)}deg`)
        consoleEl.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`)
        consoleEl.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`)
      }
    }
  }
  const onLeave = () => glow.classList.remove('on')
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  cleanups.push(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    glow.remove()
    magnets.forEach((m) => (m.style.transform = ''))
  })

  return () => cleanups.forEach((c) => c())
}
