import { PointerEvent, useRef, useState } from 'react'
import { pricingConfig } from '../../config/pricingConfig'
import { siteConfig } from '../../config/siteConfig'
import { BRAND_WHATSAPP, contactConfig, whatsappLink } from '../../config/contactConfig'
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
  const [active, setActive] = useState(0)
  useReveal(ref)
  const group = pricingConfig.groups[active]
  const brand = brandFor(group.id)

  return (
    <section id="pricing" ref={ref} className="section pricing" data-stage="4" data-keep-camera>
      <div className="container" data-reveal-group>
        <div className="section-head center">
          <span className="eyebrow" data-reveal="1">Packages</span>
          <SplitText as="h2" className="title title--lg" text={pricingConfig.heading} />
          <p className="body" data-reveal="3">{pricingConfig.subheading}</p>
        </div>

        <div data-reveal="4">
          <div className="price-tabs" role="tablist" aria-label="Choose a team">
            {pricingConfig.groups.map((g, i) => {
              const b = brandFor(g.id)
              return (
                <button
                  key={g.id}
                  role="tab"
                  id={`tab-${g.id}`}
                  aria-selected={i === active}
                  aria-controls="price-panel"
                  className={'price-tab' + (i === active ? ' is-active' : '')}
                  onClick={() => setActive(i)}
                >
                  <Monogram label={b.monogram} logo={b.logo} size={28} />
                  <span>
                    <b>{g.brand}</b>
                    <small>{g.service}</small>
                  </span>
                </button>
              )
            })}
          </div>

          <div id="price-panel" role="tabpanel" aria-labelledby={`tab-${group.id}`} className="price-panel" key={group.id}>
            <div className={`plans plans--${group.plans.length}`}>
              {group.plans.map((p, i) => (
                <article
                  className={'plan' + (p.badge === 'MOST POPULAR' ? ' plan--featured' : '')}
                  key={p.name}
                  onPointerMove={tilt}
                  onPointerLeave={untilt}
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  <div className="plan__inner">
                    <div className="plan__head">
                      <Monogram label={brand.monogram} logo={brand.logo} size={34} />
                      {p.badge ? <span className="plan__badge">{p.badge}</span> : <span className="plan__num">0{i + 1}</span>}
                    </div>
                    <h3>{p.name}</h3>
                    <p className="plan__service">{p.tagline}</p>
                    <div className="plan__price">
                      {p.prefix && <small className="plan__prefix">{p.prefix}</small>}
                      <b>{p.price}</b>
                      <small>{p.period}</small>
                    </div>
                    <ul>
                      {p.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                    <a
                      className="plan__cta"
                      href={whatsappLink(contactConfig.messages.plan(`${group.brand} — ${p.name} (${p.price})`), BRAND_WHATSAPP[group.id])}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {pricingConfig.cta} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {group.extras && (
              <div className="price-extras">
                <h4>{group.extras.title}</h4>
                <ul>
                  {group.extras.items.map((x) => (
                    <li key={x.name}>
                      <span>
                        {x.name}
                        {x.note && <small>{x.note}</small>}
                      </span>
                      <b>{x.price}</b>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {group.notes && (
              <ul className="price-notes">
                {group.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
