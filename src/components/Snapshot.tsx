import office from '../assets/office.jpg'
import founder from '../assets/founder_james.png'
import './Snapshot.css'

/** The Aoni operating standard, over a full-width photo. */
export function Snapshot() {
  return (
    <section className="bleed" aria-label="Aoni operating standard">
      <img src={office} alt="The Aoni team at work" loading="lazy" />
      <figure className="reveal">
        <span className="mono mark accent">Operating standard</span>
        <blockquote>
          “Whether on an app's splash screen or a device nameplate, the Aoni name says one thing: it works, and it was
          made with care.”
        </blockquote>
        <figcaption>
          <img src={founder} alt="" loading="lazy" />
          <span>
            Edokpayi Omorodion James
            <small>Founder &amp; CEO, Aoni Ltd</small>
          </span>
        </figcaption>
      </figure>
    </section>
  )
}
