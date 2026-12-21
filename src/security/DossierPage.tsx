import logoLight from '../assets/logo-light.png'
import { MailtoForm } from '../components/MailtoForm'
import { CONTACT_EMAIL, ROUTES } from '../lib/contact'
import { useReveal } from '../lib/useReveal'
import { Footer } from '../components/Footer'
import '../components/Navbar.css'
import './Security.css'

// The full dossier (engineering detail, fleet concept, unit economics) is not
// published. Requests arrive by email and are answered manually.
export function DossierPage() {
  useReveal()
  return (
    <>
      <header className="site-header">
        <a className="brand" href={ROUTES.drones} aria-label="Back to Aoni Security Systems">
          <img src={logoLight} alt="Aoni" width={77} height={22} />
          <span className="sub">
            Security
            <br />
            Systems
          </span>
        </a>
        <a className="back mono" href={ROUTES.drones}>
          ← Back to Aoni Security
        </a>
      </header>
      <main id="main" className="dossier">
        <div className="dossier-grid">
          <div className="reveal">
            <span className="mono mark accent">Aoni Security Systems</span>
            <h1>Request the dossier.</h1>
            <p className="lead">
              The dossier covers both platforms in full: engineering, materials, the fleet concept and unit economics.
              We share it with investors, security operators and government partners after a short check.
            </p>
            <p className="mono reply">We reply within two business days</p>
          </div>
          <div className="reveal" id="request">
            <MailtoForm
              subject="Aoni Security dossier request"
              submitLabel="Send request →"
              note="Goes to the Aoni team only."
              doneText={`Your email app should have opened with your request. Press send there and we'll be in touch within two business days. If nothing opened, email ${CONTACT_EMAIL}.`}
              resetLabel="Send another request"
            >
              <div className="row">
                <label>
                  Full name
                  <input name="Name" required autoComplete="name" />
                </label>
                <label>
                  Organisation
                  <input name="Organisation" required autoComplete="organization" />
                </label>
              </div>
              <label>
                Work email
                <input type="email" name="Email" required autoComplete="email" />
              </label>
              <div className="row">
                <label>
                  I am a…
                  <select name="Role">
                    <option>Investor</option>
                    <option>Security or facility operator</option>
                    <option>Government agency</option>
                    <option>Other</option>
                  </select>
                </label>
                <label>
                  I'd like
                  <select name="Request">
                    <option>The dossier</option>
                    <option>A demo</option>
                    <option>Both</option>
                  </select>
                </label>
              </div>
              <label>
                Anything we should know? (optional)
                <textarea name="Message" rows={3} />
              </label>
            </MailtoForm>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
