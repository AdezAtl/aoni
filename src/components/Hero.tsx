import lab from '../assets/hero-lab.jpg'
import overwatchSide from '../assets/security/overwatch-side.webp'
import { JUT_WAITLIST_URL, ROUTES } from '../lib/contact'
import { Arrow } from './Arrow'
import './Hero.css'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="intro">
        <div className="reveal">
          <span className="mono mark accent">Aoni Ltd · Benin City, Nigeria</span>
          <h1 id="hero-title">Technology that works where it's needed most.</h1>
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
            <span className="ok">Matched</span>
          </div>
        </div>
        <div className="widget telemetry" aria-label="Example Overwatch status panel">
          <img src={overwatchSide} alt="" />
          <div className="line">
            <span>Overwatch</span>
            <b>● Patrol</b>
          </div>
          <div className="line">
            <span>Take-off</span>
            <span>Vertical</span>
          </div>
          <div className="line">
            <span>Power</span>
            <span>Battery + solar</span>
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
