/**
 * PRICING CONFIG — prices are intentionally empty.
 * To publish a price, fill `price` (e.g. '₹4,999') and `period` (e.g. '/ month').
 * While `price` is empty the card shows "COMING SOON".
 */

export type PricingPlan = {
  id: 'gonda-streets' | 'digital-gonard' | 'delwii'
  brand: string
  service: string
  features: string[]
  price: string
  period: string
  cta: string
}

export const pricingConfig = {
  heading: 'CHOOSE YOUR DIGITAL GROWTH PLAN.',
  subheading: 'Everything your business needs to grow digitally.',
  comingSoonLabel: 'COMING SOON',
  plans: [
    {
      id: 'gonda-streets',
      brand: 'GONDA STREETS',
      service: 'City Promotion & Visibility',
      features: ['Promotional Video', 'Business Features', 'Local Audience Reach', 'Campaign Opportunities'],
      price: '',
      period: '',
      cta: 'Enquire on WhatsApp',
    },
    {
      id: 'digital-gonard',
      brand: 'DIGITAL GONARD',
      service: 'Social Media Management',
      features: ['Instagram Management', 'Content Planning', 'Reels Production', 'Monthly Content Strategy'],
      price: '',
      period: '',
      cta: 'Enquire on WhatsApp',
    },
    {
      id: 'delwii',
      brand: 'DELWII',
      service: 'Websites & Creative Production',
      features: ['Premium Websites', 'Cinematic Video Editing', 'Motion Graphics', 'Creative Production'],
      price: '',
      period: '',
      cta: 'Enquire on WhatsApp',
    },
  ] as PricingPlan[],
}
