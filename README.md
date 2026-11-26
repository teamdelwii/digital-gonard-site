# Digital Gonard — website

Scroll-driven 3D site for the Digital Gonard ecosystem (Gonda Streets · Digital Gonard · Delwii).
Stack: Vite + React + TypeScript, React Three Fiber (one WebGL canvas), GSAP ScrollTrigger, Lenis.

## Run

```
npm install
npm run dev       # http://localhost:5173
npm run build     # production files in /dist (upload to Vercel / Netlify / any static host)
```

## Edit content — everything is in `src/config/`

| File | What it controls |
| --- | --- |
| `contactConfig.ts` | **WhatsApp number**, Instagram links, email, delwii.in, privacy link, prefilled messages |
| `portfolioConfig.ts` | Gonda Streets reels (9:16) and Delwii showcase (16:9) — video/image paths, posters, view counts |
| `pricingConfig.ts` | The three plans. Leave `price: ''` to show **COMING SOON**; fill e.g. `'₹4,999'` + `period: '/ month'` |
| `siteConfig.ts` | All headlines/copy, brand logos, nav, places on the city map, advantages, membership |

### Adding your videos
1. Put files in `public/videos/` (e.g. `reel-01.mp4`, H.264, 1080×1920, < 8 MB).
2. In `portfolioConfig.ts` set `src: '/videos/reel-01.mp4'` (optional `srcMobile` for a lighter phone version, `poster` for a WebP thumbnail).
3. Real view counts go in `views` (e.g. `'1.2M views'`). Empty = neutral "Views —".

### Adding logos
Drop SVG/PNG files in `public/logos/` and set `logo: '/logos/your-file.svg'` in `siteConfig.brands`.

## How the 3D works
`src/components/ThreeDScenes/` — one canvas behind the page. ~190 nodes (100 on phones) morph between six
shapes as you scroll: network → aerial city → social feed wall → editing timeline → three globes → one globe.
Each section declares its shape with `data-stage="N"`. three.js is lazy-loaded, only one canvas exists, DPR is
capped, there is a static fallback without WebGL, and `prefers-reduced-motion` disables the motion.

## Live website & auto-update

- Live: https://teamdelwii.github.io/digital-gonard-site/
- Code: https://github.com/teamdelwii/digital-gonard-site
- Run `npm run sync` and keep it open: every saved change is committed and pushed to GitHub ~8 s after you stop editing. GitHub Actions (`.github/workflows/deploy.yml`) then rebuilds and redeploys the site in ~1 minute.
