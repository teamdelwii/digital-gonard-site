import { MouseEvent } from 'react'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig, whatsappLink } from '../../config/contactConfig'
import { scrollToTarget } from '../../lib/useSmoothScroll'

export const Footer = () => {
  const internal = (target: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToTarget(target)
  }
  const links = [
    { label: 'Gonda Streets', href: '#gonda-streets', onClick: internal('#gonda-streets') },
    { label: 'Digital Gonard', href: '#digital-gonard', onClick: internal('#digital-gonard') },
    { label: 'Delwii', href: contactConfig.delwiiWebsite, external: true },
    { label: 'Instagram', href: contactConfig.instagram.digitalGonard, external: true },
    { label: 'Contact Us', href: whatsappLink(contactConfig.messages.general), external: true },
    { label: 'Privacy Policy', href: contactConfig.privacyPolicy },
  ]
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div>
            <p className="footer__name">{siteConfig.name}</p>
            <p className="footer__tag">{siteConfig.tagline}.</p>
            <p className="footer__loc">{contactConfig.location}</p>
          </div>
          <nav className="footer__links" aria-label="Footer">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={l.onClick}
                {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="footer__giant" aria-hidden="true">GONARD</div>
        <div className="footer__bottom">
          <span>{siteConfig.footer.copyright}</span>
          <a className="footer__osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            MAP DATA © OPENSTREETMAP CONTRIBUTORS
          </a>
          <span>{siteConfig.manifesto}</span>
        </div>
      </div>
    </footer>
  )
}
