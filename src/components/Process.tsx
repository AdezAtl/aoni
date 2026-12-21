import { useState } from 'react'
import lab from '../assets/hero-lab.jpg'
import office from '../assets/office.jpg'
import team from '../assets/team_photo.jpg'
import jut from '../assets/jut-phones.jpg'
import { Arrow } from './Arrow'
import './Process.css'

const stages = [
  { name: 'Problem', milestone: 'Validated problem statement', img: lab, pos: '35% 60%' },
  { name: 'Idea / Solution', milestone: 'Concept and technical scope blueprint', img: office, pos: '50% 50%' },
  { name: 'Planning', milestone: 'Project schedule and resource allocation', img: team, pos: '50% 30%' },
  { name: 'Design', milestone: 'Approved design system and assets', img: office, pos: '20% 50%' },
  { name: 'Development', milestone: 'Functional staging release', img: lab, pos: '60% 40%' },
  { name: 'Testing', milestone: 'Tested offline and on slow networks, ready to launch', img: lab, pos: '80% 50%' },
  { name: 'Launch', milestone: 'Pilot rollout to the first verified users', img: jut, pos: '50% 50%' },
  { name: 'User feedback', milestone: 'Field feedback report', img: team, pos: '50% 60%' },
  { name: 'Improvement', milestone: 'Ongoing sprints shaped by real-world use', img: office, pos: '70% 50%' },
]

const pad = (n: number) => String(n).padStart(2, '0')

/** How we build: the nine-stage development cycle. */
export function Process() {
  const [current, setCurrent] = useState(0)
  const stage = stages[current]

  return (
    <section id="process" className="proof" aria-labelledby="process-title">
      <div className="copy reveal">
        <p className="h-m" id="process-title">
          Building is about proof, not assumption.{' '}
          <span className="grey">
            Every Aoni product moves through nine stages, from a real problem to a release that has been tested where
            it will be used.
          </span>
        </p>
        <ol className="steps" aria-label="Development cycle">
          {stages.map((s, i) => (
            <li key={s.name}>
              <button type="button" aria-current={i === current ? 'step' : undefined} onClick={() => setCurrent(i)}>
                <span className="mono">{pad(i + 1)}</span>
                {s.name}
              </button>
            </li>
          ))}
        </ol>
        <a className="tile-btn accent" href="#contact">
          Work with us <Arrow />
        </a>
      </div>
      <div className="panel reveal" aria-live="polite">
        {/* key forces a fresh fade when the stage changes */}
        <img key={current} src={stage.img} alt="" style={{ objectPosition: stage.pos }} />
        <span className="tag mono mark">
          Stage {pad(current + 1)} · {stage.name}
        </span>
        <div className="note">
          <span className="mono">Milestone</span>
          <p>{stage.milestone}</p>
        </div>
      </div>
    </section>
  )
}
