import jutPhones from '../assets/jut-phones.jpg'
import responseFrame from '../assets/security/response-frame.webp'
import { JUT_WAITLIST_URL, ROUTES } from '../lib/contact'
import './Products.css'

export function Products() {
  return (
    <section id="products" className="products" aria-labelledby="products-title">
      <div className="head reveal">
        <h2 id="products-title" className="h-l">
          Products
        </h2>
        <span className="mono">02 in development</span>
      </div>
      <div className="product-cards">
        <a className="product reveal" href={JUT_WAITLIST_URL} rel="noopener">
          <div className="media">
            <img src={jutPhones} alt="The JUT app on phones" loading="lazy" />
          </div>
          <div className="body">
            <span className="mono">JUT · Technology</span>
            <h3>Skilled artisans you can trust, matched to the job.</h3>
            <span className="go">Join the waitlist</span>
          </div>
        </a>
        <a className="product dark reveal" href={ROUTES.drones}>
          <div className="media">
            <img src={responseFrame} alt="Response quadcopter prototype, 3D render" loading="lazy" />
          </div>
          <div className="body">
            <span className="mono">Aoni Security · Hardware</span>
            <h3>Two aircraft, one system: Overwatch and Response.</h3>
            <span className="go">Explore the drones</span>
          </div>
        </a>
      </div>
    </section>
  )
}
