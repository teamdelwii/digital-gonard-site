/** Prefix site-root paths ('/videos/a.mp4') with the deploy base (e.g. '/repo-name/' on GitHub Pages). */
export const asset = (p?: string) =>
  p && p.startsWith('/') && !p.startsWith('//') ? import.meta.env.BASE_URL + p.slice(1) : p || ''
