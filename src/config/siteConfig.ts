/**
 * SITE CONFIG — all copy, brand names and logos.
 * Logos: set `logo` to a file in /public/logos (SVG/PNG/WebP). Empty = built-in monogram.
 */

export const siteConfig = {
  name: 'DIGITAL GONARD',
  tagline: 'THE DIGITAL ECOSYSTEM OF GONDA',
  manifesto: 'ONE CITY. THREE DIGITAL POWERHOUSES. ENDLESS POSSIBILITIES.',
  closingIdea: 'Digital Gonard is not just an agency. It is the digital growth ecosystem of Gonda.',

  nav: [
    { label: 'Home', target: '#home' },
    { label: 'Gonda Streets', target: '#gonda-streets' },
    { label: 'Digital Gonard', target: '#digital-gonard' },
    { label: 'Delwii', target: '#delwii' },
    { label: 'Membership', target: '#membership' },
  ],

  brands: {
    gondaStreets: {
      name: 'GONDA STREETS',
      monogram: 'GS',
      logo: '', // e.g. '/logos/gonda-streets.svg'
      short: 'Visibility, city promotion and local audience reach.',
    },
    digitalGonard: {
      name: 'DIGITAL GONARD',
      monogram: 'DG',
      logo: '', // e.g. '/logos/digital-gonard.svg'
      short: 'Social media presence, content strategy and brand growth.',
    },
    delwii: {
      name: 'DELWII',
      monogram: 'D',
      logo: '', // e.g. '/logos/delwii.svg'
      short: 'Premium websites, editing and creative production.',
    },
  },

  gondaStreets: {
    eyebrow: 'GONDA STREETS',
    headline: 'THE CITY DESERVES TO BE SEEN.',
    subheadline: 'Best Promotions Videos in Gonda.',
    description:
      'We discover the stories, businesses, places and people that make Gonda special. From hidden gems to popular destinations, we bring the city to the digital spotlight.',
    portfolioTitle: 'THE CITY. THE STORIES. THE VIRAL MOMENTS.',
    cta: 'EXPLORE GONDA WITH US',
  },

  digitalGonard: {
    eyebrow: 'DIGITAL GONARD',
    headline: 'YOUR BUSINESS DESERVES A STRONGER DIGITAL PRESENCE.',
    description:
      'We manage and grow Instagram pages for businesses across Gonda. From strategy and content creation to professional reels and consistent digital branding, we help local businesses stand out.',
    services: [
      'Instagram Page Management',
      'Content Strategy & Planning',
      'Professional Reels Production',
      'Business Branding',
      'Creative Campaigns',
      'Social Media Growth',
    ],
    statement: "WE DON'T JUST POST CONTENT. WE BUILD DIGITAL IDENTITIES.",
    cta: "LET'S GROW YOUR BUSINESS",
    /** Fictional profile shown in the phone mock-up. */
    mockHandle: 'yourbusiness.gonda',
    mockName: 'Your Business',
  },

  delwii: {
    eyebrow: 'DELWII',
    site: 'delwii.in',
    headline: 'WE CREATE WHAT OTHERS CAN ONLY IMAGINE.',
    subheadline: "Gonda's Premium Website & Creative Production Studio.",
    description:
      'From high-performance business websites to cinematic video editing, motion graphics and premium visual storytelling — Delwii brings ambitious ideas to life.',
    web: {
      label: 'DIVISION A — WEBSITE DEVELOPMENT',
      headline: 'YOUR BUSINESS. YOUR DIGITAL WORLD.',
      description:
        'We build premium, responsive and high-performing websites that transform businesses into powerful digital brands.',
      features: [
        'Premium Business Websites',
        'E-commerce Websites',
        'Landing Pages',
        'Custom Website Design',
        'Responsive Development',
        'Conversion-Focused Experiences',
      ],
    },
    video: {
      label: 'DIVISION B — CINEMATIC VIDEO PRODUCTION',
      headline: 'EVERY FRAME HAS A STORY.',
      description:
        'From professional commercial editing to advanced motion graphics, we create visuals that capture attention and elevate brands.',
      services: [
        'Professional Video Editing',
        'Cinematic Reels',
        'Motion Graphics',
        'Commercial Advertisements',
        'Brand Films',
        'AI-Assisted Visual Production',
      ],
    },
    closing: 'BUILT TO IMPRESS. DESIGNED TO PERFORM.',
    cta: 'EXPLORE DELWII',
  },

  advantages: {
    heading: 'THREE SPECIALISTS. ONE COMPLETE SOLUTION.',
    items: [
      { title: 'Complete Digital Ecosystem', text: 'All major digital services under one roof.', icon: 'ecosystem' },
      { title: 'Local Market Understanding', text: "Content and strategies built around Gonda's audience and businesses.", icon: 'pin' },
      { title: 'Consistent Brand Identity', text: 'Professional visual presentation across digital platforms.', icon: 'identity' },
      { title: 'Creative Excellence', text: 'High-quality video editing, motion graphics and storytelling.', icon: 'frame' },
      { title: 'Professional Digital Infrastructure', text: 'Modern, responsive and performance-focused websites.', icon: 'stack' },
      { title: 'Monthly Growth Partnership', text: 'All three divisions working together on a consistent monthly basis.', icon: 'cycle' },
    ],
  },

  membership: {
    eyebrow: 'INTRODUCING',
    title: ['GONDA', 'BUSINESS', 'MEMBERSHIP'],
    statement: 'ONE MEMBERSHIP. THREE POWERFUL TEAMS WORKING FOR YOUR BUSINESS.',
    description:
      "Your business deserves more than individual services. With Gonda Business Membership, Gonda Streets, Digital Gonard and Delwii work together to strengthen your brand's visibility, digital presence and creative identity — month after month.",
    includes: [
      { brand: 'GONDA STREETS', items: ['Local Business Promotion', 'Brand Visibility', 'Promotional Campaign Opportunities'] },
      { brand: 'DIGITAL GONARD', items: ['Instagram Page Management', 'Content Planning', 'Professional Social Media Presence'] },
      { brand: 'DELWII', items: ['Premium Website Solutions', 'Professional Video Editing', 'Creative & Digital Production'] },
    ],
    flow: ['YOUR BUSINESS', 'GONDA BUSINESS MEMBERSHIP', 'GONDA STREETS + DIGITAL GONARD + DELWII', 'COMPLETE DIGITAL GROWTH'],
    cta: 'BECOME A MEMBER',
    ctaSub: "Let's build the digital future of your business.",
  },

  footer: {
    copyright: '© 2026 DIGITAL GONARD. ALL RIGHTS RESERVED.',
  },
}
