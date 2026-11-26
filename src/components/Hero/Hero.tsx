import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { siteConfig } from '../../config/siteConfig'
import { prefersReducedMotion } from '../../lib/env'
import { scrollToTarget } from '../../lib/useSmoothScroll'
import { Monogram } from '../shared/Monogram'

const Letters = ({ word }: { word: string }) => (
  <span className="hero__line" aria-hidden="true">
    {word.split('').map((ch, i) => (
      <span className="hero__char-mask" key={i}>
        <span className="hero__char">{ch}</span>
      </span>
    ))}
  </span>
)

/** Three linked lines branch out of Digital Gonard, one to each brand. */
const LINKS = [
  { brand: siteConfig.brands.gondaStreets, target: '#gonda-streets', x: 12, d: 'M500 0 C500 70 120 60 120 140' },
  { brand: siteConfig.brands.digitalGonard, target: '#digital-gonard', x: 50, d: 'M500 0 C500 60 500 80 500 140' },
  { brand: siteConfig.brands.delwii, target: '#delwii', x: 88, d: 'M500 0 C500 70 880 60 880 140' },
]

const BrandLinks = () => (
  <div className="hero__links">
    <svg className="hero__lines" viewBox="0 0 1000 140" preserveAspectRatio="none" aria-hidden="true">
      {LINKS.map((l) => (
        <g key={l.target}>
          <path className="hero__line-base" d={l.d} vectorEffect="non-scaling-stroke" pathLength={1} />
          <path className="hero__line-pulse" d={l.d} vectorEffect="non-scaling-stroke" pathLength={1} />
        </g>
      ))}
    </svg>
    <span className="hero__root" aria-hidden="true" />
    {LINKS.map((l) => (
      <a
        key={l.target}
        href={l.target}
        className="hero__node"
        style={{ left: `${l.x}%` }}
        onClick={(e) => {
          e.preventDefault()
          scrollToTarget(l.target)
        }}
      >
        <Monogram label={l.brand.monogram} logo={l.brand.logo} size={34} />
        <span>{l.brand.name}</span>
      </a>
    ))}
  </div>
)

/**
 * Hero: black → dust → a glowing point → the network grows (WebGL) → the name rises.
 * Text timing is synced with the WebGL intro (see EcosystemScene).
 */
export const Hero = () => {
  const ref = useRef<HTMLElement>(null)
  const [first, second] = siteConfig.name.split(' ')

  useLayoutEffect(() => {
    const el = ref.current!
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return
      const tl = gsap.timeline({ delay: 2.5, defaults: { ease: 'expo.out' } })
      tl.from('.hero__char', { yPercent: 120, rotateX: -70, opacity: 0, duration: 1.6, stagger: 0.045 })
        .from('.hero__micro', { opacity: 0, y: 14, letterSpacing: '0.6em', duration: 1.6 }, '-=1.0')
        .from('.hero__rule', { scaleX: 0, duration: 1.4 }, '<')
        .from('.hero__root', { scale: 0, opacity: 0, duration: 0.6, ease: 'back.out(3)' }, '-=1.0')
        .fromTo('.hero__line-base', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, stagger: 0.18, ease: 'power3.inOut' }, '-=0.3')
        .from('.hero__node', { opacity: 0, y: 14, scale: 0.9, duration: 0.9, stagger: 0.18 }, '-=0.9')
        .from('.hero__meta > *', { opacity: 0, y: 10, duration: 1, stagger: 0.1 }, '-=1.0')
        .from('.scroll-hint', { opacity: 0, y: -10, duration: 1 }, '-=0.6')

      // Gentle exit as you scroll away: the name drifts back into the network.
      gsap.to('.hero__inner', {
        yPercent: -18,
        opacity: 0,
        scale: 0.94,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom 30%', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="home" ref={ref} className="hero" data-stage="0" aria-label={siteConfig.name}>
      <div className="hero__inner">
        <h1 className="hero__title" aria-label={siteConfig.name}>
          <Letters word={first} />
          <Letters word={second} />
        </h1>
        <span className="hero__rule" />
        <p className="hero__micro">{siteConfig.tagline}</p>
        <BrandLinks />
      </div>
      <div className="hero__meta">
        <span>Gonda, Uttar Pradesh</span>
        <span>27.13° N · 81.96° E</span>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <span className="scroll-hint__line" />
        <span>Scroll</span>
      </div>
    </section>
  )
}
