import { DateSchema, Uuid } from '@clickmax/models/base'
import { BuyerSchema, GatewayBuyerCardSchema, TransactionSchema } from '@clickmax/models/payments'
import { OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type CreateOrUpdateBuyer = Static<typeof CreateOrUpdateBuyer>
export const CreateOrUpdateBuyer = Type.Object({
  name: BuyerSchema.properties.name,
  email: BuyerSchema.properties.email,
  document: BuyerSchema.properties.document,
  address: BuyerSchema.properties.address,
  telephone: BuyerSchema.properties.telephone,
  visitors: BuyerSchema.properties.visitors,
  leadId: BuyerSchema.properties.leadId,
  buyerId: Type.Optional(Type.String()),
})

export type OneClickBuyPayload = Static<typeof OneClickBuyPayload>
export const OneClickBuyPayload = Type.Object({
  gatewayId: Type.String(),
  buyerId: Type.String(),
  cardId: Type.Optional(Type.String()),
  leadId: Type.Optional(Type.String()),
})

export type GetBuyerCards = Static<typeof GetBuyerCards>
export const GetBuyerCards = Type.Array(
  Type.Object({
    id: GatewayBuyerCardSchema.properties.id,
    brand: GatewayBuyerCardSchema.properties.brand,
    lastDigits: GatewayBuyerCardSchema.properties.lastDigits,
    isDefault: GatewayBuyerCardSchema.properties.isDefault,
  }),
)

const Invoice = Type.Object({
  id: TransactionSchema.properties.id,
  amount: TransactionSchema.properties.amount,
  createdAt: TransactionSchema.properties.createdAt,
})

const Purchase = Type.Object({
  id: Uuid,
  thumbnail: Type.String(),
  name: OfferSchema.properties.name,
  amount: TransactionSchema.properties.amount,
  expireAt: DateSchema,
  card: Type.Optional(
    Type.Object({
      id: Uuid,
      brand: GatewayBuyerCardSchema.properties.brand,
      lastDigits: GatewayBuyerCardSchema.properties.lastDigits,
    }),
  ),
  invoices: Type.Array(Invoice),
})

export type GetBuyerPurchases = Static<typeof GetBuyerPurchases>
export const GetBuyerPurchases = Type.Object({
  plans: Type.Array(
    Type.Composite([
      Purchase,
      Type.Object({
        type: Type.Union([Type.Literal('transaction'), Type.Literal('subscription')]),
      }),
    ]),
  ),
  addons: Type.Array(Purchase),
})
