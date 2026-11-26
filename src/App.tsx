import { lazy, Suspense, useEffect, useState } from 'react'
import { hasWebGL, prefersReducedMotion } from './lib/env'
import { scrollState } from './lib/scrollState'
import { useSmoothScroll } from './lib/useSmoothScroll'
import { VideoModalProvider } from './components/shared/VideoModal'
import { Navigation } from './components/Navigation/Navigation'
import { Cursor } from './components/Navigation/Cursor'
import { Hero } from './components/Hero/Hero'
import { GondaStreets, LandmarkLabels } from './components/GondaStreets/GondaStreets'
import { DigitalGonard } from './components/DigitalGonard/DigitalGonard'
import { Delwii } from './components/Delwii/Delwii'
import { Advantages } from './components/Advantages/Advantages'
import { Pricing } from './components/Pricing/Pricing'
import { Membership } from './components/Membership/Membership'
import { Footer } from './components/Footer/Footer'

// three.js is only downloaded when WebGL is available.
const EcosystemScene = lazy(() => import('./components/ThreeDScenes/EcosystemScene'))

export default function App() {
  const [webgl] = useState(() => hasWebGL())
  useSmoothScroll()

  useEffect(() => {
    scrollState.introStart = performance.now()
    document.documentElement.classList.toggle('reduced-motion', prefersReducedMotion())
    const onMove = (e: PointerEvent) => {
      scrollState.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      scrollState.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <VideoModalProvider>
      <div className="stage-bg" aria-hidden="true">
        {webgl ? (
          <Suspense fallback={null}>
            <EcosystemScene />
          </Suspense>
        ) : (
          <div className="webgl-fallback" />
        )}
        <LandmarkLabels />
        <div className="vignette" />
        <div className="grain" />
      </div>
      <div className="scroll-progress" aria-hidden="true" />
      <Cursor />
      <Navigation />
      <main>
        <Hero />
        <GondaStreets />
        <DigitalGonard />
        <Delwii />
        <Advantages />
        <Pricing />
        <Membership />
      </main>
      <Footer />
    </VideoModalProvider>
  )
}
