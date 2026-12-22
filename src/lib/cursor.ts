// Aoni's own pointer for mouse and trackpad users: a soft orange arrowhead
// with a white outline. Over links and buttons the outline turns into a
// moving multicolour ring and the glow brightens. Touch screens and text
// fields keep the system's own cursor.

const SVG_NS = 'http://www.w3.org/2000/svg'
// Rounded arrowhead, tip at the top-left (the hotspot).
const SHAPE = 'M4.2 3.1 L23.6 10.4 Q25.6 11.2 23.6 12.1 L15.4 15.4 L12.1 23.6 Q11.2 25.6 10.4 23.6 L3.1 4.2 Q2.6 2.6 4.2 3.1 Z'
const INTERACTIVE = 'a, button, [role="button"], label, summary, select, [tabindex]:not([tabindex="-1"])'
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]'

export function startCursor(): () => void {
  if (!window.matchMedia('(pointer: fine)').matches) return () => {}

  const el = document.createElement('div')
  el.className = 'aoni-cursor'
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = `
    <svg xmlns="${SVG_NS}" viewBox="0 0 28 28" width="28" height="28">
      <defs>
        <linearGradient id="aoni-cursor-rainbow" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="28" y2="28">
          <stop offset="0" stop-color="#ff5f6d"/>
          <stop offset="0.25" stop-color="#ffc371"/>
          <stop offset="0.5" stop-color="#47e6b1"/>
          <stop offset="0.75" stop-color="#5b8cff"/>
          <stop offset="1" stop-color="#c86bff"/>
          <animateTransform attributeName="gradientTransform" type="rotate" from="0 14 14" to="360 14 14" dur="1.6s" repeatCount="indefinite"/>
        </linearGradient>
      </defs>
      <path class="ring" d="${SHAPE}"/>
      <path class="body" d="${SHAPE}"/>
    </svg>`
  document.body.appendChild(el)
  document.documentElement.classList.add('aoni-cursor-on')

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
    const target = e.target instanceof Element ? e.target : null
    el.classList.toggle('hover', !!target?.closest(INTERACTIVE))
    el.classList.toggle('hidden', !!target?.closest(TEXT))
    el.classList.add('on')
  }
  const onDown = () => el.classList.add('press')
  const onUp = () => el.classList.remove('press')
  const onLeave = () => el.classList.remove('on')

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)

  return () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointerup', onUp)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    document.documentElement.classList.remove('aoni-cursor-on')
    el.remove()
  }
}
