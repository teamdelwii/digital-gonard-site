/**
 * CONTACT CONFIG — every outbound link on the site comes from here.
 * Replace the placeholder values with your real handles / number.
 */

/** Main WhatsApp number (nav, footer, membership, Digital Gonard). International format, digits only (91 = India). */
export const WHATSAPP_NUMBER = '917348381548'

/** Per-brand WhatsApp numbers — used by each brand's package buttons. */
export const BRAND_WHATSAPP = {
  'gonda-streets': '917348381548',
  'digital-gonard': '917348381548',
  delwii: '919305983085',
} as const

/** Builds a wa.me link with a prefilled message. */
export const whatsappLink = (message: string, number: string = WHATSAPP_NUMBER) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`

export const contactConfig = {
  whatsappNumber: WHATSAPP_NUMBER,
  email: 'hello@digitalgonard.in', // TODO: replace
  location: 'Gonda, Uttar Pradesh, India',

  instagram: {
    gondaStreets: 'https://www.instagram.com/', // TODO: Gonda Streets profile URL
    digitalGonard: 'https://www.instagram.com/', // TODO: Digital Gonard profile URL
    delwii: 'https://www.instagram.com/', // TODO: Delwii profile URL
  },

  delwiiWebsite: 'https://delwii.in',
  privacyPolicy: '#privacy', // TODO: link to a privacy page when ready

  /** Prefilled WhatsApp messages for each CTA. */
  messages: {
    growBusiness: 'Hi Digital Gonard! I want to grow my business on Instagram.',
    membership: 'Hi! I want to know more about the Gonda Business Membership.',
    general: 'Hi Digital Gonard! I would like to know more about your services.',
    plan: (plan: string) => `Hi! I'm interested in the ${plan} plan. Please share the details.`,
  },
}
