import team from '../assets/team_photo.jpg'
import { CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_URL } from '../lib/contact'
import { Arrow } from './Arrow'
import './Contact.css'

/** Closing call to action, over the team photo. */
export function Contact() {
  return (
    <section id="contact" className="join" aria-labelledby="contact-title">
      <img src={team} alt="The Aoni team" loading="lazy" />
      <span className="mono mark accent">Contact · We reply within two business days</span>
      <h2 id="contact-title">
        Let's build
        <br />
        something that works.
      </h2>
      <div className="tiles">
        <a className="tile-btn" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL} <Arrow />
        </a>
        <a className="tile-btn accent" href={WHATSAPP_URL} rel="noopener">
          WhatsApp {PHONE_DISPLAY} <Arrow />
        </a>
      </div>
    </section>
  )
}
