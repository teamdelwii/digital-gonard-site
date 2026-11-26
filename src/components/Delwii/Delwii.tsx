import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { siteConfig } from '../../config/siteConfig'
import { contactConfig } from '../../config/contactConfig'
import { delwiiShowcase } from '../../config/portfolioConfig'
import { useReveal } from '../../lib/useReveal'
import { prefersReducedMotion } from '../../lib/env'
import { SplitText } from '../shared/SplitText'
import { CTAButton } from '../shared/CTAButton'
import { Monogram } from '../shared/Monogram'
import { VideoCard } from '../shared/VideoCard'

/** Mini website rendered inside the monitor / phone — a fictional client site. */
const MiniSite = ({ compact = false }: { compact?: boolean }) => (
  <div className={'minisite' + (compact ? ' minisite--compact' : '')}>
    <div className="minisite__nav">
      <b>YOUR BRAND</b>
      {!compact && (
        <span>
          <i />
          <i />
          <i />
        </span>
      )}
      <em />
    </div>
    <div className="minisite__hero">
      <small>EST. GONDA</small>
      <h4>Crafted for the city.</h4>
      <span className="minisite__btn">Shop now</span>
    </div>
    <div className="minisite__cards">
      <i />
      <i />
      <i />
    </div>
  </div>
)

const TRACKS = [
  { name: 'V3', label: 'Titles', clips: [[6, 14], [38, 12], [70, 16]] },
  { name: 'V2', label: 'Motion', clips: [[2, 22], [30, 20], [58, 26]] },
  { name: 'V1', label: 'Footage', clips: [[0, 18], [18, 24], [42, 20], [62, 22], [84, 16]] },
  { name: 'A1', label: 'Music', clips: [[0, 100]] },
  { name: 'A2', label: 'SFX', clips: [[12, 4], [35, 3], [52, 5], [76, 4]] },
] as const

