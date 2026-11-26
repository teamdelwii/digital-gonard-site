/**
 * Shared mutable state read by the WebGL scene every frame (no React re-renders).
 * `stage` is a continuous value: 0 hero network → 1 city → 2 social feed → 3 studio timeline
 * → 4 ecosystem (three clusters) → 5 membership (one unified sphere).
 */
export const scrollState = {
  stage: 0,
  /** Progress (0..1) inside the section that currently owns the screen — used for camera dollies. */
  local: 0,
  /** Normalised pointer, -1..1 */
  mouse: { x: 0, y: 0 },
  /** Set to performance.now() when the hero intro should begin. */
  introStart: -1,
  /** Scroll velocity (px/frame), used for subtle motion blur-ish stretch. */
  velocity: 0,
}

type Anchor = { el: HTMLElement; stage: number }
let anchors: Anchor[] = []

export const registerStageAnchors = () => {
  anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]')).map((el) => ({
    el,
    stage: Number(el.dataset.stage),
  }))
}

/** Recompute stage from section positions. Each section blends in while its top travels from viewport bottom to top. */
export const updateStage = () => {
  const vh = window.innerHeight
  let stage = 0
  let local = 0
  for (const a of anchors) {
    const r = a.el.getBoundingClientRect()
    const enter = Math.min(1, Math.max(0, (vh - r.top) / vh))
    if (enter <= 0) break
    stage = stage + (a.stage - stage) * enter
    if (a.el.dataset.keepCamera !== undefined) continue
    const span = Math.max(1, r.height - vh)
    local = Math.min(1, Math.max(0, -r.top / span))
  }
  scrollState.stage = stage
  scrollState.local = local
}
