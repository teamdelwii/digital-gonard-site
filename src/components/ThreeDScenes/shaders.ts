/**
 * One node set, six arrangements. Every node is a cell (i, j) of a grid; each stage maps the
 * grid to a different shape, and the GPU blends between them as the page scrolls:
 *   0 network (floating city network)  1 aerial city map   2 social feed wall
 *   3 editing timeline                 4 three clusters    5 one unified sphere
 * Edges are grid neighbours, so they stay meaningful in every stage (streets, tiles, tracks…).
 */
export const morphChunk = /* glsl */ `
uniform float uStage;
uniform float uTime;
uniform float uMobile;
uniform vec2 uSize;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

vec3 fib(float i, float n, float rad){
  float y = 1.0 - (i + 0.5) / n * 2.0;
  float r = sqrt(max(0.0, 1.0 - y * y));
  float th = i * 2.39996323;
  return vec3(cos(th) * r, y, sin(th) * r) * rad;
}

vec3 statePos(int s, vec2 g, vec3 r, vec2 m){
  vec2 h = (uSize - 1.0) * 0.5;
  vec2 c = (g - h) / h;
  if (s == 0) {
    vec3 p = vec3(c.x * 3.9 + (r.x - 0.5) * 0.5,
                  (r.z - 0.5) * 1.1 + (1.0 - length(c)) * 0.9 - 0.4,
                  c.y * 2.6 + (r.y - 0.5) * 0.5);
    p.xz = rot(uTime * 0.06) * p.xz;
    return p;
  } else if (s == 1) {
    // Real Gonda: each node sits on a real main-road junction (from OpenStreetMap).
    return vec3(m.x, 0.012, m.y);
  } else if (s == 2) {
    return vec3(c.x * 7.8, c.y * 4.4, -3.2 - c.x * c.x * 3.0);
  } else if (s == 3) {
    float lane = mod(g.y, 4.0);
    float layer = floor(g.y / 4.0);
    return vec3(c.x * 9.0 + layer * 0.35, (lane - 1.5) * 0.5 + 0.1, -layer * 1.9 - 0.6);
  } else if (s == 4) {
    // Three small globes: meridians come from grid columns, so the wiring stays clean.
    float k = mod(g.x, 3.0);
    float u = floor(g.x / 3.0);
    float cols = ceil(uSize.x / 3.0);
    float lon = u / cols * 6.2831853 + k * 0.7;
    float lat = (g.y / (uSize.y - 1.0) - 0.5) * 2.9;
    float rad = 1.05;
    vec3 p = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon)) * rad;
    p.xz = rot(uTime * 0.16 + k * 2.1) * p.xz;
    p.xy = rot(0.25 * (k - 1.0)) * p.xy;
    vec3 center = uMobile > 0.5 ? vec3(0.0, (1.0 - k) * 2.8, 0.0) : vec3((k - 1.0) * 3.5, 0.0, 0.0);
    return center + p;
  }
  // One unified globe.
  float lon = g.x / uSize.x * 6.2831853;
  float lat = (g.y / (uSize.y - 1.0) - 0.5) * 2.95;
  vec3 p = vec3(cos(lat) * cos(lon), sin(lat), cos(lat) * sin(lon)) * (2.0 + (r.z - 0.5) * 0.06);
  p.xz = rot(uTime * 0.1) * p.xz;
  p.yz = rot(0.38) * p.yz;
  return p;
}

vec3 morph(vec2 g, vec3 r, vec2 m){
  float st = clamp(uStage, 0.0, 5.0);
  if (st >= 5.0) return statePos(5, g, r, m);
  int a = int(floor(st));
  float f = clamp(fract(st) * 1.45 - r.x * 0.45, 0.0, 1.0);
  f = f * f * (3.0 - 2.0 * f);
  return mix(statePos(a, g, r, m), statePos(a + 1, g, r, m), f);
}

float centerDist(vec2 g){
  vec2 h = (uSize - 1.0) * 0.5;
  return (abs(g.x - h.x) + abs(g.y - h.y)) / (h.x + h.y);
}
`

export const nodeVert = /* glsl */ `
${morphChunk}
attribute vec2 aGrid;
attribute vec3 aRand;
attribute float aPin;
attribute vec2 aMap;
uniform float uGrow;
uniform float uCity;
uniform float uMember;
uniform float uAlpha;
uniform float uPixel;
varying float vAlpha;
varying float vLime;
void main(){
  vec3 p = morph(aGrid, aRand, aMap);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vec2 h = (uSize - 1.0) * 0.5;
  float reveal = clamp((uGrow * 1.15 - centerDist(aGrid)) * (h.x + h.y), 0.0, 1.0);
  float pin = aPin * uCity;
  vLime = max(pin, uMember * step(0.82, aRand.z) * 0.8);
  vAlpha = reveal * uAlpha * (0.78 + 0.22 * sin(uTime * 1.3 + aRand.y * 20.0));
  float size = 2.6 + aRand.z * 2.2 + pin * (5.0 + sin(uTime * 3.0 + aRand.x * 9.0) * 1.5);
  gl_PointSize = size * uPixel * (7.0 / -mv.z);
}
`

export const nodeFrag = /* glsl */ `
varying float vAlpha;
varying float vLime;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.1, d);
  vec3 col = mix(vec3(0.93, 0.93, 0.91), vec3(0.776, 1.0, 0.239), vLime);
  gl_FragColor = vec4(col, a * vAlpha);
}
`

