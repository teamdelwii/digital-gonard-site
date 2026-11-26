import type { PortfolioItem } from '../../config/portfolioConfig'

/** Designed stand-in shown until a real video/image path is set in portfolioConfig.ts. */
export const Placeholder = ({ item, large = false }: { item: PortfolioItem; large?: boolean }) => (
  <div className={'ph' + (large ? ' ph--large' : '')} style={{ ['--tint' as string]: item.tint || '#1a1a1a' }}>
    <div className="ph__light" />
    <div className="ph__grain" />
    <div className="ph__frame">
      <span className="ph__corner tl" />
      <span className="ph__corner tr" />
      <span className="ph__corner bl" />
      <span className="ph__corner br" />
    </div>
    <div className="ph__label">
      <span>{item.label}</span>
      <small>Your video goes here</small>
    </div>
  </div>
)
