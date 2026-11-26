import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollState } from '../../lib/scrollState'
import { isMobile, prefersReducedMotion } from '../../lib/env'
import {
  beamFrag, beamVert, buildingFrag, buildingVert, dustFrag, dustVert,
  glowFrag, glowVert, lineFrag, lineVert, nodeFrag, nodeVert, roadFrag, roadVert,
} from './shaders'
import { mapConfig, project } from '../../config/mapConfig'
import { buildSatellite } from './satellite'

/** Real road network of Gonda (OpenStreetMap, ODbL) pre-projected to scene units — see /public/models. */
const MAP_URL = import.meta.env.BASE_URL + 'models/gonda-roads.json'
type MapData = { major: number[]; minor: number[]; service: number[]; rail: number[] }

/** Deterministic PRNG so the city looks the same on every visit. */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const smooth = (x: number) => x * x * (3 - 2 * x)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const weight = (stage: number, k: number) => Math.max(0, 1 - Math.abs(stage - k))

/** Landmarks in scene space. */
const LANDMARKS = mapConfig.landmarks.map((l) => ({ name: l.name, pos: project(l.lat, l.lon) }))

/**
 * Camera tour over real Gonda while the Gonda Streets section scrolls.
 * Each waypoint: [target x, target z, height, distance, heading (rad)].
 * It visits every landmark in a shuffled order — swinging in low, circling it, then lifting off
 * to the next — so the city feels explored rather than panned.
 */
const TOUR: [number, number, number, number, number][] = (() => {
  const rand = rng(23)
  const order = LANDMARKS.map((_, i) => i).sort(() => rand() - 0.5)
  const cx = LANDMARKS.reduce((s, l) => s + l.pos[0], 0) / Math.max(1, LANDMARKS.length)
  const cz = LANDMARKS.reduce((s, l) => s + l.pos[1], 0) / Math.max(1, LANDMARKS.length)
  const pts: [number, number, number, number, number][] = [[cx, cz, 5.4, 6.2, 0]]
  let yaw = 0
  for (const i of order) {
    const [x, z] = LANDMARKS[i].pos
    yaw += 1.1 + rand() * 1.6 * (rand() > 0.5 ? 1 : -1)
    const low = 0.7 + rand() * 0.9
    pts.push([x, z, low, 1.5 + rand() * 0.8, yaw])
    pts.push([x, z, low + 0.4 + rand() * 0.8, 1.7 + rand() * 0.9, yaw + 1.0 + rand() * 0.8])
  }
  pts.push([cx, cz, 7.6, 7.2, yaw + 0.8])
  return pts
})()

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const t2 = t * t, t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

const tourAt = (l: number, portrait: boolean) => {
  const n = TOUR.length - 1
  const x = clamp01(l) * n
  const i = Math.min(n - 1, Math.floor(x))
  const t = smooth(x - i)
  const P = (k: number) => TOUR[Math.max(0, Math.min(n, k))]
  const v = [0, 1, 2, 3, 4].map((c) => catmull(P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c], t))
  const [tx, tz, h, d, yaw] = v
  const dist = d * (portrait ? 1.5 : 1)
  const height = h * (portrait ? 1.4 : 1)
  return {
    pos: new THREE.Vector3(tx + Math.sin(yaw) * dist, height, tz + Math.cos(yaw) * dist),
    target: new THREE.Vector3(tx, 0, tz),
  }
}

type Cam = { pos: THREE.Vector3; target: THREE.Vector3 }

