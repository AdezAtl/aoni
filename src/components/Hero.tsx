import lab from '../assets/hero-lab.jpg'
import overwatchSide from '../assets/security/overwatch-side.webp'
import { JUT_WAITLIST_URL, ROUTES } from '../lib/contact'
import { Arrow } from './Arrow'
import { useEffect, useState, type CSSProperties } from 'react'
import './Hero.css'

const HEADLINE = "Technology that works where it's needed most."

/** Example readings that drift a little, so the console feels alive. */
function useLiveReadings() {
  const [t, setT] = useState(0)
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [matched, setMatched] = useState(reduce)
  useEffect(() => {
    if (reduce) return
    const tick = window.setInterval(() => setT((n) => n + 1), 1400)
    // Match the job shortly after the intro lifts.
    let match = 0
    const waitForIntro = window.setInterval(() => {
      if (document.documentElement.classList.contains('intro-done')) {
        clearInterval(waitForIntro)
        match = window.setTimeout(() => setMatched(true), 1800)
      }
    }, 100)
    return () => {
      clearInterval(tick)
      clearInterval(waitForIntro)
      clearTimeout(match)
    }
  }, [reduce])
  const altitude = 120 + Math.round(Math.sin(t * 0.9) * 4)
  const battery = Math.max(62, 87 - Math.floor(t / 6))
  const solar = 41 + Math.round(Math.sin(t * 0.5 + 1) * 6)
  return { altitude, battery, solar, matched }
}

export function Hero() {
  const live = useLiveReadings()
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="intro">
        <div className="reveal">
          <span className="mono mark accent">Aoni Ltd · Benin City, Nigeria</span>
          <h1 id="hero-title" className="split" aria-label={HEADLINE}>
            {HEADLINE.split(' ').map((word, i) => (
              <span key={i} aria-hidden="true" style={{ '--i': i } as CSSProperties}>
                {word}{' '}
              </span>
            ))}
          </h1>
        </div>
        <div className="reveal">
          <p>
            Software, systems and now hardware, engineered for power gaps, patchy networks and real budgets. Built in
            Nigeria, for the conditions we live in.
          </p>
          <div className="tiles">
            <a className="tile-btn accent" href={JUT_WAITLIST_URL} rel="noopener">
              Join the JUT waitlist <Arrow />
            </a>
            <a className="tile-btn" href={ROUTES.drones}>
              Meet our drones <Arrow />
            </a>
          </div>
        </div>
      </div>

      {/* Example product screens over a lab photo. Illustrative, not live data. */}
      <div className="console reveal">
        <img src={lab} alt="Aoni engineers testing a device in the lab" fetchPriority="high" />
        <div className="sheen" aria-hidden="true" />
        <div className="bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="mono">aoni · field console</span>
        </div>
        <div className="widget job" aria-label="Example JUT job card">
          <span className="mono">JUT · New job</span>
          <h4>Inverter wiring</h4>
          <p>3-bedroom flat · Benin City · Today, 2pm</p>
          <div className="who">
            <span className="avatar" aria-hidden="true">
              ✓
            </span>
            Verified electrician
            <span className={live.matched ? 'ok' : 'ok wait'} aria-live="polite">
              {live.matched ? 'Matched' : 'Searching…'}
            </span>
          </div>
        </div>
        <div className="widget telemetry" aria-label="Example Overwatch status panel">
          <img src={overwatchSide} alt="" />
          <div className="line">
            <span>Overwatch</span>
            <b>● Patrol</b>
          </div>
          <div className="line">
            <span>Altitude</span>
            <span>{live.altitude} m</span>
          </div>
          <div className="line">
            <span>Battery · solar in</span>
            <span>
              {live.battery}% · {live.solar} W
            </span>
          </div>
          <div className="line">
            <span>Endurance target</span>
            <span>3.5 h</span>
          </div>
        </div>
        <div className="strip mono" aria-hidden="true">
          <span>Software · Systems · Hardware</span>
          <span>Example screens</span>
        </div>
      </div>
    </section>
  )
}
