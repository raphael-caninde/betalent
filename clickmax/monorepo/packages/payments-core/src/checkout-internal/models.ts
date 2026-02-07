import { BuyerSchema } from '@clickmax/models/payments'
import { AddressSchema } from '@clickmax/payments-events'
import { type Static, Type } from '@sinclair/typebox'

export type ExternalCodeKeys = Static<typeof ExternalCodeKeys>
export const ExternalCodeKeys = Type.Union([
  Type.Literal('ticto_code'),
  Type.Literal('hotmart_code'),
  Type.Literal('stripe_code'),
  Type.Literal('tmb_code'),
])

export type ExternalPlatform = Static<typeof ExternalPlatform>
export const ExternalPlatform = Type.Union([
  Type.Literal('ticto'),
  Type.Literal('hotmart'),
  Type.Literal('stripe'),
  Type.Literal('tmb'),
])

export type InternalCheckoutOfferType = Static<typeof InternalCheckoutOfferType>
export const InternalCheckoutOfferType = Type.Object({
  id: Type.String(),
  name: Type.String(),
  hash: Type.String(),
  paymentMethods: Type.Object({
    recurrence: Type.Union([
      Type.Object({
        duration: Type.Number(),
        interval: Type.Number(),
        frequency: Type.String(),
        tolerancePeriod: Type.Number(),
        gracePeriod: Type.Number(),
      }),
      Type.Null(),
    ]),
  }),
  projectId: Type.String(),
  productId: Type.String(),
  additionalInfo: Type.Record(Type.String(), Type.Unknown()),
  newPrice: Type.Union([Type.Number(), Type.Null()]),
  originalPrice: Type.Number(),
  ownerId: Type.String(),
})

export type InternalCheckout = Static<typeof InternalCheckout>
export const InternalCheckout = Type.Intersect([
  Type.Object({
    ownerId: Type.String(),
    platform: Type.String(),
    buyer: Type.Object({
      name: BuyerSchema.properties.name,
      email: BuyerSchema.properties.email,
      document: Type.Optional(Type.String()),
      telephone: Type.Object({
        countryCode: Type.Optional(Type.String()),
        areaCode: Type.Optional(Type.String()),
        number: Type.Optional(Type.String()),
      }),
      address: Type.Optional(AddressSchema),
      code: Type.Optional(Type.String()),
    }),
    status: Type.String(),
    value: Type.Number(),
    product: Type.String(),
    offer: Type.String(),
    order: Type.String(),
    transaction: Type.String(),
    subscription: Type.Optional(Type.String()),
    platformExternalId: Type.Optional(Type.String()), // To accept multiple API accounts
    method: Type.String(),
    installments: Type.Optional(Type.Number()),
    trial: Type.Optional(Type.Number()), // In days
    accessFor: Type.Optional(Type.Number()), // In days
    subscriptionInterval: Type.Optional(Type.Number()), // In months
    canceledAt: Type.Optional(Type.String()), // ISO date string
    createdAt: Type.Optional(Type.String()), // ISO date string
  }),
])
