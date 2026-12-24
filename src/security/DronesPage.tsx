import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { ROUTES } from '../lib/contact'
import { useReveal } from '../lib/useReveal'
import { ModelViewer } from './ModelViewer'
import heroWide from '../assets/security/overwatch-hero.webp'
import heroFlight from '../assets/security/overwatch-flight.webp'
import overwatchSide from '../assets/security/overwatch-side.webp'
import overwatchLift from '../assets/security/overwatch-lift.webp'
import overwatchWing from '../assets/security/overwatch-wing.webp'
import responseFront from '../assets/security/response-front.webp'
import lab from '../assets/security/lab.jpg'
import { Arrow } from '../components/Arrow'
import { PartsTour } from './PartsTour'
import { overwatchParts, responseParts } from './parts'
import './Security.css'

// Public page: overview and headline figures only, labelled as design targets.
// The full technical dossier is shared on request (see the dossier page).

const links = [
  { label: 'Overwatch', href: '#overwatch' },
  { label: 'Response', href: '#response' },
  { label: 'Built in Nigeria', href: '#built' },
  { label: 'Aoni ↗', href: ROUTES.home },
]

type Figure = { value: string; label: string }

function Figures({ items }: { items: Figure[] }) {
  return (
    <>
      <dl className="nums">
        {items.map((f) => (
          <div className="num" key={f.label}>
            <dt className="mono">{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="fine mono">Prototype in development. Figures are design targets.</p>
    </>
  )
}

export function DronesPage() {
  useReveal()
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navbar
        links={links}
        cta={{ label: 'Request dossier', href: ROUTES.dossier }}
        brandHref={ROUTES.drones}
        brandLabel="Aoni Security Systems home"
        securityBrand
      />
      <main id="main">
        <section className="drone-hero" aria-labelledby="t">
          <picture>
            <source media="(min-width: 901px)" srcSet={heroWide} />
            <img
              className="scene"
              src={heroFlight}
              alt="Overwatch in flight over green hills, 3D render"
              fetchPriority="high"
            />
          </picture>
          <div className="glass">
            <span className="mono mark accent">Aoni Security Systems</span>
            <h1 id="t">
              Watchful skies.
              <br />
              Made in Nigeria.
            </h1>
            <p>
              Unmanned aerial systems for perimeter security, infrastructure monitoring and rapid response, engineered
              for the conditions we work in.
            </p>
            <div className="tiles">
              <a className="tile-btn" href="#overwatch">
                Explore the platforms <Arrow />
              </a>
              <a className="tile-btn accent" href={ROUTES.dossier}>
                Request the dossier <Arrow />
              </a>
            </div>
          </div>
        </section>

        <section className="system" aria-label="Overview">
          <div className="chead reveal">
            <span className="mono">Two aircraft, one system</span>
            <h2>One watches for hours from above. The other reaches the scene in minutes.</h2>
            <p>Both are designed to be built, flown and repaired here.</p>
          </div>
        </section>

        <section id="overwatch" className="platform" aria-labelledby="ow">
          <div className="txt reveal">
            <span className="mono mark accent">Platform 01 · Overwatch</span>
            <h2 id="ow">
              Hours aloft.
              <br />
              No runway.
            </h2>
            <p>
              A vertical take-off aircraft that lifts off like a drone, then cruises on long, solar-skinned wings to
              watch over estates, pipelines and borders.
            </p>
            <Figures
              items={[
                { value: '3.5h', label: 'Endurance target' },
                { value: '2.15m', label: 'Wingspan' },
                { value: '0m', label: 'Runway needed' },
              ]}
            />
          </div>
          <div className="stage">
            <ModelViewer
              src="/models/overwatch.glb"
              poster={overwatchSide}
              posterAlt="Overwatch VTOL prototype, 3D render"
              label="Overwatch VTOL, 3D model you can rotate"
              azimuth={40}
              elevation={22}
              distance={2.4}
            />
          </div>
        </section>

        <PartsTour
          id="overwatch-parts"
          label="Overwatch, part by part"
          heading="Built to stay up and keep looking."
          parts={overwatchParts}
        />

        <section id="response" className="platform light rev" aria-labelledby="rs">
          <div className="txt reveal">
            <span className="mono mark accent">Platform 02 · Response</span>
            <h2 id="rs">
              First on
              <br />
              the scene.
            </h2>
            <p>
              A compact, fast quadcopter that carries up to a kilogram straight to where it is needed, guided by what
              Overwatch sees.
            </p>
            <Figures
              items={[
                { value: '110', label: 'km/h with payload' },
                { value: '1kg', label: 'Payload' },
                { value: '450', label: 'mm frame' },
              ]}
            />
          </div>
          <div className="stage">
            <ModelViewer
              src="/models/response.glb"
              poster={responseFront}
              posterAlt="Rapid Response Quad prototype, 3D render"
              label="Rapid Response Quad, 3D model you can rotate"
              azimuth={30}
              elevation={16}
              distance={3.4}
              rimColor="#ffffff"
            />
          </div>
        </section>

        <PartsTour
          id="response-parts"
          label="Response, part by part"
          heading="Simple parts, easy to reach."
          parts={responseParts}
          light
        />

        <section id="built" className="built" aria-labelledby="built-title">
          <h2 id="built-title" className="h-l reveal">
            Engineered for the ground we stand on.
          </h2>
          <div className="built-cards">
            <figure className="reveal">
              <img src={lab} alt="Engineers working on hardware in the Aoni lab" loading="lazy" />
              <figcaption>
                <span className="mono">01 · Materials</span>
                <b>Built from local materials</b>
                <span>Foam-core, fibreglass and glass-epoxy airframes, repairable in the field.</span>
              </figcaption>
            </figure>
            <figure className="reveal">
              <img src={overwatchLift} alt="Lift motor and propeller, 3D render" loading="lazy" />
              <figcaption>
                <span className="mono">02 · Noise</span>
                <b>Quiet by design</b>
                <span>Large, slow-turning propellers keep noise low.</span>
              </figcaption>
            </figure>
            <figure className="reveal">
              <img src={overwatchWing} alt="Solar cells on the wing, 3D render" loading="lazy" />
              <figcaption>
                <span className="mono">03 · Power</span>
                <b>Sun-assisted endurance</b>
                <span>Solar cells across the wing extend every flight.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="closing" aria-labelledby="cta-title">
          <div className="reveal">
            <span className="mono mark accent">For investors and partners</span>
            <h2 id="cta-title">See what we are building.</h2>
            <p>
              The full technical dossier, fleet concept and unit economics are shared with verified investors and
              partners.
            </p>
            <div className="tiles">
              <a className="tile-btn accent" href={ROUTES.dossier}>
                Request the dossier <Arrow />
              </a>
              <a className="tile-btn" href={`${ROUTES.dossier}#request`}>
                Book a demo <Arrow />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