/** Camera for each stage. `l` = progress through that stage's section, `portrait` widens framing. */
const cameraFor = (stage: number, l: number, portrait: boolean): Cam => {
  const z = portrait ? 1.7 : 1
  switch (stage) {
    case 0:
      return { pos: new THREE.Vector3(0, 2.4, 8.6 * z), target: new THREE.Vector3(0, 0.2, 0) }
    case 1:
      return tourAt(l, portrait)
    case 2:
      return { pos: new THREE.Vector3(0, -l * 1.2, 5.5 * (portrait ? 1.3 : 1)), target: new THREE.Vector3(0, -l * 1.2, -3) }
    case 3:
      return {
        pos: new THREE.Vector3(-3.5 + l * 7, 1.1, 4.2 * (portrait ? 1.4 : 1)),
        target: new THREE.Vector3(-2.2 + l * 7, 0, -1.2),
      }
    case 4:
      return { pos: new THREE.Vector3(0, 0.6 - l * 4.2, (portrait ? 12.5 : 9.2)), target: new THREE.Vector3(0, -l * 4.2, 0) }
    default:
      return { pos: new THREE.Vector3(0, 0.2, (portrait ? 10.5 : 7.4)), target: new THREE.Vector3(0, 0, 0) }
  }
}

/** Per-stage opacity of the network so foreground UI always reads first. */
const STAGE_ALPHA = [1, 1, 0.5, 0.55, 0.9, 1]

