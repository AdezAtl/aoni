import logoLight from '../assets/logo-light.png'
import { CONTACT_EMAIL, JUT_WAITLIST_URL, PHONE_DISPLAY, ROUTES, WHATSAPP_URL } from '../lib/contact'
import './Footer.css'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="cols">
        <div className="about">
          <img src={logoLight} alt="Aoni" width={84} height={24} />
          <p>Technology that works where it's needed most. Built in Benin City, Nigeria.</p>
        </div>
        <nav className="col" aria-label="Company">
          <span className="mono">Company</span>
          <a href={`${ROUTES.home}#about`}>What we do</a>
          <a href={`${ROUTES.home}#process`}>How we build</a>
          <a href={`${ROUTES.home}#sectors`}>Sectors</a>
        </nav>
        <nav className="col" aria-label="Products">
          <span className="mono">Products</span>
          <a href={JUT_WAITLIST_URL} rel="noopener">
            JUT
          </a>
          <a href={ROUTES.drones}>Aoni Security</a>
          <a href={ROUTES.dossier}>Request the dossier</a>
        </nav>
        <div className="col">
          <span className="mono">Contact</span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a href={WHATSAPP_URL} rel="noopener">
            {PHONE_DISPLAY}
          </a>
          <span>Benin City, Edo State</span>
        </div>
      </div>
      <div className="base mono">
        <span>© {new Date().getFullYear()} Aoni Ltd · Federal Republic of Nigeria</span>
        <span>Engineered by Aoni</span>
      </div>
    </footer>
  )
}
