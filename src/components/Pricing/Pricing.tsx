import { PointerEvent, useRef } from 'react'
import { pricingConfig } from '../../config/pricingConfig'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig, whatsappLink } from '../../config/contactConfig'
import { useReveal } from '../../lib/useReveal'
import { SplitText } from '../shared/SplitText'
import { Monogram } from '../shared/Monogram'

const brandFor = (id: string) =>
  id === 'gonda-streets' ? siteConfig.brands.gondaStreets : id === 'digital-gonard' ? siteConfig.brands.digitalGonard : siteConfig.brands.delwii

/** Subtle 3D tilt that follows the pointer (desktop only). */
const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.setProperty('--rx', `${-y * 7}deg`)
  el.style.setProperty('--ry', `${x * 9}deg`)
  el.style.setProperty('--gx', `${(x + 0.5) * 100}%`)
  el.style.setProperty('--gy', `${(y + 0.5) * 100}%`)
}
const untilt = (e: PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty('--rx', '0deg')
  e.currentTarget.style.setProperty('--ry', '0deg')
}

export const Pricing = () => {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)

  return (
    <section id="pricing" ref={ref} className="section pricing" data-stage="4" data-keep-camera>
      <div className="container" data-reveal-group>
        <div className="section-head center">
          <span className="eyebrow" data-reveal="1">Plans</span>
          <SplitText as="h2" className="title title--lg" text={pricingConfig.heading} />
          <p className="body" data-reveal="3">{pricingConfig.subheading}</p>
        </div>
        <div className="plans">
          {pricingConfig.plans.map((p, i) => {
            const brand = brandFor(p.id)
            return (
              <article className="plan" key={p.id} onPointerMove={tilt} onPointerLeave={untilt} data-reveal="4">
                <div className="plan__inner">
                  <div className="plan__head">
                    <Monogram label={brand.monogram} logo={brand.logo} size={40} />
                    <span className="plan__num">0{i + 1}</span>
                  </div>
                  <h3>{p.brand}</h3>
                  <p className="plan__service">{p.service}</p>
                  <div className="plan__price">
                    {p.price ? (
                      <>
                        <b>{p.price}</b>
                        <small>{p.period}</small>
                      </>
                    ) : (
                      <span className="plan__soon">{pricingConfig.comingSoonLabel}</span>
                    )}
                  </div>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  <a className="plan__cta" href={whatsappLink(contactConfig.messages.plan(p.brand))} target="_blank" rel="noopener noreferrer">
                    {p.cta} <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
