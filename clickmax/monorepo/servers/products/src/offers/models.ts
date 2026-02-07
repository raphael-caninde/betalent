import { Nullable } from '@clickmax/models/base'
import {
  DeliverableSchema,
  OfferSchema,
  OffersSupportEmailSchema,
  ProductSchema,
  ProductsDeliverableMembershipSchema,
} from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'
import { GetDeliverable } from '../deliverables/models.js'

export type Coproduction = Static<typeof Coproduction>
export const Coproduction = Type.Object({
  email: Type.String(),
  commission: Type.Number(),
})

export type GetOffer = Static<typeof GetOffer>
export const GetOffer = Type.Object({
  id: OfferSchema.properties.id,
  name: OfferSchema.properties.name,
  isMain: OfferSchema.properties.isMain,
  hash: OfferSchema.properties.hash,
  externalUrl: OfferSchema.properties.externalUrl,
  thumbnail: Type.String(),
  currency: OfferSchema.properties.currency,
  originalPrice: OfferSchema.properties.originalPrice,
  newPrice: OfferSchema.properties.newPrice,
  type: OfferSchema.properties.type,
  country: OfferSchema.properties.country,
  description: OfferSchema.properties.description,
  language: OfferSchema.properties.language,
  limitToRefund: OfferSchema.properties.limitToRefund,
  supportEmail: OfferSchema.properties.supportEmail,
  showTimer: OfferSchema.properties.showTimer,
  requiredAddress: Type.Optional(OfferSchema.properties.requiredAddress),
  checkoutImages: OfferSchema.properties.checkoutImages,
  productType: ProductSchema.properties.type,
  offerSupportEmailId: OfferSchema.properties.offerSupportEmailId,
  paymentConfig: Type.Optional(OfferSchema.properties.paymentMethods),
  defaultInstallment: OfferSchema.properties.defaultInstallment,
  membershipData: Type.Optional(
    Type.Composite([
      Nullable(ProductsDeliverableMembershipSchema),
      Type.Object({ url: DeliverableSchema.properties.url }),
    ]),
  ),
  deliverables: Type.Optional(Type.Array(GetDeliverable)),
  coproductions: Type.Optional(Type.Array(Coproduction)),
})

export type GetOfferRules = Static<typeof GetOfferRules>
export const GetOfferRules = Type.Object({
  type: OfferSchema.properties.type,
  description: OfferSchema.properties.description,
  supportEmail: OfferSchema.properties.supportEmail,
  deliverables: Type.Array(GetDeliverable),
  externalUrl: OfferSchema.properties.externalUrl,
})

export type CreateOffer = Static<typeof CreateOffer>
export const CreateOffer = Type.Object({
  productId: OfferSchema.properties.productId,
  name: OfferSchema.properties.name,
  type: Type.Optional(OfferSchema.properties.type),
  currency: OfferSchema.properties.currency,
  originalPrice: OfferSchema.properties.originalPrice,
  newPrice: OfferSchema.properties.newPrice,
  externalUrl: OfferSchema.properties.externalUrl,
  isMain: OfferSchema.properties.isMain,
  description: OfferSchema.properties.description,
  language: OfferSchema.properties.language,
  country: OfferSchema.properties.country,
  limitToRefund: OfferSchema.properties.limitToRefund,
  showTimer: Type.Optional(OfferSchema.properties.showTimer),
  paymentConfig: Type.Optional(OfferSchema.properties.paymentMethods),
  requiredAddress: Type.Optional(OfferSchema.properties.requiredAddress),
})

export type UpdateOfferPayment = Static<typeof UpdateOfferPayment>
export const UpdateOfferPayment = Type.Union([
  Type.Object({
    externalUrl: OfferSchema.properties.externalUrl,
    paymentConfig: Type.Optional(Type.Null()),
  }),
  Type.Object({
    externalUrl: Type.Optional(Type.Null()),
    paymentConfig: OfferSchema.properties.paymentMethods,
  }),
])

export type UpdateOfferCoproduction = Static<typeof UpdateOfferCoproduction>
export const UpdateOfferCoproduction = Type.Union([
  Type.Object({
    defaultCommission: Type.Optional(Type.Null()),
    affiliations: Type.Optional(Type.Null()),
  }),
  Type.Object({
    defaultCommission: OfferSchema.properties.defaultCommission,
    affiliations: Type.Array(
      Type.Object({
        // commission: AffiliationSchema.properties.commission,
        // email: AffiliationSchema.properties.email,
      }),
    ),
  }),
])

export type UpdateOffer = Static<typeof UpdateOffer>
export const UpdateOffer = Type.Composite([
  Type.Object({
    name: OfferSchema.properties.name,
    type: OfferSchema.properties.type,
    country: OfferSchema.properties.country,
    description: OfferSchema.properties.description,
    language: OfferSchema.properties.language,
    limitToRefund: OfferSchema.properties.limitToRefund,
    offerSupportEmailId: Nullable(Type.String()),
    productType: ProductSchema.properties.type,
    currency: OfferSchema.properties.currency,
    originalPrice: OfferSchema.properties.originalPrice,
    newPrice: OfferSchema.properties.newPrice,
    requiredAddress: Type.Optional(OfferSchema.properties.requiredAddress),
    showTimer: Type.Optional(OfferSchema.properties.showTimer),
    coproductions: Type.Optional(Type.Array(Coproduction)),
    defaultInstallment: OfferSchema.properties.defaultInstallment,
  }),
  UpdateOfferPayment,
  UpdateOfferCoproduction,
])

export type UpdateCheckoutImages = Static<typeof UpdateCheckoutImages>
export const UpdateCheckoutImages = OfferSchema.properties.checkoutImages

export type OffersSupportEmailPublicSchema = Static<typeof OffersSupportEmailPublicSchema>
export const OffersSupportEmailPublicSchema = Type.Omit(OffersSupportEmailSchema, ['token'])
