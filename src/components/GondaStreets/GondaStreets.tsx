import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig } from '../../config/contactConfig'
import { gondaStreetsReels } from '../../config/portfolioConfig'
import { useReveal } from '../../lib/useReveal'
import { prefersReducedMotion } from '../../lib/env'
import { SplitText } from '../shared/SplitText'
import { CTAButton } from '../shared/CTAButton'
import { VideoCard } from '../shared/VideoCard'
import { InstagramCard } from '../shared/InstagramCard'
import { Monogram } from '../shared/Monogram'
import { mapConfig } from '../../config/mapConfig'

/** Labels pinned to real landmarks; EcosystemScene positions them every frame. */
export const LandmarkLabels = () => (
  <div className="landmarks" aria-hidden="true">
    {mapConfig.landmarks.map((l) => (
      <span key={l.name} className="landmark" data-landmark>
        <b>{l.name}</b>
        <i />
      </span>
    ))}
  </div>
)

export const GondaStreets = () => {
  const ref = useRef<HTMLElement>(null)
  const c = siteConfig.gondaStreets
  const brand = siteConfig.brands.gondaStreets
  useReveal(ref)

  useLayoutEffect(() => {
    const el = ref.current!
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.streets__giant', { xPercent: 8 }, {
        xPercent: -28,
        ease: 'none',
        scrollTrigger: { trigger: '.streets__fly', start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="gonda-streets" ref={ref} className="section streets" data-stage="1">
      <div className="streets__fly">
        <div className="streets__sticky">
          <div className="streets__giant" aria-hidden="true">GONDA STREETS</div>
          <p className="map-credit">
            Real map of Gonda ·{' '}
            {mapConfig.mapboxToken && (
              <>
                <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noopener noreferrer">© Mapbox</a>{' '}
                <a href="https://www.maxar.com/" target="_blank" rel="noopener noreferrer">© Maxar</a>{' '}
              </>
            )}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
          </p>
          <div className="streets__copy container" data-reveal-group data-reveal-start="top 30%">
            <div className="brand-tag" data-reveal="1">
              <Monogram label={brand.monogram} logo={brand.logo} size={36} />
              <span>{c.eyebrow}</span>
              <span className="brand-tag__index">01 / 03</span>
            </div>
            <SplitText as="h2" className="display" text={c.headline} accent={['SEEN']} />
            <p className="lead" data-reveal="3">{c.subheadline}</p>
            <p className="body" data-reveal="3">{c.description}</p>
          </div>
        </div>
      </div>

      <div className="streets__portfolio container" data-reveal-group>
        <div className="section-head">
          <span className="eyebrow" data-reveal="1">Portfolio — Gonda Streets</span>
          <SplitText as="h3" className="title" text={c.portfolioTitle} />
        </div>
        <div className="reels">
          {gondaStreetsReels.map((r) => (
            r.instagram ? <InstagramCard key={r.id} item={r} /> : <VideoCard key={r.id} item={r} ratio="9/16" />
          ))}
        </div>
        <div className="center-cta">
          <CTAButton href={contactConfig.instagram.gondaStreets} reveal={4}>
            {c.cta}
          </CTAButton>
        </div>
      </div>
    </section>
  )
}
