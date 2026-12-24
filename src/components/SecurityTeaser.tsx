import overwatch from '../assets/security/overwatch-flight.webp'
import { ROUTES } from '../lib/contact'
import { Arrow } from './Arrow'
import './SecurityTeaser.css'

const uses = [
  {
    title: 'Perimeter security',
    body: 'Overwatch patrols estates and sites from above, for hours at a time.',
    icon: <path d="M13 3l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V6z" />,
  },
  {
    title: 'Infrastructure monitoring',
    body: 'Pipelines, power lines and roads checked without crews on the ground.',
    icon: <path d="M2 17h6l3-8 4 12 3-8h6" />,
  },
  {
    title: 'Rapid response',
    body: 'The Response quad carries up to 1 kg to the scene within minutes.',
    icon: <path d="M14 2L5 15h7l-1 9 9-13h-7z" />,
  },
  {
    title: 'Trusted trades',
    body: 'JUT connects clients with verified artisans across Nigeria.',
    icon: (
      <>
        <circle cx="9" cy="9" r="4" />
        <circle cx="18" cy="11" r="3" />
        <path d="M2 22c0-4 3-7 7-7s7 3 7 7M15 22c0-3 1.5-5.5 4-5.5S24 19 24 22" />
      </>
    ),
  },
]

/** Foreshadows the drone sub-site, then shows where Aoni's work is used. */
export function SecurityTeaser() {
  return (
    <>
      <section id="security" className="ow-feature" aria-labelledby="ow-title">
        <div className="top">
          <div className="reveal">
            <span className="mono mark accent">New · Aoni Security Systems</span>
            <h2 id="ow-title">Overwatch</h2>
          </div>
          <div className="reveal">
            <p className="mono">
              Estates, pipelines and borders are too big to watch from the ground. Overwatch takes off like a drone,
              then cruises for hours on long, solar-skinned wings, so problems are seen before they become incidents.
            </p>
            <a className="tile-btn accent small" href={ROUTES.drones}>
              Explore Aoni Security <Arrow />
            </a>
          </div>
        </div>
        <img className="craft reveal" src={overwatch} alt="Overwatch vertical take-off drone in flight, 3D render" loading="lazy" />
        <div className="chips reveal">
          <span className="chip mono">Vertical take-off</span>
          <span className="chip mono">3.5h endurance target</span>
          <span className="chip mono">2.15m wingspan</span>
          <span className="chip mono">Solar-assisted</span>
        </div>
        <span className="fine mono">Prototype. Figures are design targets.</span>
      </section>

      <section className="uses" aria-label="Where our technology is used">
        {uses.map((u) => (
          <div className="reveal" key={u.title}>
            <svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              {u.icon}
            </svg>
            <h3>{u.title}</h3>
            <p>{u.body}</p>
          </div>
        ))}
      </section>
    </>
  )
}
