import { MouseEvent, useEffect, useState } from 'react'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig, whatsappLink } from '../../config/contactConfig'
import { lockScroll, scrollToTarget } from '../../lib/useSmoothScroll'

export const Navigation = () => {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), document.documentElement.classList.contains('reduced-motion') ? 0 : 3600)
    const sections = siteConfig.nav.map((n) => document.querySelector(n.target)).filter(Boolean) as Element[]
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => {
      clearTimeout(t)
      io.disconnect()
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open)
    lockScroll(open)
  }, [open])

  const go = (e: MouseEvent, target: string) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(target)
  }

  return (
    <>
      <header className={`nav ${visible ? 'is-visible' : ''}`}>
        <a href="#home" className="nav__logo" onClick={(e) => go(e, '#home')} aria-label="Digital Gonard — home">
          <span className="nav__dot" />
          DIGITAL GONARD
        </a>
        <nav className="nav__links" aria-label="Primary">
          {siteConfig.nav.map((n) => (
            <a key={n.target} href={n.target} onClick={(e) => go(e, n.target)} className={active === n.target ? 'is-active' : ''}>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="nav__cta" href={whatsappLink(contactConfig.messages.general)} target="_blank" rel="noopener noreferrer">
          Contact
        </a>
        <button className={`nav__burger ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
          <span />
          <span />
        </button>
      </header>

      <div className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <nav>
          {siteConfig.nav.map((n, i) => (
            <a key={n.target} href={n.target} onClick={(e) => go(e, n.target)} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : '0s' }} tabIndex={open ? 0 : -1}>
              <small>0{i + 1}</small>
              {n.label}
            </a>
          ))}
        </nav>
        <a className="menu__contact" href={whatsappLink(contactConfig.messages.general)} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
          Contact us on WhatsApp ↗
        </a>
      </div>
    </>
  )
}
