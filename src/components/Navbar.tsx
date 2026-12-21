import { useEffect, useState } from 'react'
import logoLight from '../assets/logo-light.png'
import './Navbar.css'

export type NavLink = { label: string; href: string }

type Props = {
  links: NavLink[]
  cta: NavLink
  brandHref?: string
  brandLabel?: string
  /** Shows "Security Systems" beside the logo on the drone sub-site. */
  securityBrand?: boolean
}

export function Navbar({
  links,
  cta,
  brandHref = '/',
  brandLabel = 'Aoni Ltd home',
  securityBrand = false,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const close = () => setMenuOpen(false)

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <a className="brand" href={brandHref} aria-label={brandLabel}>
        <img src={logoLight} alt="Aoni" width={77} height={22} />
        {securityBrand && (
          <span className="sub">
            Security
            <br />
            Systems
          </span>
        )}
      </a>
      <nav id="site-nav" className={`nav${menuOpen ? ' open' : ''}`} aria-label="Main">
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={close}>
            {link.label}
          </a>
        ))}
        <a className="cta" href={cta.href} onClick={close}>
          {cta.label}
        </a>
      </nav>
      <button
        type="button"
        className="menu-btn"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 8h18M3 16h18" />}
        </svg>
      </button>
    </header>
  )
}
