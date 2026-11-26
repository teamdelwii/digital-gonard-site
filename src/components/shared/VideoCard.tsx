import { asset } from '../../lib/asset'
import { useEffect, useRef, useState } from 'react'
import type { PortfolioItem } from '../../config/portfolioConfig'
import { isMobile } from '../../lib/env'
import { Placeholder } from './Placeholder'
import { useVideoModal } from './VideoModal'

type Props = { item: PortfolioItem; ratio?: '9/16' | '16/9'; kind?: 'video' | 'image'; meta?: string; reveal?: number }

/**
 * Portfolio tile: lazy-loads its video only when near the viewport, autoplays muted + looped
 * while visible and pauses when it leaves. Falls back to the designed placeholder.
 */
export const VideoCard = ({ item, ratio = '9/16', kind = 'video', meta, reveal = 4 }: Props) => {
  const ref = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [near, setNear] = useState(false)
  const [failed, setFailed] = useState(false)
  const { open } = useVideoModal()
  const hasMedia = !!item.src && !failed
  const src = isMobile() && item.srcMobile ? item.srcMobile : item.src

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true)
        const v = videoRef.current
        if (!v) return
        if (e.intersectionRatio > 0.35) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: [0, 0.35, 0.6] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [hasMedia, near])

  return (
    <button
      ref={ref}
      className={`vcard ${ratio === '9/16' ? 'vcard--vertical' : 'vcard--wide'}`}
      onClick={() => open(item, ratio)}
      data-reveal={reveal}
      aria-label={`Open ${item.title}`}
    >
      <div className="vcard__media">
        {hasMedia && kind === 'video' && near ? (
          <video
            ref={videoRef}
            src={asset(src)}
            poster={asset(item.poster) || undefined}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            onError={() => setFailed(true)}
          />
        ) : hasMedia && kind === 'image' ? (
          <img src={asset(item.src)} alt={item.title} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        ) : (
          <Placeholder item={item} />
        )}
        <span className="vcard__play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14">
            <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
          </svg>
        </span>
      </div>
      <div className="vcard__meta">
        <span className="vcard__label">{item.label}</span>
        <span className="vcard__title">{item.title}</span>
        <span className="vcard__views">{meta ?? (item.views || 'Views —')}</span>
      </div>
    </button>
  )
}
