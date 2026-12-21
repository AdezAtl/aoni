import { JUT_TRADES, JUT_WAITLIST_URL } from '../lib/contact'
import './Jut.css'

export function Jut() {
  return (
    <section className="band light flush-top" aria-labelledby="jut-title">
      <div className="wrap jut">
        <div className="copy reveal">
          <p className="eyebrow">First product</p>
          <h2 id="jut-title" className="display d-l">
            JUT connects people with skilled artisans they can trust.
          </h2>
          <p className="lead">
            Finding a reliable electrician, plumber or mechanic shouldn't depend on luck. JUT matches clients with
            verified tradespeople, starting with an early launch cohort.
          </p>
          <div className="btns">
            <a className="pill pill-dark" href={JUT_WAITLIST_URL} rel="noopener">
              Join the waitlist →
            </a>
          </div>
        </div>
        <div className="card reveal">
          <div>
            <p className="eyebrow">Trades in the first cohort</p>
            <ul className="trades">
              {JUT_TRADES.map((trade) => (
                <li key={trade}>{trade}</li>
              ))}
            </ul>
          </div>
          <p className="who">For artisans, clients, and contractors or facility managers.</p>
        </div>
      </div>
    </section>
  )
}
