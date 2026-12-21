import { useEffect, useState } from 'react'
import logoLight from '../assets/logo-light.png'
import './Intro.css'

const SEEN_KEY = 'aoni-intro-seen'
const LINES = ['Power: grid down · solar on', 'Network: 2G · holding', 'People: verified', 'Aoni systems online']

function shouldPlay() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem(SEEN_KEY)
  } catch {
    return false
  }
}

/**
 * A short start-up sequence on the first visit of a session: status lines
 * tick through the conditions Aoni builds for, a bar fills, then the screen
 * lifts away to reveal the hero. Any key, click or tap skips it.
 * Adds `intro-done` to <html> when finished, which starts the hero motion.
 */
export function Intro() {
  const [play] = useState(shouldPlay)
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(!play)

  useEffect(() => {
    const root = document.documentElement
    if (!play) {
      root.classList.add('intro-done')
      return
    }
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode: play every time */
    }
    const timers: number[] = []
    LINES.forEach((_, i) => timers.push(window.setTimeout(() => setStep(i + 1), 260 + i * 330)))
    const finish = () => {
      setLeaving(true)
      root.classList.add('intro-done')
      timers.push(window.setTimeout(() => setGone(true), 900))
    }
    timers.push(window.setTimeout(finish, 260 + LINES.length * 330 + 350))
    const skip = () => {
      timers.forEach(clearTimeout)
      finish()
    }
    window.addEventListener('keydown', skip, { once: true })
    window.addEventListener('pointerdown', skip, { once: true })
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [play])

  if (gone) return null
  return (
    <div className={`intro-screen${leaving ? ' leaving' : ''}`} aria-hidden="true">
      <div className="intro-inner">
        <img src={logoLight} alt="" className="intro-logo" />
        <ul className="mono">
          {LINES.map((line, i) => (
            <li key={line} className={i < step ? 'on' : ''}>
              <span className="tick">{i < step ? '■' : '□'}</span> {line}
            </li>
          ))}
        </ul>
        <div className="intro-bar">
          <i style={{ transform: `scaleX(${step / LINES.length})` }} />
        </div>
        <span className="mono skip-hint">Tap to skip</span>
      </div>
    </div>
  )
}
