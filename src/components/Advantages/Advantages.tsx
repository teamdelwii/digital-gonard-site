import { ReactElement, useRef } from 'react'
import { siteConfig } from '../../config/siteConfig'
import { useReveal } from '../../lib/useReveal'
import { SplitText } from '../shared/SplitText'
import { Monogram } from '../shared/Monogram'

const ICONS: Record<string, ReactElement> = {
  ecosystem: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><circle cx="12" cy="16" r="3" /></>,
  pin: <><path d="M12 21s-6-5.6-6-10.5A6 6 0 0 1 18 10.5C18 15.4 12 21 12 21z" /><circle cx="12" cy="10.5" r="2" /></>,
  identity: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 12h8M12 8v8" /></>,
  frame: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M10 9.5v5l4-2.5z" /></>,
  stack: <><path d="M12 4l8 4-8 4-8-4z" /><path d="M4 12l8 4 8-4M4 16l8 4 8-4" /></>,
  cycle: <><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4v4h-4" /></>,
}

export const Advantages = () => {
  const ref = useRef<HTMLElement>(null)
  const a = siteConfig.advantages
  const b = siteConfig.brands
  useReveal(ref)

  return (
    <section id="ecosystem" ref={ref} className="section adv" data-stage="4">
      <div className="adv__orbit container" data-reveal-group>
        <span className="eyebrow" data-reveal="1">The ecosystem</span>
        <SplitText as="h2" className="display display--md center" text={a.heading} accent={['ONE']} />
        <div className="adv__trio">
          {[b.gondaStreets, b.digitalGonard, b.delwii].map((x) => (
            <div className="adv__node" key={x.name} data-reveal="3">
              <Monogram label={x.monogram} logo={x.logo} size={40} />
              <b>{x.name}</b>
              <p>{x.short}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="container" data-reveal-group>
        <span className="eyebrow" data-reveal="1">Key advantages</span>
        <div className="adv__grid">
          {a.items.map((it, i) => (
            <article className="adv-card" key={it.title} data-reveal="3">
              <div className="adv-card__top">
                <span className="adv-card__num">{String(i + 1).padStart(2, '0')}</span>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[it.icon]}
                </svg>
              </div>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
