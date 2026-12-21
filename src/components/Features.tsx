import type { ReactNode } from 'react'
import './Features.css'

const features: { label: string; detail: string; icon: ReactNode }[] = [
  {
    label: 'Offline-first',
    detail: 'Apps keep working with no signal and sync when it returns.',
    icon: <path d="M2 8a13 13 0 0118 0M5 11.5a8.5 8.5 0 0112 0M8.5 15a3.5 3.5 0 015 0M3 3l16 16" />,
  },
  {
    label: 'Small downloads',
    detail: 'Built for expensive data and older phones.',
    icon: <path d="M11 3v12M6 10l5 5 5-5M4 19h14" />,
  },
  {
    label: 'Solar integration',
    detail: "Devices that charge themselves when the grid doesn't.",
    icon: (
      <>
        <circle cx="11" cy="11" r="4" />
        <path d="M11 1v3M11 18v3M1 11h3M18 11h3M4 4l2 2M16 16l2 2M4 18l2-2M16 6l2-2" />
      </>
    ),
  },
  {
    label: 'Low-power electronics',
    detail: 'Long runtimes on small batteries through power cuts.',
    icon: (
      <>
        <rect x="7" y="2" width="8" height="14" rx="1" />
        <path d="M9 19h4M11 16v3" />
      </>
    ),
  },
  {
    label: 'Heat & dust ready',
    detail: 'Designed for harmattan, heat and rough handling.',
    icon: <path d="M11 2c3 4 6 7 6 11a6 6 0 01-12 0c0-4 3-7 6-11z" />,
  },
  {
    label: 'Field-repairable',
    detail: 'Local materials and parts, so repairs happen here.',
    icon: <path d="M14 3l5 5-9 9H5v-5zM12 5l5 5" />,
  },
  {
    label: 'Verified people',
    detail: 'Identity and skills checks before anyone gets a job.',
    icon: (
      <>
        <circle cx="11" cy="8" r="4" />
        <path d="M4 20c1-4 4-6 7-6s6 2 7 6M14 13l2 2 4-4" />
      </>
    ),
  },
  {
    label: 'Secure by design',
    detail: 'Encryption and access controls are part of the first draft.',
    icon: (
      <>
        <rect x="4" y="10" width="14" height="10" rx="1" />
        <path d="M7 10V7a4 4 0 018 0v3" />
      </>
    ),
  },
]

export function Features() {
  return (
    <section className="feats" aria-labelledby="feats-title">
      <h2 id="feats-title" className="h-l reveal">
        Built in, from day one
      </h2>
      <ul className="feat-grid reveal">
        {features.map((f) => (
          <li key={f.label}>
            <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              {f.icon}
            </svg>
            <span className="mono">{f.label}</span>
            <span className="detail">{f.detail}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
