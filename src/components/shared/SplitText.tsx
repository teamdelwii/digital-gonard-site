import { createElement, Fragment } from 'react'

type Props = {
  text: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div'
  className?: string
  reveal?: number
  /** Words to highlight with the accent colour. */
  accent?: string[]
}

/** Splits text into masked words so headlines rise word-by-word. */
export const SplitText = ({ text, as = 'h2', className, reveal = 2, accent = [] }: Props) =>
  createElement(
    as,
    { className, 'data-reveal': reveal, 'aria-label': text },
    text.split(' ').map((word, i) => (
      <Fragment key={i}>
        <span className="w-mask" aria-hidden="true">
          <span className={'w' + (accent.includes(word.replace(/[.,]/g, '')) ? ' accent' : '')}>{word}</span>
        </span>{' '}
      </Fragment>
    )),
  )
