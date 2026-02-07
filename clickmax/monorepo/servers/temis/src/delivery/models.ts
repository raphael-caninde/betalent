import { AscDescSchema, DateSchema } from '@clickmax/models/base'
import { BuyerSchema, SellerSchema, TransactionSchema } from '@clickmax/models/payments'
import { DeliverableSchema, OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type GetAllPurchasesDeliveredResponse = Static<typeof GetAllPurchasesDeliveredResponse>
export const GetAllPurchasesDeliveredResponse = Type.Object({
  username: Type.Optional(Type.String()),
  purshases: Type.Array(
    Type.Object({
      id: TransactionSchema.properties.id,
      name: OfferSchema.properties.name,
      type: OfferSchema.properties.type,
      thumbnail: Type.Optional(Type.String()),
    }),
  ),
})

export type GetAllPurchasesDeliveredQuerystring = Static<typeof GetAllPurchasesDeliveredQuerystring>
export const GetAllPurchasesDeliveredQuerystring = Type.Partial(
  Type.Object({
    category: DeliverableSchema.properties.category,
    searchText: Type.String(),
    order: AscDescSchema,
  }),
)

export type GetDeliverablesByTransactionResponse = Static<
  typeof GetDeliverablesByTransactionResponse
>
export const GetDeliverablesByTransactionResponse = Type.Object({
  product: Type.Object({
    type: OfferSchema.properties.type,
    name: OfferSchema.properties.name,
    description: OfferSchema.properties.description,
    supportEmail: OfferSchema.properties.supportEmail,
    thumbnail: Type.Optional(Type.String()),
  }),
  deliverables: Type.Array(
    Type.Union([
      Type.Object({
        id: DeliverableSchema.properties.id,
        title: DeliverableSchema.properties.title,
        type: DeliverableSchema.properties.type,
        url: DeliverableSchema.properties.url,
        category: Type.Literal('file'),
      }),
      Type.Object({
        id: DeliverableSchema.properties.id,
        links: DeliverableSchema.properties.links,
        category: Type.Literal('link'),
      }),
      Type.Object({
        id: DeliverableSchema.properties.id,
        event: DeliverableSchema.properties.event,
        url: DeliverableSchema.properties.url,
        category: Type.Literal('event'),
      }),
      Type.Object({
        id: DeliverableSchema.properties.id,
        link: Type.Optional(Type.String()),
        category: Type.Literal('membership'),
      }),
    ]),
  ),
  transaction: Type.Object({
    shortenCode: Type.String(),
    offerName: OfferSchema.properties.name,
    seller: SellerSchema.properties.firstName,
    supportEmail: OfferSchema.properties.supportEmail,
    amount: TransactionSchema.properties.amount,
    createdAt: TransactionSchema.properties.createdAt,
    paymentDate: TransactionSchema.properties.updatedAt,
    refundDeadline: DateSchema,
  }),
})

export type PartialBuyerSchema = Static<typeof PartialBuyerSchema>
export const PartialBuyerSchema = Type.Pick(BuyerSchema, ['id', 'name', 'email', 'config'])
