import { useEffect, useRef, useState } from 'react'
import './PartsTour.css'

export type Part = {
  /** Short label, e.g. "Motors and propellers" */
  name: string
  title: string
  body: string
  image: string
  alt: string
  /** CSS object-position, to keep the part in frame when the image is cropped */
  focus?: string
}

type Props = {
  id: string
  label: string
  heading: string
  parts: Part[]
  light?: boolean
}

/**
 * Walks through an aircraft part by part. On wide screens the picture stays in
 * place and changes to match the text being read. On small screens each part
 * is a picture followed by its text.
 */
export function PartsTour({ id, label, heading, parts, light = false }: Props) {
  const [active, setActive] = useState(0)
  const stepsRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const steps = Array.from(stepsRef.current?.children ?? [])
    // A step becomes active when it crosses the middle of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(steps.indexOf(entry.target))
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    steps.forEach((step) => io.observe(step))
    return () => io.disconnect()
  }, [])

  return (
    <section id={id} className={`tour${light ? ' light' : ''}`} aria-labelledby={`${id}-title`}>
      <header className="tour-head reveal">
        <span className="mono mark accent">{label}</span>
        <h2 id={`${id}-title`}>{heading}</h2>
      </header>
      <div className="tour-body">
        <div className="tour-stage">
          <div className="tour-frame">
            {parts.map((part, i) => (
              <img
                key={part.name}
                className={i === active ? 'on' : undefined}
                src={part.image}
                alt={part.alt}
                aria-hidden={i !== active}
                style={{ objectPosition: part.focus }}
                loading="lazy"
              />
            ))}
            <span className="tour-count mono" aria-hidden="true">
              {String(active + 1).padStart(2, '0')} / {String(parts.length).padStart(2, '0')}
            </span>
          </div>
        </div>
        <ol className="tour-steps" ref={stepsRef}>
          {parts.map((part, i) => (
            <li key={part.name} className={i === active ? 'on' : undefined}>
              <img src={part.image} alt={part.alt} style={{ objectPosition: part.focus }} loading="lazy" />
              <div>
                <span className="mono">{part.name}</span>
                <h3>{part.title}</h3>
                <p>{part.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="fine mono tour-note">3D renders of prototypes in development.</p>
    </section>
  )
}
