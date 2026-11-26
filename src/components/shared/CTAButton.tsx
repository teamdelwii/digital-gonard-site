import { MouseEvent, ReactNode, useRef } from 'react'
import { scrollToTarget } from '../../lib/useSmoothScroll'

type Props = {
  href: string
  children: ReactNode
  variant?: 'solid' | 'ghost'
  className?: string
  reveal?: number
}

/** Magnetic pill button. External links open in a new tab, '#ids' smooth-scroll. */
export const CTAButton = ({ href, children, variant = 'solid', className = '', reveal }: Props) => {
  const ref = useRef<HTMLAnchorElement>(null)
  const external = /^https?:/.test(href)

  const onMove = (e: MouseEvent) => {
    const el = ref.current
    if (!el || window.matchMedia('(pointer: coarse)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left - r.width / 2) * 0.18
    const y = (e.clientY - r.top - r.height / 2) * 0.3
    el.style.setProperty('--mx', `${x}px`)
    el.style.setProperty('--my', `${y}px`)
  }
  const onLeave = () => {
    ref.current?.style.setProperty('--mx', '0px')
    ref.current?.style.setProperty('--my', '0px')
  }
  const onClick = (e: MouseEvent) => {
    if (href.startsWith('#') && href.length > 1) {
      e.preventDefault()
      scrollToTarget(href)
    }
  }

  return (
    <span className="cta-wrap" data-reveal={reveal}>
      <a
        ref={ref}
        href={href}
        className={`cta cta--${variant} ${className}`}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <span className="cta__label">{children}</span>
        <span className="cta__arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M7 17L17 7M17 7H9M17 7v8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </a>
    </span>
  )
}
