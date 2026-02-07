export type OfferType = (typeof offerTypes)[number]

export const offerTypes = [
  'community',
  'course',
  'ebook',
  'event',
  'physical',
  'other',
  'software',
  'consultancy',
  'mentorship',
] as const