export const Delwii = () => {
  const ref = useRef<HTMLElement>(null)
  const c = siteConfig.delwii
  const brand = siteConfig.brands.delwii
  useReveal(ref)

  useLayoutEffect(() => {
    const el = ref.current!
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      // Giant wordmark parallax
      gsap.fromTo('.delwii__giant', { yPercent: 30 }, {
        yPercent: -30, ease: 'none',
        scrollTrigger: { trigger: '.delwii__intro', start: 'top bottom', end: 'bottom top', scrub: true },
      })

      // Division A — monitor → layered pages → responsive phone
      const a = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: '.web__scroll', start: 'top top', end: 'bottom bottom', scrub: 0.9 },
      })
      a.fromTo('.monitor', { rotateX: 28, rotateY: -18, yPercent: 30, opacity: 0, scale: 0.86 }, { rotateX: 6, rotateY: -10, yPercent: 0, opacity: 1, scale: 1, duration: 0.25 }, 0)
        .from('.layer', { opacity: 0, z: -400, x: (i) => (i - 1) * 80, stagger: 0.05, duration: 0.2, ease: 'expo.out' }, 0.18)
        .to('.monitor .minisite', { yPercent: -28, duration: 0.3, ease: 'none' }, 0.3)
        .to('.monitor', { rotateY: 14, rotateX: 4, xPercent: -10, duration: 0.3 }, 0.45)
        .to('.layer', { x: (i) => (i - 1) * -60, y: -40, duration: 0.3 }, 0.45)
        .fromTo('.device-phone', { opacity: 0, xPercent: 60, rotateY: -40 }, { opacity: 1, xPercent: 0, rotateY: -12, duration: 0.25, ease: 'expo.out' }, 0.58)
        .to('.device-phone .minisite', { yPercent: -30, duration: 0.25, ease: 'none' }, 0.75)
      gsap.utils.toArray<HTMLElement>('.web .feature-list li').forEach((li, i, all) => {
        a.fromTo(li, { opacity: 0.25 }, { opacity: 1, duration: 0.05 }, 0.12 + (i / all.length) * 0.75)
      })

      // Division B — editing workspace, playhead scrubs with scroll
      const tc = { f: 0 }
      const tcEl = el.querySelector('.timecode')!
      const b = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: '.edit__scroll', start: 'top top', end: 'bottom bottom', scrub: 0.9 },
      })
      b.fromTo('.workspace', { rotateX: 38, yPercent: 24, opacity: 0, scale: 0.9 }, { rotateX: 16, yPercent: 0, opacity: 1, scale: 1, duration: 0.22 }, 0)
        .from('.clip', { scaleX: 0, transformOrigin: 'left center', stagger: 0.008, duration: 0.14, ease: 'expo.out' }, 0.1)
        .fromTo('.playhead', { left: '0%' }, { left: '100%', duration: 0.78, ease: 'none' }, 0.2)
        .fromTo(tc, { f: 0 }, {
          f: 2400, duration: 0.78, ease: 'none',
          onUpdate: () => {
            const f = Math.round(tc.f)
            const s = Math.floor(f / 24)
            const pad = (n: number) => String(n).padStart(2, '0')
            tcEl.textContent = `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f % 24)}`
          },
        }, 0.2)
        .to('.workspace', { rotateX: 6, rotateY: -6, duration: 0.6 }, 0.3)
        .fromTo('.frame', { opacity: 0, z: -500 }, { opacity: 1, z: 0, stagger: 0.07, duration: 0.2, ease: 'expo.out' }, 0.25)
        .to('.frame--1', { y: -120, duration: 0.5, ease: 'none' }, 0.45)
        .to('.frame--2', { y: -60, duration: 0.5, ease: 'none' }, 0.45)
        .to('.frame--3', { y: -180, duration: 0.5, ease: 'none' }, 0.45)
      gsap.utils.toArray<HTMLElement>('.edit .feature-list li').forEach((li, i, all) => {
        b.fromTo(li, { opacity: 0.25 }, { opacity: 1, duration: 0.05 }, 0.12 + (i / all.length) * 0.75)
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="delwii" ref={ref} className="section delwii" data-stage="3">
      <div className="delwii__intro container" data-reveal-group>
        <div className="delwii__giant" aria-hidden="true">DELWII</div>
        <div className="brand-tag" data-reveal="1">
          <Monogram label={brand.monogram} logo={brand.logo} size={36} />
          <span>{c.eyebrow}</span>
          <a className="brand-tag__site" href={contactConfig.delwiiWebsite} target="_blank" rel="noopener noreferrer">{c.site} ↗</a>
          <span className="brand-tag__index">03 / 03</span>
        </div>
        <SplitText as="h2" className="display" text={c.headline} accent={['IMAGINE']} />
        <p className="lead" data-reveal="3">{c.subheadline}</p>
        <p className="body" data-reveal="3">{c.description}</p>
      </div>

      {/* DIVISION A — WEB */}
      <div className="web web__scroll">
        <div className="division__sticky container">
          <div className="division__copy" data-reveal-group data-reveal-start="top 60%">
            <span className="eyebrow" data-reveal="1">{c.web.label}</span>
            <SplitText as="h3" className="title" text={c.web.headline} />
            <p className="body" data-reveal="3">{c.web.description}</p>
            <ul className="feature-list">
              {c.web.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
          <div className="division__visual devices">
            <div className="layer layer--0"><MiniSite /></div>
            <div className="layer layer--1"><MiniSite /></div>
            <div className="layer layer--2"><MiniSite /></div>
            <div className="monitor">
              <div className="monitor__screen"><MiniSite /></div>
              <div className="monitor__stand" />
            </div>
            <div className="device-phone">
              <div className="device-phone__screen"><MiniSite compact /></div>
            </div>
          </div>
        </div>
      </div>
      <div className="container mobile-features">
        <p className="body">{c.web.description}</p>
        <ul className="feature-list">{c.web.features.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>

      {/* DIVISION B — VIDEO */}
      <div className="edit edit__scroll">
        <div className="division__sticky container">
          <div className="division__copy" data-reveal-group data-reveal-start="top 60%">
            <span className="eyebrow" data-reveal="1">{c.video.label}</span>
            <SplitText as="h3" className="title" text={c.video.headline} accent={['STORY']} />
            <p className="body" data-reveal="3">{c.video.description}</p>
            <ul className="feature-list">
              {c.video.services.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
          <div className="division__visual studio">
            <div className="frame frame--1"><span>SC 01</span></div>
            <div className="frame frame--2"><span>SC 02</span></div>
            <div className="frame frame--3"><span>SC 03</span></div>
            <div className="workspace">
              <div className="workspace__viewer">
                <div className="viewer__image" />
                <span className="viewer__bars" />
                <span className="timecode">00:00:00:00</span>
                <span className="viewer__rec">● PREVIEW</span>
              </div>
              <div className="timeline">
                <div className="timeline__ruler">{Array.from({ length: 11 }, (_, i) => <span key={i}>{i * 10}s</span>)}</div>
                {TRACKS.map((t) => (
                  <div className={`track track--${t.name.toLowerCase()}`} key={t.name}>
                    <span className="track__name">{t.name} <small>{t.label}</small></span>
                    <div className="track__lane">
                      {t.clips.map(([x, w], i) => (
                        <span className="clip" key={i} style={{ left: `${x}%`, width: `${w}%` }} />
                      ))}
                    </div>
                  </div>
                ))}
                <div className="playhead-track"><span className="playhead" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mobile-features">
        <p className="body">{c.video.description}</p>
        <ul className="feature-list">{c.video.services.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>

      <div className="container delwii__showcase" data-reveal-group>
        <div className="section-head">
          <span className="eyebrow" data-reveal="1">Selected work — Delwii</span>
        </div>
        <div className="showcase">
          {delwiiShowcase.map((p) => (
            <VideoCard key={p.id} item={p} ratio="16/9" kind={p.kind} meta={p.category} />
          ))}
        </div>
        <div className="delwii__closing">
          <SplitText as="p" className="statement" text={c.closing} accent={['PERFORM']} />
          <CTAButton href={contactConfig.delwiiWebsite} reveal={4}>{c.cta}</CTAButton>
        </div>
      </div>
    </section>
  )
}