export const lineVert = /* glsl */ `
${morphChunk}
attribute vec2 aGridA;
attribute vec3 aRandA;
attribute vec2 aGridB;
attribute vec3 aRandB;
attribute float aEnd;
attribute float aDir;
attribute vec2 aMapA;
attribute vec2 aMapB;
uniform float uGrow;
uniform float uAlpha;
uniform float uIAlpha;
uniform float uJAlpha;
varying float vAlpha;
varying float vTip;
void main(){
  vec2 h = (uSize - 1.0) * 0.5;
  float k = clamp((uGrow * 1.15 - centerDist(aGridA)) * (h.x + h.y), 0.0, 1.0);
  vec3 pA = morph(aGridA, aRandA, aMapA);
  vec3 pB = morph(aGridB, aRandB, aMapB);
  vec3 p = aEnd > 0.5 ? mix(pA, pB, k) : pA;
  float on = step(0.001, k);
  vAlpha = on * uAlpha * (aDir > 0.5 ? uJAlpha : uIAlpha);
  vTip = aEnd * on * (1.0 - smoothstep(0.85, 1.0, k));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

export const lineFrag = /* glsl */ `
varying float vAlpha;
varying float vTip;
void main(){
  vec3 col = mix(vec3(0.9), vec3(0.776, 1.0, 0.239), vTip);
  gl_FragColor = vec4(col, vAlpha * (0.17 + vTip * 0.7));
}
`

export const dustVert = /* glsl */ `
attribute vec3 aRand;
uniform float uTime;
uniform float uAlpha;
uniform float uPixel;
varying float vAlpha;
void main(){
  vec3 p = position;
  p.y += sin(uTime * 0.12 + aRand.x * 6.283) * 0.6;
  p.x += cos(uTime * 0.09 + aRand.y * 6.283) * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vAlpha = uAlpha * (0.25 + aRand.z * 0.55) * (0.6 + 0.4 * sin(uTime * 0.8 + aRand.x * 30.0));
  gl_PointSize = (1.0 + aRand.z * 1.6) * uPixel * (9.0 / -mv.z);
}
`

export const dustFrag = /* glsl */ `
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(vec3(0.85), smoothstep(0.5, 0.0, d) * vAlpha);
}
`

export const glowFrag = /* glsl */ `
uniform float uGlow;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float core = smoothstep(0.08, 0.0, d);
  float halo = smoothstep(0.5, 0.0, d) * 0.35;
  vec3 col = mix(vec3(0.776, 1.0, 0.239), vec3(1.0), core);
  gl_FragColor = vec4(col, (core + halo) * uGlow);
}
`

export const glowVert = /* glsl */ `
uniform float uGlow;
uniform float uPixel;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = 90.0 * uPixel * uGlow;
}
`

export const buildingVert = /* glsl */ `
uniform float uCity;
uniform float uMapReveal;
uniform float uSatOn;
varying float vY;
varying vec3 vN;
varying float vDepth;
void main(){
  vY = position.y;
  vN = normal;
  // Buildings rise once the road reveal front has passed them.
  vec3 origin = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float rise = smoothstep(0.0, 0.8, uMapReveal * 7.5 - length(origin.xz)) * (1.0 - uSatOn);
  vec4 wp = instanceMatrix * vec4(position.x, position.y * uCity * rise, position.z, 1.0);
  vec4 mv = modelViewMatrix * wp;
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`

export const buildingFrag = /* glsl */ `
uniform float uCity;
varying float vY;
varying vec3 vN;
varying float vDepth;
void main(){
  float top = step(0.5, vN.y);
  float side = abs(vN.x) * 0.6 + abs(vN.z) * 1.0;
  vec3 col = mix(vec3(0.03) + side * vec3(0.04) * (0.4 + vY), vec3(0.13), top);
  float edge = top * 0.0;
  float fade = 1.0 - smoothstep(7.0, 15.0, vDepth);
  gl_FragColor = vec4(col + edge, uCity * fade);
}
`

/** Real Gonda road network. aClass: 0 service, 1 street, 2 main road, 3 railway. */
export const roadVert = /* glsl */ `
attribute float aClass;
attribute float aDist;
uniform float uCity;
uniform float uMapReveal;
uniform float uSatOn;
varying float vAlpha;
varying float vClass;
varying float vDepth;
void main(){
  vClass = aClass;
  float front = uMapReveal * 7.5;
  float reveal = 1.0 - smoothstep(front - 0.6, front, aDist);
  float classA = aClass > 2.5 ? 0.95 : aClass > 1.5 ? 0.85 : aClass > 0.5 ? 0.36 : 0.15;
  // Over satellite imagery only main roads + railway stay, as a soft glowing overlay.
  classA *= uSatOn > 0.5 ? (aClass > 2.5 ? 0.85 : aClass > 1.5 ? 0.4 : 0.0) : 1.0;
  vAlpha = uCity * reveal * classA;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`

export const roadFrag = /* glsl */ `
varying float vAlpha;
varying float vClass;
varying float vDepth;
void main(){
  vec3 col = vClass > 2.5 ? vec3(0.776, 1.0, 0.239) : vec3(0.92, 0.92, 0.9);
  float fade = 1.0 - smoothstep(6.0, 14.0, vDepth);
  gl_FragColor = vec4(col, vAlpha * fade);
}
`

export const beamVert = /* glsl */ `
attribute float aT;
uniform float uCity;
uniform float uTime;
varying float vT;
void main(){
  vT = aT;
  vec3 p = position;
  p.y *= uCity * (0.9 + 0.1 * sin(uTime * 2.0 + position.x));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

export const beamFrag = /* glsl */ `
uniform float uCity;
varying float vT;
void main(){
  gl_FragColor = vec4(0.776, 1.0, 0.239, (1.0 - vT) * 0.8 * uCity);
}
`
