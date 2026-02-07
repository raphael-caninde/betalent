import { DateOrStrSchema, DateSchema, Nullable, PaginateInputSchema } from '@clickmax/models/base'
import {
  DeliverableSchema,
  OfferSchema,
  OfferStatusSchema,
  OffersOrderBy,
} from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type AggregatorsResponse = Static<typeof AggregatorsResponse>
export const AggregatorsResponse = Type.Intersect([
  Type.Record(OfferStatusSchema, Type.Integer({ minimum: 0 })),
  Type.Object({
    pendingModeration: Type.Integer({ minimum: 0 }),
  }),
])

export type GetProductsResponse = Static<typeof GetProductsResponse>
export const GetProductsResponse = Type.Object({
  id: OfferSchema.properties.id,
  product: OfferSchema.properties.name,
  createdAt: OfferSchema.properties.createdAt,
  owner: Type.String(),
  price: Type.Integer({ minimum: 0 }),
  status: OfferSchema.properties.status,
  moderatedAt: Nullable(DateSchema),
  firstSaleAt: Nullable(DateSchema),
  salesCount: Type.Integer({ minimum: 0 }),
  pendingModeration: Type.Boolean({ default: false }),
})

export type GetProductResponse = Static<typeof GetProductResponse>
export const GetProductResponse = Type.Object({
  hash: OfferSchema.properties.hash,
  name: OfferSchema.properties.name,
  type: OfferSchema.properties.type,
  externalUrl: OfferSchema.properties.externalUrl,
  internalUrl: Type.Optional(Type.String()),
  description: OfferSchema.properties.description,
  originalPrice: OfferSchema.properties.originalPrice,
  newPrice: OfferSchema.properties.newPrice,
  refusedReason: OfferSchema.properties.refusedReason,
  deliverables: Type.Array(
    Type.Intersect([
      Type.Object({
        id: DeliverableSchema.properties.id,
        createdAt: DateOrStrSchema,
      }),
      Type.Union([
        Type.Object({
          title: DeliverableSchema.properties.title,
          description: DeliverableSchema.properties.description,
          type: DeliverableSchema.properties.type,
          size: DeliverableSchema.properties.size,
          url: DeliverableSchema.properties.url,
          category: Type.Literal('file'),
        }),
        Type.Object({
          links: DeliverableSchema.properties.links,
          category: Type.Literal('link'),
        }),
        Type.Object({
          event: DeliverableSchema.properties.event,
          url: DeliverableSchema.properties.url,
          category: Type.Literal('event'),
        }),
        Type.Object({
          email: DeliverableSchema.properties.email,
          category: Type.Literal('email'),
        }),
        Type.Object({
          membership: DeliverableSchema.properties.membership,
          category: Type.Literal('membership'),
        }),
      ]),
    ]),
  ),
  owner: Type.String(),
  aggregators: AggregatorsResponse,
})

export type UpdateProductRequest = Static<typeof UpdateProductRequest>
export const UpdateProductRequest = Type.Object({
  status: OfferSchema.properties.status,
  refusedReason: Type.Optional(Type.Array(OfferSchema.properties.refusedReason)),
  internalNotes: Type.Optional(OfferSchema.properties.internalNotes),
})

const EnumDateFilter = Type.Enum({
  TODAY: 'today',
  LAST_15_DAYS: 'last15Days',
  LAST_30_DAYS: 'last30Days',
  LAST_YEAR: 'lastYear',
})

export type GetProductRequest = Static<typeof GetProductRequest>
export const GetProductRequest = PaginateInputSchema({
  status: Type.Optional(Type.Array(OfferSchema.properties.status)),
  pendingModeration: Type.Optional(Type.Boolean()),
  // Vai filtrar pelo nome da oferta e do usuário
  name: Type.Optional(Type.String()),
  dateFilter: Type.Optional(EnumDateFilter),
  refusedReason: Type.Optional(OfferSchema.properties.refusedReason),
  orderBy: Type.Optional(OffersOrderBy),
})

export type AggregatorsRequest = Static<typeof AggregatorsRequest>
export const AggregatorsRequest = Type.Object({
  dateFilter: Type.Optional(EnumDateFilter),
})
