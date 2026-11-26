import * as THREE from 'three'
import { project } from '../../config/mapConfig'

/**
 * Satellite ground for real Gonda, built from Mapbox raster tiles at runtime
 * (tiles are requested live with your token — nothing is copied into the site).
 * Tiles are stitched into one canvas per detail level and draped on a plane at
 * their true coordinates, so roads, landmarks and imagery line up.
 */

const lon2x = (lon: number, z: number) => Math.floor(((lon + 180) / 360) * 2 ** z)
const lat2y = (lat: number, z: number) => {
  const r = (lat * Math.PI) / 180
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z)
}
const x2lon = (x: number, z: number) => (x / 2 ** z) * 360 - 180
const y2lat = (y: number, z: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI

type Bounds = { south: number; west: number; north: number; east: number }

export const satVert = /* glsl */ `
varying vec2 vUv;
varying float vDepth;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`

export const satFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uCity;
uniform float uSat;
uniform float uLayer;
varying vec2 vUv;
varying float vDepth;
void main(){
  vec4 tex = texture2D(uMap, vUv);
  // Cinematic grade: slightly darker and cooler so the lime UI and white type stay on top.
  vec3 c = tex.rgb;
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 0.82) * 0.78;
  c = pow(c, vec3(1.08));
  vec2 e = min(vUv, 1.0 - vUv);
  float edge = smoothstep(0.0, uLayer > 0.5 ? 0.06 : 0.18, min(e.x, e.y));
  float fog = 1.0 - smoothstep(9.0, 22.0, vDepth);
  gl_FragColor = vec4(c, uCity * uSat * edge * fog * tex.a);
}
`

/** One stitched detail level. Returns the mesh; texture fills in progressively as tiles arrive. */
const buildLayer = (
  token: string,
  bounds: Bounds,
  z: number,
  uniforms: Record<string, THREE.IUniform>,
  layer: number,
  onTile: () => void,
) => {
  const x0 = lon2x(bounds.west, z), x1 = lon2x(bounds.east, z)
  const y0 = lat2y(bounds.north, z), y1 = lat2y(bounds.south, z)
  const cols = x1 - x0 + 1, rows = y1 - y0 + 1
  const T = 256
  const canvas = document.createElement('canvas')
  canvas.width = cols * T
  canvas.height = rows * T
  const ctx = canvas.getContext('2d')!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  // Plane from the mosaic's true corner coordinates.
  const [wx, nz] = project(y2lat(y0, z), x2lon(x0, z))
  const [ex, sz] = project(y2lat(y1 + 1, z), x2lon(x1 + 1, z))
  const geo = new THREE.PlaneGeometry(ex - wx, sz - nz)
  geo.rotateX(-Math.PI / 2)
  geo.translate((wx + ex) / 2, layer > 0.5 ? -0.004 : -0.012, (nz + sz) / 2)

  const mat = new THREE.ShaderMaterial({
    vertexShader: satVert,
    fragmentShader: satFrag,
    transparent: true,
    depthWrite: false,
  })
  mat.uniforms = { ...uniforms, uMap: { value: texture }, uLayer: { value: layer } }

  let pending = 0
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      pending++
      img.onload = () => {
        ctx.drawImage(img, (x - x0) * T, (y - y0) * T, T, T)
        texture.needsUpdate = true
        if (--pending === 0) onTile()
      }
      img.onerror = () => {
        if (--pending === 0) onTile()
      }
      img.src = `https://api.mapbox.com/v4/mapbox.satellite/${z}/${x}/${y}.jpg90?access_token=${encodeURIComponent(token)}`
    }

  const mesh = new THREE.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = -2 + layer
  return { mesh, dispose: () => { geo.dispose(); mat.dispose(); texture.dispose() } }
}

/** Wide low-detail backdrop + sharp detail over the landmark area. */
export const buildSatellite = (
  token: string,
  uniforms: Record<string, THREE.IUniform>,
  mobile: boolean,
  onReady: () => void,
) => {
  let done = 0
  const ready = () => ++done === 2 && onReady()
  const outer = buildLayer(token, { south: 27.095, west: 81.905, north: 27.18, east: 82.02 }, 14, uniforms, 0, ready)
  const inner = buildLayer(
    token,
    { south: 27.124, west: 81.928, north: 27.162, east: 81.986 },
    mobile ? 15 : 16,
    uniforms,
    1,
    ready,
  )
  const group = new THREE.Group()
  group.add(outer.mesh, inner.mesh)
  return { group, dispose: () => { outer.dispose(); inner.dispose() } }
}
