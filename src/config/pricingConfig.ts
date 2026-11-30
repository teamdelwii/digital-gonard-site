/**
 * PRICING CONFIG — every package shown on the site.
 * Each brand is one tab. Edit prices/features here; the cards update automatically.
 *  - price:  shown big (e.g. '₹5,999')
 *  - period: small text after the price (e.g. '/ month')
 *  - badge:  optional ribbon ('MOST POPULAR')
 *  - extras: optional à-la-carte list under the cards
 *  - notes:  small print under the cards
 */

export type Plan = {
  name: string
  tagline: string
  price: string
  period: string
  prefix?: string
  badge?: string
  features: string[]
}

export type PricingGroup = {
  id: 'gonda-streets' | 'digital-gonard' | 'delwii'
  brand: string
  service: string
  plans: Plan[]
  extras?: { title: string; items: { name: string; price: string; note?: string }[] }
  notes?: string[]
}

export const pricingConfig = {
  heading: 'CHOOSE YOUR DIGITAL GROWTH PLAN.',
  subheading: 'Transparent packages from all three teams. Pick one, or combine them.',
  cta: 'Book on WhatsApp',
  groups: [
    {
      id: 'gonda-streets',
      brand: 'GONDA STREETS',
      service: 'City promotion & local reach',
      plans: [
        {
          name: 'Collab Package',
          tagline: 'Your video, live on Gonda Streets right away',
          price: '₹2,199',
          period: '/ collaboration',
          badge: 'BUDGET FRIENDLY',
          features: [
            '1 Collaboration Reel Post (co-author invite)',
            '3 Days Story Promotion',
            'Pinned for 3 days on page top',
            'Shared on Instagram & Facebook',
            'Video provided by you',
          ],
        },
        {
          name: 'Standard Promo',
          tagline: 'Best for short-term promotions and offers',
          price: '₹5,999',
          period: '/ campaign',
          badge: 'MOST POPULAR',
          features: [
            '1 Reel Video Post on Gonda Streets',
            'Professional Shoot & Edit included',
            '7 Days Story Promotion',
            '1 Banner Image Graphic Post',
            'Added to page Highlights',
            'Pinned for 6 days on profile',
          ],
        },
        {
          name: '1 Year Package',
          tagline: 'Long-term brand building, all year round',
          price: '₹19,999',
          period: '/ full year',
          badge: 'ANNUAL PARTNERSHIP',
          features: [
            '12 Reel Video Posts (1 every month)',
            'Full shoot & editing every month',
            'Unlimited Story promos for seasonal sales',
            'Permanent Highlight slot for your store',
            'Festival greetings & offer announcements',
            'Priority scheduling & ad consultation',
          ],
        },
      ],
      extras: {
        title: 'Individual promotions',
        items: [
          { name: 'Story Promotion', price: '₹599', note: 'per day' },
          { name: '1 Collaboration Reel Post', price: '₹1,799', note: 'video provided by you' },
          { name: '1 Banner / Photo Post', price: '₹1,299', note: '+₹199 if we design the image' },
          { name: '1 Reel Video Shoot / Edit', price: '₹1,599', note: '₹3,398 with posting' },
          { name: 'Drone Shoot Booking', price: '₹4,000' },
        ],
      },
      notes: ['Reach depends on organic performance of the post.', '50% advance at shoot confirmation, full payment before the post goes live.'],
    },
    {
      id: 'digital-gonard',
      brand: 'DIGITAL GONARD',
      service: 'Social media management & content',
      plans: [
        {
          name: 'Trial Package',
          tagline: '1 week · special one-time offer',
          price: '₹4,999',
          period: '/ week',
          badge: 'ONE-TIME OFFER',
          features: [
            '3 Reels',
            'Daily Instagram / Facebook Story posts',
            '2 High-quality Banner posts',
            'Basic high-quality video & post creation',
            'Shot on iPhone 17, mic & gimbal',
          ],
        },
        {
          name: 'Starter Growth',
          tagline: 'Package 1 · monthly',
          price: '₹15,999',
          period: '/ month',
          features: [
            '10 Reels per month',
            '8 High-quality Banner posts',
            'Daily Story posts',
            'Moderate video editing',
            'AI B-roll videos',
            'Shot with drone, iPhone 17, mic & gimbal',
          ],
        },
        {
          name: 'Professional Growth',
          tagline: 'Package 2 · monthly',
          price: '₹29,999',
          period: '/ month',
          badge: 'MOST POPULAR',
          features: [
            '15+ Reels per month',
            '8 High-quality Banner posts',
            'Daily Story posts',
            'AI A-roll & B-roll videos',
            'High-level professional editing',
            '4K highest-quality production',
            'Shot with drone, iPhone 17, mic & gimbal',
          ],
        },
        {
          name: 'Ultimate Brand Growth',
          tagline: 'Package 3 · premium monthly',
          price: '₹1,00,000',
          period: '/ month',
          badge: 'PREMIUM',
          features: [
            '20+ Reels per month',
            '15 High-quality Banner posts',
            '20 Carousel posts',
            'Daily Story posts',
            'Professional camera shooting',
            'Professional motion graphics editing',
            '2 Meta Ads set up free',
            'Shot with camera, mic, gimbal & drone',
          ],
        },
      ],
      notes: [
        'Meta & Google ad budgets are not included in any package and are charged separately.',
        'All packages follow the monthly content limits above. Trial package is valid once per business.',
      ],
    },
    {
      id: 'delwii',
      brand: 'DELWII',
      service: 'Websites & professional video editing',
      plans: [
        {
          name: 'Business Websites',
          tagline: 'Priced by the pages and features you need',
          prefix: 'from',
          price: '₹12,999',
          period: 'up to ₹2,49,999',
          features: [
            'Premium business websites',
            'E-commerce websites',
            'Landing pages',
            'Custom design & 3D / animated experiences',
            'Fully responsive, fast & SEO-ready',
            'Final quote after we understand your needs',
          ],
        },
        {
          name: 'Video Editing',
          tagline: 'With a small Delwii corner watermark',
          price: '₹500',
          period: '/ video',
          badge: 'DELIVERED IN 15 HOURS',
          features: [
            'Best professional editing',
            'AI clips & B-rolls',
            'Motion graphics & animations',
            'SFX, music & captions',
            'Delwii watermark in the corner',
          ],
        },
        {
          name: 'Video Editing — No Watermark',
          tagline: 'Same professional edit, fully yours',
          price: '₹700',
          period: '/ video',
          badge: 'DELIVERED IN 15 HOURS',
          features: [
            'Best professional editing',
            'AI clips & B-rolls',
            'Motion graphics & animations',
            'SFX, music & captions',
            'No watermark',
          ],
        },
      ],
      notes: ['15-hour delivery guaranteed on every edit — if we are late, you don\'t pay.'],
    },
  ] as PricingGroup[],
}
