import { ROUTES } from '../lib/contact'
import './Focus.css'

type Sector = {
  title: string
  body: string
  status: string
  active: boolean
  link?: { label: string; href: string }
}

const sectors: Sector[] = [
  {
    title: 'Technology & digital services',
    body: 'The proving ground for our systems, team and engineering standards. First execution: the JUT artisan marketplace.',
    status: 'Active',
    active: true,
  },
  {
    title: 'Security & aerial systems',
    body: 'Unmanned aircraft for perimeter security, infrastructure monitoring and rapid response, designed to be built and repaired here.',
    status: 'In development',
    active: true,
    link: { label: 'Explore Aoni Security ↗', href: ROUTES.drones },
  },
  {
    title: 'Education & practical skills',
    body: 'Tools for vocational training, technical certification and access to learning.',
    status: 'Future',
    active: false,
  },
  {
    title: 'Healthcare & clinical access',
    body: 'Workflow and logistics systems for faster diagnostics, better patient records and reliable supply in local clinics.',
    status: 'Future',
    active: false,
  },
  {
    title: 'Legal & compliance',
    body: 'Systems that simplify agreements, regulatory filings and dispute resolution for small businesses and contractors.',
    status: 'Future',
    active: false,
  },
]

/** Sectors: where Aoni is going, including the new security sector. */
export function Focus() {
  return (
    <section id="sectors" className="sectors-band" aria-labelledby="sectors-title">
      <div className="wrap">
        <div className="head reveal">
          <h2 id="sectors-title" className="h-l">
            Deeper in technology.
            <br />
            <span className="grey">Wider across sectors.</span>
          </h2>
          <p>
            Future sectors are long-term direction, not established units. Each becomes a department only when scale,
            revenue and operations justify it.
          </p>
        </div>
        <ol className="sectors">
          {sectors.map((sector, i) => (
            <li key={sector.title} className="sector reveal">
              <span className="n mono">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{sector.title}</h3>
                {sector.link && (
                  <a className="go" href={sector.link.href}>
                    {sector.link.label}
                  </a>
                )}
              </div>
              <p>{sector.body}</p>
              <span className={`tag mono${sector.active ? ' on' : ''}`}>
                {sector.active ? '● ' : ''}
                {sector.status}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
