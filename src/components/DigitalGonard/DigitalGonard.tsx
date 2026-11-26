import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig, whatsappLink } from '../../config/contactConfig'
import { useReveal } from '../../lib/useReveal'
import { prefersReducedMotion } from '../../lib/env'
import { SplitText } from '../shared/SplitText'
import { CTAButton } from '../shared/CTAButton'
import { Monogram } from '../shared/Monogram'

/** "After" designs for the 12 profile tiles — a consistent, branded grid. */
const TILES: { kind: 'word' | 'reel' | 'shape' | 'quote' | 'offer'; text?: string; tone: 'lime' | 'bone' | 'ink' | 'moss' }[] = [
  { kind: 'word', text: 'NEW', tone: 'lime' },
  { kind: 'reel', tone: 'ink' },
  { kind: 'shape', tone: 'bone' },
  { kind: 'reel', tone: 'moss' },
  { kind: 'quote', text: '“Made in Gonda”', tone: 'ink' },
  { kind: 'offer', text: 'THIS WEEK', tone: 'lime' },
  { kind: 'shape', tone: 'moss' },
  { kind: 'word', text: 'OPEN', tone: 'bone' },
  { kind: 'reel', tone: 'ink' },
  { kind: 'offer', text: 'VISIT US', tone: 'ink' },
  { kind: 'reel', tone: 'lime' },
  { kind: 'shape', tone: 'ink' },
]

const Tile = ({ t, i }: { t: (typeof TILES)[number]; i: number }) => (
  <div className="tile" style={{ ['--i' as string]: i }}>
    <div className="tile__face tile__before" />
    <div className={`tile__face tile__after tone-${t.tone} kind-${t.kind}`}>
      {t.kind === 'word' && <b>{t.text}</b>}
      {t.kind === 'offer' && (
        <>
          <small>{t.text}</small>
          <b>OFFER</b>
        </>
      )}
      {t.kind === 'quote' && <em>{t.text}</em>}
      {t.kind === 'shape' && <span className="tile__orb" />}
      {t.kind === 'reel' && (
        <svg className="tile__reel" viewBox="0 0 24 24" width="14" height="14">
          <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
        </svg>
      )}
    </div>
  </div>
)

