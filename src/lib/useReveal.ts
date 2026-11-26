import { RefObject, useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './env'

gsap.registerPlugin(ScrollTrigger)

/**
 * Cinematic reveal rhythm. Inside `root`, mark elements with data-reveal="1..4":
 *  1 = environment / visual, 2 = headline, 3 = supporting text, 4 = CTA / portfolio.
 * Each `[data-reveal-group]` (or the root itself) gets its own ScrollTrigger.
 * Headlines built with <SplitText> animate word-by-word from behind a mask.
 */
export const useReveal = (root: RefObject<HTMLElement | null>) => {
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      const groups = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal-group]'))
      const list = groups.length ? groups : [el]
      list.forEach((group) => {
        const items = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
          (n) => !groups.length || n.closest('[data-reveal-group]') === group,
        )
        if (!items.length) return
        if (reduced) {
          gsap.set(items, { opacity: 1, y: 0 })
          return
        }
        items.forEach((n) => {
          const words = n.querySelectorAll('.w')
          if (words.length) gsap.set(words, { yPercent: 115 })
          else gsap.set(n, { opacity: 0, y: 34 })
        })
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
        const counters: Record<string, number> = {}
        items.forEach((n) => {
          const order = Number(n.dataset.reveal || 1)
          const i = (counters[order] = (counters[order] ?? -1) + 1)
          const at = (order - 1) * 0.32 + i * 0.08
          const words = n.querySelectorAll('.w')
          if (words.length) tl.to(words, { yPercent: 0, duration: 1.25, stagger: 0.045 }, at)
          else tl.to(n, { opacity: 1, y: 0, duration: 1.1 }, at)
        })
        ScrollTrigger.create({
          trigger: group,
          start: group.dataset.revealStart || 'top 78%',
          once: true,
          onEnter: () => tl.play(),
        })
      })
    }, el)
    return () => ctx.revert()
  }, [root])
}
