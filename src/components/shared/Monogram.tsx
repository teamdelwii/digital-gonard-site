import { asset } from '../../lib/asset'
type Props = { label: string; logo?: string; size?: number; className?: string }

/** Brand mark: uses the configured logo file, else a crisp typographic monogram. */
export const Monogram = ({ label, logo, size = 44, className = '' }: Props) =>
  logo ? (
    <img src={asset(logo)} alt="" width={size} height={size} className={'monogram-img ' + className} />
  ) : (
    <span className={'monogram ' + className} style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden="true">
      {label}
    </span>
  )
