import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './env'
import { registerStageAnchors, scrollState, updateStage } from './scrollState'

gsap.registerPlugin(ScrollTrigger)

let lenisRef: Lenis | null = null

/** Smooth-scroll to a selector (used by nav + CTAs). */
export const scrollToTarget = (target: string) => {
  const el = document.querySelector(target) as HTMLElement | null
  if (!el) return
  if (lenisRef) {
    lenisRef.start()
    lenisRef.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4), force: true })
  }
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

/** Freeze smooth scrolling while an overlay (modal / menu) is open. */
export const lockScroll = (locked: boolean) => {
  if (locked) lenisRef?.stop()
  else lenisRef?.start()
}

export const useSmoothScroll = () => {
  useEffect(() => {
    registerStageAnchors()
    const reduced = prefersReducedMotion()
    let lenis: Lenis | null = null
    let lastY = window.scrollY

    const onScroll = () => {
      updateStage()
      scrollState.velocity = window.scrollY - lastY
      lastY = window.scrollY
      const p = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4))
    }

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
      lenisRef = lenis
      lenis.on('scroll', () => {
        ScrollTrigger.update()
        onScroll()
      })
      const tick = (time: number) => lenis!.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      const cleanupTick = () => gsap.ticker.remove(tick)
      const onResize = () => {
        registerStageAnchors()
        onScroll()
      }
      window.addEventListener('resize', onResize)
      onScroll()
      return () => {
        cleanupTick()
        window.removeEventListener('resize', onResize)
        lenis?.destroy()
        lenisRef = null
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
}
