import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig, whatsappLink } from '../../config/contactConfig'
import { useReveal } from '../../lib/useReveal'
import { prefersReducedMotion } from '../../lib/env'
import { SplitText } from '../shared/SplitText'
import { CTAButton } from '../shared/CTAButton'

export const Membership = () => {
  const ref = useRef<HTMLElement>(null)
  const m = siteConfig.membership
  const b = siteConfig.brands
  useReveal(ref)

  useLayoutEffect(() => {
    const el = ref.current!
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        el.querySelector('.merge')!.classList.add('is-merged')
        return
      }
      // Three brand symbols drift together and fuse into one membership mark.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.merge-wrap',
          start: 'top 65%',
          end: 'center 45%',
          scrub: 0.8,
          onUpdate: (st) => el.querySelector('.merge')!.classList.toggle('is-merged', st.progress > 0.9),
        },
      })
      tl.fromTo('.merge__sym', { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }, 0)
        .fromTo('.merge__sym--0', { xPercent: -150, rotate: -30 }, { xPercent: 0, rotate: 0, ease: 'power3.inOut' }, 0)
        .fromTo('.merge__sym--1', { yPercent: 40, scale: 0.7 }, { yPercent: 0, scale: 1, ease: 'power3.inOut' }, 0)
        .fromTo('.merge__sym--2', { xPercent: 150, rotate: 30 }, { xPercent: 0, rotate: 0, ease: 'power3.inOut' }, 0)

      // Diagram line draws as you read it.
      gsap.fromTo('.flow__line i', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.flow', start: 'top 75%', end: 'bottom 60%', scrub: true },
      })
      gsap.utils.toArray<HTMLElement>('.flow__step').forEach((s) => {
        gsap.from(s, { opacity: 0.15, scrollTrigger: { trigger: s, start: 'top 72%', end: 'top 55%', scrub: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="membership" ref={ref} className="section membership" data-stage="5">
      <div className="container membership__intro" data-reveal-group>
        <span className="eyebrow center" data-reveal="1">{m.eyebrow}</span>
        <h2 className="membership__title" aria-label={m.title.join(' ')}>
          {m.title.map((line) => (
            <SplitText key={line} as="span" className="membership__line" text={line} />
          ))}
        </h2>
        <p className="statement center" data-reveal="3">{m.statement}</p>
        <p className="body center" data-reveal="3">{m.description}</p>
      </div>

      <div className="merge-wrap" aria-hidden="true">
        <div className="merge">
          {[b.gondaStreets, b.digitalGonard, b.delwii].map((x, i) => (
            <span className={`merge__sym merge__sym--${i}`} key={x.name}>
              <i>{x.monogram}</i>
            </span>
          ))}
          <span className="merge__core">GBM</span>
        </div>
      </div>

      <div className="container" data-reveal-group>
        <span className="eyebrow" data-reveal="1">Membership includes</span>
        <div className="includes">
          {m.includes.map((inc) => (
            <div className="includes__col" key={inc.brand} data-reveal="3">
              <h3>{inc.brand}</h3>
              <ul>
                {inc.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="container flow" aria-label="How the membership works">
        <div className="flow__line" aria-hidden="true"><i /></div>
        {m.flow.map((step, i) => (
          <div className={`flow__step ${i === m.flow.length - 1 ? 'is-final' : ''}`} key={step}>
            <span className="flow__dot" />
            <span className="flow__text">{step}</span>
            {i < m.flow.length - 1 && <span className="flow__arrow" aria-hidden="true">↓</span>}
          </div>
        ))}
      </div>

      <div className="container membership__cta" data-reveal-group>
        <CTAButton href={whatsappLink(contactConfig.messages.membership)} reveal={4} className="cta--xl">
          {m.cta}
        </CTAButton>
        <p className="body center" data-reveal="4">{m.ctaSub}</p>
      </div>
    </section>
  )
}
