import { type Static, Type } from '@sinclair/typebox'

export type GetOfferUploadsParams = Static<typeof GetOfferUploadsParams>
export const GetOfferUploadsParams = Type.Object({
  type: Type.Enum({
    deliverable: 'deliverable',
    checkoutSide: 'checkoutSide',
    checkoutCover: 'checkoutCover',
    checkoutProduct: 'checkoutProduct',
  }),
  mimetype: Type.String(),
})
export type GetOfferUploadsResponse = Static<typeof GetOfferUploadsResponse>
export const GetOfferUploadsResponse = Type.Object({
  url: Type.String(),
  signedUrl: Type.String(),
})
