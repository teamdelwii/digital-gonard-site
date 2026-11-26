/**
 * MAP CONFIG — the real Gonda shown in the "Gonda Streets" section.
 *
 * SATELLITE VIEW: paste your Mapbox public token (starts with "pk.") below.
 *   1. Sign up free at https://account.mapbox.com/
 *   2. Copy the "Default public token" from the Tokens page
 *   3. (Recommended) In Mapbox, restrict the token to your website's URL
 * While the token is empty the section shows the glowing street-map version instead.
 */
export const mapConfig = {
  mapboxToken: '', // e.g. 'pk.eyJ1Ijo...'

  /**
   * Landmarks the camera tours around (real coordinates from OpenStreetMap).
   * Add your own: right-click a place in Google Maps → click the coordinates to copy them.
   */
  landmarks: [
    { name: 'Gonda Junction', lat: 27.1546, lon: 81.9774 },
    { name: 'District Hospital', lat: 27.1403, lon: 81.9677 },
    { name: 'Mande Tal', lat: 27.1393, lon: 81.9601 },
    { name: 'Gonda Kachahri', lat: 27.1403, lon: 81.9341 },
    { name: 'City Centre', lat: 27.135, lon: 81.962 },
  ],
}

/* ---- Projection shared by the road data (public/models/gonda-roads.json) — do not change ---- */
export const MAP_CENTER = { lat: 27.135, lon: 81.962 }
export const UNIT_PER_KM = 1.6
const KM_LAT = 110.574
const KM_LON = 111.32 * Math.cos((MAP_CENTER.lat * Math.PI) / 180)

/** lat/lon → scene [x, z]. */
export const project = (lat: number, lon: number): [number, number] => [
  (lon - MAP_CENTER.lon) * KM_LON * UNIT_PER_KM,
  -(lat - MAP_CENTER.lat) * KM_LAT * UNIT_PER_KM,
]