export const DigitalGonard = () => {
  const ref = useRef<HTMLElement>(null)
  const c = siteConfig.digitalGonard
  const brand = siteConfig.brands.digitalGonard
  useReveal(ref)

  useLayoutEffect(() => {
    const el = ref.current!
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.dg-list li')
      const setActive = (p: number) => {
        const idx = Math.min(items.length - 1, Math.floor(p * items.length * 0.999))
        items.forEach((li, i) => li.classList.toggle('is-active', i <= idx))
        el.querySelector('.dg-mobile-step')!.textContent = `${String(idx + 1).padStart(2, '0')} — ${c.services[idx]}`
      }
      if (reduced) {
        el.querySelector('.phone')!.classList.add('is-after')
        setActive(1)
        return
      }
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: '.dg__scroll',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.9,
          onUpdate: (st) => {
            setActive(st.progress)
            el.querySelector('.phone')!.classList.toggle('is-after', st.progress > 0.42)
            el.querySelector('.ba')!.classList.toggle('is-after', st.progress > 0.42)
          },
        },
      })
      tl.fromTo('.phone', { yPercent: 40, rotateY: -32, rotateX: 18, opacity: 0 }, { yPercent: 0, rotateY: -16, rotateX: 6, opacity: 1, duration: 0.18 }, 0)
        .from('.phone .tile', { opacity: 0, y: 18, stagger: 0.012, duration: 0.12 }, 0.12)
        .to('.phone', { rotateY: 14, rotateX: 4, duration: 0.3 }, 0.32)
        .fromTo('.float-card', { opacity: 0, z: -200, y: 60 }, { opacity: 1, z: 140, y: 0, stagger: 0.06, duration: 0.18, ease: 'expo.out' }, 0.52)
        .to('.phone', { rotateY: -8, rotateX: 2, yPercent: -4, duration: 0.38 }, 0.62)
        .to('.float-card--a', { y: -60, duration: 0.3, ease: 'none' }, 0.7)
        .to('.float-card--b', { y: 50, duration: 0.3, ease: 'none' }, 0.7)
        .to('.float-card--c', { y: -30, duration: 0.3, ease: 'none' }, 0.7)
    }, el)
    return () => ctx.revert()
  }, [c.services])

  return (
    <section id="digital-gonard" ref={ref} className="section dg" data-stage="2">
      <div className="container dg__intro" data-reveal-group>
        <div className="brand-tag" data-reveal="1">
          <Monogram label={brand.monogram} logo={brand.logo} size={36} />
          <span>{c.eyebrow}</span>
          <span className="brand-tag__index">02 / 03</span>
        </div>
        <SplitText as="h2" className="display display--md" text={c.headline} accent={['STRONGER']} />
        <p className="body body--wide" data-reveal="3">{c.description}</p>
      </div>

      <div className="dg__scroll">
        <div className="dg__sticky container">
          <div className="dg__left">
            <span className="eyebrow">What we do</span>
            <ol className="dg-list">
              {c.services.map((s, i) => (
                <li key={s}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {s}
                </li>
              ))}
            </ol>
            <div className="ba" aria-hidden="true">
              <span className="ba__before">Before</span>
              <span className="ba__track"><i /></span>
              <span className="ba__after">After</span>
            </div>
          </div>

          <div className="dg__right">
            <p className="dg-mobile-step" aria-hidden="true" />
            <div className="phone-stage">
              <div className="phone">
                <div className="phone__screen">
                  <div className="ig__bar">
                    <span>9:41</span>
                    <span className="ig__handle">{c.mockHandle}</span>
                    <span className="ig__icons">•••</span>
                  </div>
                  <div className="ig__profile">
                    <div className="ig__avatar"><span>{c.mockName.charAt(0)}</span></div>
                    <div className="ig__stats">
                      {['Posts', 'Followers', 'Following'].map((l) => (
                        <div key={l}><i /><small>{l}</small></div>
                      ))}
                    </div>
                  </div>
                  <div className="ig__bio">
                    <b>{c.mockName}</b>
                    <i style={{ width: '82%' }} />
                    <i style={{ width: '58%' }} />
                  </div>
                  <div className="ig__actions"><span>Follow</span><span>Message</span></div>
                  <div className="ig__highlights">
                    {['Menu', 'Offers', 'Reels', 'Visit', 'Team'].map((h) => (
                      <div key={h}><span /><small>{h}</small></div>
                    ))}
                  </div>
                  <div className="ig__grid">
                    {TILES.map((t, i) => <Tile key={i} t={t} i={i} />)}
                  </div>
                </div>
                <div className="phone__notch" />
              </div>

              <div className="float-card float-card--a">
                <small>Content calendar</small>
                <ul>
                  <li><b>Mon</b> Reel — shop tour</li>
                  <li><b>Wed</b> Carousel — offers</li>
                  <li><b>Fri</b> Story — behind the scenes</li>
                </ul>
              </div>
              <div className="float-card float-card--b">
                <span className="float-card__check">✓</span>
                <div>
                  <small>Reel ready</small>
                  <b>Edited · captioned · scheduled</b>
                </div>
              </div>
              <div className="float-card float-card--c">
                <small>Brand kit</small>
                <div className="swatches"><i /><i /><i /><i /></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container dg__outro" data-reveal-group>
        <SplitText as="p" className="statement" text={c.statement} accent={['IDENTITIES']} />
        <CTAButton href={whatsappLink(contactConfig.messages.growBusiness)} reveal={4}>
          {c.cta}
        </CTAButton>
      </div>
    </section>
  )
}
