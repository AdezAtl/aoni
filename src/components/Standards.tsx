import { ROUTES } from '../lib/contact'
import './Standards.css'

const fields = [
  {
    title: 'Software & apps',
    body: 'Offline-first apps with small downloads that sync when the signal returns. Spearheaded by JUT.',
    link: { label: 'See JUT', href: '#products' },
    icon: (
      <>
        <rect x="8" y="3" width="14" height="24" rx="2" />
        <path d="M13 23h4" />
      </>
    ),
  },
  {
    title: 'Advanced systems',
    body: 'Backend, verification and distributed services that hold commerce together across slow networks.',
    link: { label: 'How we build', href: '#process' },
    icon: (
      <>
        <rect x="4" y="4" width="22" height="7" rx="1" />
        <rect x="4" y="19" width="22" height="7" rx="1" />
        <path d="M15 11v8M8 7.5h.01M8 22.5h.01" />
      </>
    ),
  },
  {
    title: 'Hardware',
    body: 'Devices and aircraft built for heat, dust and power cuts, with solar and low-power electronics.',
    link: { label: 'Meet the drones', href: ROUTES.drones },
    icon: (
      <>
        <path d="M3 15h24M15 9v12" />
        <circle cx="6" cy="9" r="3" />
        <circle cx="24" cy="9" r="3" />
        <circle cx="6" cy="21" r="3" />
        <circle cx="24" cy="21" r="3" />
      </>
    ),
  },
]

/** What we do: the three fields Aoni works in. */
export function Standards() {
  return (
    <section id="about" className="what" aria-labelledby="what-title">
      <div className="chead reveal">
        <span className="mono">What we do</span>
        <h2 id="what-title">Built for real conditions, from day one</h2>
        <p>Power gaps, patchy networks, heat, dust and real budgets are design inputs at Aoni, not afterthoughts.</p>
      </div>
      <div className="fields">
        {fields.map((f, i) => (
          <article className="field reveal" key={f.title}>
            <span className="mono">{String(i + 1).padStart(2, '0')}</span>
            <svg viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {f.icon}
            </svg>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
            <a className="btn" href={f.link.href}>
              {f.link.label}
            </a>
          </article>
        ))}
      </div>
    </section>
  )
}
