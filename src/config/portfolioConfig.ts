/**
 * PORTFOLIO CONFIG — drop your MP4s / images into /public/videos and /public/images
 * and point the paths below at them. Leave `src` empty ('') to show the designed placeholder.
 *
 * Tips: vertical reels should be 1080x1920 (9:16), H.264 MP4, under ~8 MB each.
 * `srcMobile` (optional) is a smaller encode served on phones.
 */

export type PortfolioItem = {
  id: string
  label: string
  title: string
  /** Main video file, e.g. '/videos/reel-01.mp4'. Empty = placeholder. */
  src: string
  /** Optional lighter file for phones, e.g. '/videos/reel-01-mobile.mp4'. */
  srcMobile?: string
  /** Optional poster image (WebP/AVIF), e.g. '/images/reel-01.webp'. */
  poster?: string
  /** Real view count text, e.g. '1.2M views'. Empty = neutral placeholder label. */
  views?: string
  /** Placeholder tint used until a real video is added. */
  tint?: string
}

export const gondaStreetsReels: PortfolioItem[] = [
  {
    id: 'reel-01',
    label: 'REEL 01',
    title: "Gonda's Most Viral Moment",
    src: '', // e.g. '/videos/reel-01.mp4'
    poster: '',
    views: '',
    tint: '#2a3a12',
  },
  {
    id: 'reel-02',
    label: 'REEL 02',
    title: 'Discover Gonda',
    src: '', // e.g. '/videos/reel-02.mp4'
    poster: '',
    views: '',
    tint: '#12263a',
  },
  {
    id: 'reel-03',
    label: 'REEL 03',
    title: 'Gonda Business Spotlight',
    src: '', // e.g. '/videos/reel-03.mp4'
    poster: '',
    views: '',
    tint: '#3a1f12',
  },
]

/** Delwii showcase — horizontal (16:9) work. `src` can be an .mp4 or an image (.webp/.jpg). */
export const delwiiShowcase: (PortfolioItem & { kind: 'video' | 'image'; category: string })[] = [
  {
    id: 'delwii-01',
    label: 'PROJECT 01',
    title: 'Brand Film',
    category: 'Commercial',
    kind: 'video',
    src: '', // e.g. '/videos/delwii-brand-film.mp4'
    poster: '',
    tint: '#1d1d1d',
  },
  {
    id: 'delwii-02',
    label: 'PROJECT 02',
    title: 'Motion Graphics Promo',
    category: 'Motion Graphics',
    kind: 'video',
    src: '',
    poster: '',
    tint: '#16201a',
  },
  {
    id: 'delwii-03',
    label: 'PROJECT 03',
    title: 'Business Website',
    category: 'Web Development',
    kind: 'image',
    src: '', // e.g. '/images/delwii-website.webp'
    poster: '',
    tint: '#1a1a22',
  },
]
