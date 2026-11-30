import { useEffect, useRef, useState } from 'react'
import type { PortfolioItem } from '../../config/portfolioConfig'
import { Placeholder } from './Placeholder'

/** Reel code from a URL like https://www.instagram.com/gonda_streets/reel/ABC123/ */
const reelCode = (url: string) => url.match(/\/(?:reel|p)\/([\w-]+)/)?.[1] ?? ''

/**
 * Instagram's official reel embed inside a 9:16 card. The iframe loads only when the card
 * is near the viewport, so the page stays light. Plays inside the card (tap to play).
 */
export const InstagramCard = ({ item, reveal = 4 }: { item: PortfolioItem; reveal?: number }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const code = reelCode(item.instagram!)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className="vcard vcard--vertical vcard--ig" data-reveal={reveal}>
      <div className="vcard__media">
        {!loaded && <Placeholder item={item} />}
        {near && code && (
          <iframe
            src={`https://www.instagram.com/reel/${code}/embed/`}
            title={`${item.title} — Instagram reel`}
            loading="lazy"
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            scrolling="no"
            onLoad={() => setLoaded(true)}
          />
        )}
      </div>
      <div className="vcard__meta">
        <span className="vcard__label">{item.label}</span>
        <span className="vcard__title">{item.title}</span>
        <a className="vcard__views vcard__ig-link" href={item.instagram} target="_blank" rel="noopener noreferrer">
          {item.views ? `${item.views} · ` : ''}Watch on Instagram ↗
        </a>
      </div>
    </div>
  )
}
