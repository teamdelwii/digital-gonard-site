import { asset } from '../../lib/asset'
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import type { PortfolioItem } from '../../config/portfolioConfig'
import { Placeholder } from './Placeholder'
import { lockScroll } from '../../lib/useSmoothScroll'

type Ratio = '9/16' | '16/9'
type Ctx = { open: (item: PortfolioItem, ratio: Ratio) => void }
const ModalCtx = createContext<Ctx>({ open: () => {} })
export const useVideoModal = () => useContext(ModalCtx)

const isImage = (src: string) => /\.(webp|avif|jpe?g|png|gif)$/i.test(src)

export const VideoModalProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<{ item: PortfolioItem; ratio: Ratio } | null>(null)
  const open = useCallback((item: PortfolioItem, ratio: Ratio) => setState({ item, ratio }), [])
  const close = () => setState(null)

  useEffect(() => {
    if (!state) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('modal-open')
    lockScroll(true)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('modal-open')
      lockScroll(false)
    }
  }, [state])

  return (
    <ModalCtx.Provider value={{ open }}>
      {children}
      {state && (
        <div className="vmodal" role="dialog" aria-modal="true" aria-label={state.item.title} onClick={close} data-lenis-prevent>
          <div className={`vmodal__frame ${state.ratio === '9/16' ? 'is-vertical' : 'is-wide'}`} onClick={(e) => e.stopPropagation()}>
            {state.item.src && !isImage(state.item.src) ? (
              <video src={asset(state.item.src)} poster={asset(state.item.poster) || undefined} controls autoPlay playsInline />
            ) : state.item.src ? (
              <img src={asset(state.item.src)} alt={state.item.title} />
            ) : (
              <Placeholder item={state.item} large />
            )}
          </div>
          <div className="vmodal__meta" onClick={(e) => e.stopPropagation()}>
            <span className="eyebrow">{state.item.label}</span>
            <span>{state.item.title}</span>
          </div>
          <button className="vmodal__close" onClick={close} aria-label="Close">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
    </ModalCtx.Provider>
  )
}
