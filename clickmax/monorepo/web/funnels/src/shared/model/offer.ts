import type { GetProducts2xxItemOffersItem } from '@clickmax/products-sdk'

export interface OfferImage {
  order: number
  path: string
}

export type Offer = GetProducts2xxItemOffersItem

export type ConditionalOffer = Offer & {
  offerCondition?: boolean
}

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