const Network = ({ mobile, reduced }: { mobile: boolean; reduced: boolean }) => {
  const W = mobile ? 11 : 17
  const H = mobile ? 9 : 11
  const { size, gl, camera } = useThree()
  const [map, setMap] = useState<MapData | null>(null)

  useEffect(() => {
    let alive = true
    fetch(MAP_URL)
      .then((r) => r.json())
      .then((d: MapData) => alive && setMap(d))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const data = useMemo(() => {
    const rand = rng(7)
    const n = W * H
    const grid = new Float32Array(n * 2)
    const rnd = new Float32Array(n * 3)
    const pin = new Float32Array(n)
    const mapPos = new Float32Array(n * 2)
    const hx = (W - 1) / 2
    const hy = (H - 1) / 2
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i
        grid[k * 2] = i
        grid[k * 2 + 1] = j
        const center = i === hx && j === hy
        const r = center ? [0.5, 0.5, 0.5] : [rand(), rand(), rand()]
        rnd.set(r, k * 3)
        // Fallback until the real map loads: a plain grid.
        mapPos[k * 2] = (i - hx) * 0.45
        mapPos[k * 2 + 1] = (j - hy) * 0.45
        if (!center && r[0] > 0.86 && Math.hypot((i - hx) / hx, (j - hy) / hy) < 0.95) pin[k] = 1
      }

    // Edges between grid neighbours. Vertex A is always the one nearer the centre so lines grow outward.
    const dist = (i: number, j: number) => Math.abs(i - hx) + Math.abs(j - hy)
    const edges: [number, number, number][] = []
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        if (i + 1 < W) edges.push([j * W + i, j * W + i + 1, 0])
        if (j + 1 < H) edges.push([j * W + i, (j + 1) * W + i, 1])
      }
    const ordered = edges.map(([p, q, dir]) =>
      dist(grid[p * 2], grid[p * 2 + 1]) > dist(grid[q * 2], grid[q * 2 + 1]) ? ([q, p, dir] as const) : ([p, q, dir] as const),
    )
    const m = ordered.length * 2
    const lGridA = new Float32Array(m * 2), lGridB = new Float32Array(m * 2)
    const lRandA = new Float32Array(m * 3), lRandB = new Float32Array(m * 3)
    const lMapA = new Float32Array(m * 2), lMapB = new Float32Array(m * 2)
    const lEnd = new Float32Array(m), lDir = new Float32Array(m)
    ordered.forEach(([a, b, dir], e) => {
      for (let v = 0; v < 2; v++) {
        const o = e * 2 + v
        lGridA.set([grid[a * 2], grid[a * 2 + 1]], o * 2)
        lGridB.set([grid[b * 2], grid[b * 2 + 1]], o * 2)
        lRandA.set(rnd.subarray(a * 3, a * 3 + 3), o * 3)
        lRandB.set(rnd.subarray(b * 3, b * 3 + 3), o * 3)
        lMapA.set(mapPos.subarray(a * 2, a * 2 + 2), o * 2)
        lMapB.set(mapPos.subarray(b * 2, b * 2 + 2), o * 2)
        lEnd[o] = v
        lDir[o] = dir
      }
    })

    const nodes = new THREE.BufferGeometry()
    nodes.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    nodes.setAttribute('aGrid', new THREE.BufferAttribute(grid, 2))
    nodes.setAttribute('aRand', new THREE.BufferAttribute(rnd, 3))
    nodes.setAttribute('aPin', new THREE.BufferAttribute(pin, 1))
    nodes.setAttribute('aMap', new THREE.BufferAttribute(mapPos, 2))

    const lines = new THREE.BufferGeometry()
    lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m * 3), 3))
    lines.setAttribute('aGridA', new THREE.BufferAttribute(lGridA, 2))
    lines.setAttribute('aGridB', new THREE.BufferAttribute(lGridB, 2))
    lines.setAttribute('aRandA', new THREE.BufferAttribute(lRandA, 3))
    lines.setAttribute('aRandB', new THREE.BufferAttribute(lRandB, 3))
    lines.setAttribute('aMapA', new THREE.BufferAttribute(lMapA, 2))
    lines.setAttribute('aMapB', new THREE.BufferAttribute(lMapB, 2))
    lines.setAttribute('aEnd', new THREE.BufferAttribute(lEnd, 1))
    lines.setAttribute('aDir', new THREE.BufferAttribute(lDir, 1))

    // Ambient dust.
    const dn = mobile ? 420 : 1100
    const dPos = new Float32Array(dn * 3), dRand = new Float32Array(dn * 3)
    for (let k = 0; k < dn; k++) {
      dPos.set([(rand() - 0.5) * 34, (rand() - 0.5) * 18, (rand() - 0.5) * 30 - 4], k * 3)
      dRand.set([rand(), rand(), rand()], k * 3)
    }
    const dust = new THREE.BufferGeometry()
    dust.setAttribute('position', new THREE.BufferAttribute(dPos, 3))
    dust.setAttribute('aRand', new THREE.BufferAttribute(dRand, 3))

    const glow = new THREE.BufferGeometry()
    glow.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.8, 0]), 3))

    return { n, nodes, lines, ordered, dust, glow }
  }, [W, H, mobile])

  /** Everything built from the real map: roads, street-aligned buildings, location beams, node landing spots. */
  const city = useMemo(() => {
    if (!map) return null
    const rand = rng(11)
    const classes: [number[], number][] = [[map.service, 0], [map.minor, 1], [map.major, 2], [map.rail, 3]]
    const keep = (arr: number[], cls: number) => (mobile && cls === 0 ? [] : arr)
    const total = classes.reduce((s, [a, c]) => s + keep(a, c).length / 4, 0)
    const pos = new Float32Array(total * 6), cls = new Float32Array(total * 2), dst = new Float32Array(total * 2)
    let o = 0
    for (const [arr0, c] of classes) {
      const arr = keep(arr0, c)
      for (let i = 0; i < arr.length; i += 4) {
        const [x1, z1, x2, z2] = [arr[i], arr[i + 1], arr[i + 2], arr[i + 3]]
        pos.set([x1, c === 3 ? 0.004 : 0, z1, x2, c === 3 ? 0.004 : 0, z2], o * 6)
        cls.set([c, c], o * 2)
        dst.set([Math.hypot(x1, z1), Math.hypot(x2, z2)], o * 2)
        o++
      }
    }
    const roads = new THREE.BufferGeometry()
    roads.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    roads.setAttribute('aClass', new THREE.BufferAttribute(cls, 1))
    roads.setAttribute('aDist', new THREE.BufferAttribute(dst, 1))

    // Buildings: boxes lining real streets, denser and taller near the centre.
    const want = mobile ? 420 : 1300
    const blocks: THREE.Matrix4[] = []
    const dummy = new THREE.Object3D()
    const streets = [...map.minor, ...map.major]
    for (let tries = 0; blocks.length < want && tries < want * 12; tries++) {
      const s = Math.floor(rand() * (streets.length / 4)) * 4
      const [x1, z1, x2, z2] = [streets[s], streets[s + 1], streets[s + 2], streets[s + 3]]
      const t = rand()
      const x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t
      const r = Math.hypot(x, z)
      if (r > 4.6 || rand() > Math.exp(-r * 0.55)) continue
      const len = Math.hypot(x2 - x1, z2 - z1) || 1
      const nx = -(z2 - z1) / len, nz = (x2 - x1) / len
      const side = rand() > 0.5 ? 1 : -1
      const off = 0.045 + rand() * 0.04
      const near = Math.exp(-r * 0.7)
      dummy.position.set(x + nx * off * side, 0, z + nz * off * side)
      dummy.rotation.set(0, Math.atan2(x2 - x1, z2 - z1), 0)
      dummy.scale.set(0.035 + rand() * 0.035, 0.03 + Math.pow(rand(), 2.4) * 0.42 * near + 0.02 * near, 0.04 + rand() * 0.05)
      dummy.updateMatrix()
      blocks.push(dummy.matrix.clone())
    }
    const box = new THREE.BoxGeometry(1, 1, 1)
    box.translate(0, 0.5, 0)

    // Main-road junction points near the centre: nodes land here and some get light beams.
    const junctions: [number, number][] = []
    for (let i = 0; i < map.major.length; i += 4) {
      const x = map.major[i], z = map.major[i + 1]
      if (Math.hypot(x, z) < 3.4) junctions.push([x, z])
    }
    for (let i = junctions.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[junctions[i], junctions[j]] = [junctions[j], junctions[i]]
    }
    // Light beams rise from every landmark.
    const beamSpots = LANDMARKS.map((l) => l.pos)
    const beamPos = new Float32Array(beamSpots.length * 6)
    const beamT = new Float32Array(beamSpots.length * 2)
    beamSpots.forEach(([x, z], k) => {
      beamPos.set([x, 0, z, x, 0.7, z], k * 6)
      beamT.set([0, 1], k * 2)
    })
    const beams = new THREE.BufferGeometry()
    beams.setAttribute('position', new THREE.BufferAttribute(beamPos, 3))
    beams.setAttribute('aT', new THREE.BufferAttribute(beamT, 1))

    return { roads, blocks, box, beams, junctions }
  }, [map, mobile])

  // Once the map is in, move every network node's "city" position onto a real junction.
  useEffect(() => {
    if (!city || !city.junctions.length) return
    const J = city.junctions
    const mapAttr = data.nodes.getAttribute('aMap') as THREE.BufferAttribute
    for (let k = 0; k < data.n; k++) mapAttr.setXY(k, J[k % J.length][0], J[k % J.length][1])
    mapAttr.needsUpdate = true
    const A = data.lines.getAttribute('aMapA') as THREE.BufferAttribute
    const B = data.lines.getAttribute('aMapB') as THREE.BufferAttribute
    data.ordered.forEach(([a, b], e) => {
      for (let v = 0; v < 2; v++) {
        A.setXY(e * 2 + v, mapAttr.getX(a), mapAttr.getY(a))
        B.setXY(e * 2 + v, mapAttr.getX(b), mapAttr.getY(b))
      }
    })
    A.needsUpdate = true
    B.needsUpdate = true
  }, [city, data])

  const uniforms = useMemo(
    () => ({
      uStage: { value: 0 },
      uTime: { value: 0 },
      uMobile: { value: mobile ? 1 : 0 },
      uSize: { value: new THREE.Vector2(W, H) },
      uGrow: { value: reduced ? 1 : 0 },
      uCity: { value: 0 },
      uMapReveal: { value: 0 },
      uSat: { value: 0 },
      uSatOn: { value: 0 },
      uMember: { value: 0 },
      uAlpha: { value: 1 },
      uIAlpha: { value: 1 },
      uJAlpha: { value: 1 },
      uPixel: { value: 1 },
      uGlow: { value: 0 },
    }),
    [W, H, mobile, reduced],
  )
  const dustUniforms = useMemo(() => ({ uTime: uniforms.uTime, uAlpha: { value: reduced ? 1 : 0 }, uPixel: uniforms.uPixel }), [uniforms, reduced])

  // Materials are built here (not as JSX props) so they share the exact uniform objects animated below.
  const mats = useMemo(() => {
    const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
    const m = (vertexShader: string, fragmentShader: string, u: Record<string, THREE.IUniform>, extra: object = add) => {
      const mat = new THREE.ShaderMaterial({ vertexShader, fragmentShader, ...extra })
      mat.uniforms = u
      return mat
    }
    return {
      dust: m(dustVert, dustFrag, dustUniforms),
      building: m(buildingVert, buildingFrag, uniforms, { transparent: true }),
      road: m(roadVert, roadFrag, uniforms),
      beam: m(beamVert, beamFrag, uniforms),
      line: m(lineVert, lineFrag, uniforms),
      node: m(nodeVert, nodeFrag, uniforms),
      glow: m(glowVert, glowFrag, uniforms),
    }
  }, [uniforms, dustUniforms])

  // Satellite ground (only when a Mapbox token is configured).
  const satReady = useRef(false)
  const satellite = useMemo(() => {
    if (!mapConfig.mapboxToken) return null
    uniforms.uSatOn.value = 1
    return buildSatellite(mapConfig.mapboxToken, uniforms, mobile, () => (satReady.current = true))
  }, [uniforms, mobile])
  useEffect(() => () => satellite?.dispose(), [satellite])

  // Landmark labels are DOM elements pinned to their 3D position every frame.
  const labelEls = useRef<HTMLElement[]>([])
  useEffect(() => {
    labelEls.current = Array.from(document.querySelectorAll<HTMLElement>('[data-landmark]'))
  }, [])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  const buildingsRef = useRef<THREE.InstancedMesh>(null)
  const camState = useRef({ pos: new THREE.Vector3(0, 2.4, 9), target: new THREE.Vector3(), mx: 0, my: 0 })
  const localByStage = useRef([0, 0, 0, 0, 0, 0])

  useLayoutEffect(() => {
    const mesh = buildingsRef.current
    if (!mesh || !city) return
    city.blocks.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.instanceMatrix.needsUpdate = true
  }, [city])

  useFrame((_, dt) => {
    const now = performance.now()
    const t = reduced ? 0 : uniforms.uTime.value + Math.min(dt, 0.05)
    uniforms.uTime.value = t
    uniforms.uPixel.value = gl.getPixelRatio() * Math.min(1.4, size.height / 850)

    // Intro: dust → glowing point → network grows outward.
    if (!reduced && scrollState.introStart > 0) {
      const e = (now - scrollState.introStart) / 1000
      dustUniforms.uAlpha.value = Math.min(1, e / 1.2)
      const g = Math.min(1, Math.max(0, (e - 1.1) / 2.8))
      uniforms.uGrow.value = 1 - Math.pow(1 - g, 2.2)
      uniforms.uGlow.value = Math.min(1, Math.max(0, (e - 0.5) / 0.6)) * (1 - Math.max(0, Math.min(1, (e - 3.6) / 1.5)) * 0.65)
    }

    const stage = scrollState.stage
    const si = Math.min(5, Math.floor(stage))
    localByStage.current[si] = scrollState.local
    uniforms.uStage.value = stage
    uniforms.uCity.value = smooth(clamp01(1 - Math.abs(stage - 1) * 1.6))
    // Real roads draw outward from the city centre as the section scrolls in (and keep spreading during the tour).
    uniforms.uMapReveal.value = smooth(clamp01((stage - 0.35) / 0.65)) * 0.55 + (si >= 1 ? smooth(clamp01(localByStage.current[1] * 2.5)) * 0.45 : 0)
    uniforms.uMember.value = smooth(clamp01(stage - 4))
    let alpha = 0
    for (let k = 0; k < 6; k++) alpha += weight(stage, k) * STAGE_ALPHA[k]
    uniforms.uAlpha.value = alpha
    // Over the real map the abstract links fade so only real roads remain.
    const onMap = weight(stage, 1)
    uniforms.uJAlpha.value = (1 - weight(stage, 3) * 0.85) * (1 - onMap * 0.92)
    uniforms.uIAlpha.value = (1 - weight(stage, 4) * 0.88) * (1 - onMap * 0.92)
    uniforms.uGlow.value *= 1 - Math.min(1, stage * 2)

    // Camera: blend the two neighbouring stage cameras, then add a little pointer parallax.
    const portrait = size.width / size.height < 0.9
    const a = cameraFor(si, localByStage.current[si], portrait)
    const b = cameraFor(Math.min(5, si + 1), si + 1 <= 5 ? localByStage.current[Math.min(5, si + 1)] : 0, portrait)
    const f = smooth(stage - si)
    const cs = camState.current
    const tp = a.pos.lerp(b.pos, f)
    const tt = a.target.lerp(b.target, f)
    const k = reduced ? 1 : 1 - Math.pow(0.004, Math.min(dt, 0.05))
    cs.pos.lerp(tp, k)
    cs.target.lerp(tt, k)
    if (!reduced && !mobile) {
      cs.mx += (scrollState.mouse.x - cs.mx) * 0.04
      cs.my += (scrollState.mouse.y - cs.my) * 0.04
    }
    const par = 1 - onMap * 0.6
    camera.position.set(cs.pos.x + cs.mx * 0.55 * par, cs.pos.y + cs.my * 0.35 * par, cs.pos.z)
    camera.lookAt(cs.target)
    if (satReady.current) uniforms.uSat.value += (1 - uniforms.uSat.value) * Math.min(1, dt * 1.5)

    // Pin landmark labels to the map.
    const cityW = uniforms.uCity.value
    camera.updateMatrixWorld()
    labelEls.current.forEach((el, i) => {
      const l = LANDMARKS[i]
      if (!l || cityW < 0.02) {
        el.style.opacity = '0'
        return
      }
      tmp.set(l.pos[0], 0.72, l.pos[1]).project(camera)
      const behind = tmp.z > 1
      const x = (tmp.x * 0.5 + 0.5) * size.width
      const y = (-tmp.y * 0.5 + 0.5) * size.height
      const inView = !behind && x > -100 && x < size.width + 100 && y > -60 && y < size.height + 60
      el.style.opacity = inView ? String(Math.min(1, cityW * 1.4)) : '0'
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`
    })
  })

  return (
    <>
      <points geometry={data.dust} material={mats.dust} frustumCulled={false} />
      {satellite && <primitive object={satellite.group} />}
      {city && (
        <>
          <lineSegments geometry={city.roads} material={mats.road} frustumCulled={false} />
          <instancedMesh key={city.blocks.length} ref={buildingsRef} args={[city.box, mats.building, city.blocks.length]} frustumCulled={false} />
          <lineSegments geometry={city.beams} material={mats.beam} frustumCulled={false} />
        </>
      )}
      <lineSegments geometry={data.lines} material={mats.line} frustumCulled={false} />
      <points geometry={data.nodes} material={mats.node} frustumCulled={false} />
      <points geometry={data.glow} material={mats.glow} frustumCulled={false} />
    </>
  )
}

/** The single fixed WebGL canvas behind the whole page. */
export default function EcosystemScene() {
  const mobile = isMobile()
  const reduced = prefersReducedMotion()
  return (
    <Canvas
      className="webgl"
      dpr={mobile ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: !mobile, alpha: false, powerPreference: 'high-performance' }}
      camera={{ fov: 42, near: 0.05, far: 80, position: [0, 2.4, 9] }}
      onCreated={({ gl }) => gl.setClearColor('#080808')}
    >
      <Network mobile={mobile} reduced={reduced} />
    </Canvas>
  )
}
