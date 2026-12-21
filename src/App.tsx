import { useEffect } from 'react'
import { Intro } from './components/Intro'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { Standards } from './components/Standards'
import { Process } from './components/Process'
import { SecurityTeaser } from './components/SecurityTeaser'
import { Features } from './components/Features'
import { Snapshot } from './components/Snapshot'
import { Products } from './components/Products'
import { Focus } from './components/Focus'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { ROUTES } from './lib/contact'
import { useReveal } from './lib/useReveal'
import { startFx } from './lib/fx'

const links = [
  { label: 'What we do', href: '#about' },
  { label: 'How we build', href: '#process' },
  { label: 'Security', href: ROUTES.drones },
  { label: 'Products', href: '#products' },
]

function App() {
  useReveal()
  useEffect(() => startFx(), [])
  return (
    <>
      <Intro />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navbar links={links} cta={{ label: 'Contact', href: '#contact' }} />
      <main id="main">
        <Hero />
        <Standards />
        <Process />
        <SecurityTeaser />
        <Features />
        <Snapshot />
        <Products />
        <Focus />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default App
