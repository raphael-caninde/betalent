import { DateOrStrSchema } from '@clickmax/models/base'
import { DeliverableSchema, OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type GetDeliverable = Static<typeof GetDeliverable>
export const GetDeliverable = Type.Object({
  id: DeliverableSchema.properties.id,
  url: DeliverableSchema.properties.url,
  title: DeliverableSchema.properties.title,
  description: DeliverableSchema.properties.description,
  type: DeliverableSchema.properties.type,
  size: DeliverableSchema.properties.size,
  category: DeliverableSchema.properties.category,
  links: Type.Optional(DeliverableSchema.properties.links),
  event: DeliverableSchema.properties.event,
  email: DeliverableSchema.properties.email,
  membership: DeliverableSchema.properties.membership,
  createdAt: DateOrStrSchema,
})

export type CreateDeliverable = Static<typeof CreateDeliverable>
export const CreateDeliverable = Type.Intersect([
  Type.Object({
    offerId: OfferSchema.properties.id,
  }),
  Type.Union([
    Type.Object({
      url: DeliverableSchema.properties.url,
      title: DeliverableSchema.properties.title,
      description: DeliverableSchema.properties.description,
      type: DeliverableSchema.properties.type,
      size: DeliverableSchema.properties.size,
      category: Type.Literal('file'),
    }),
    Type.Object({
      links: DeliverableSchema.properties.links,
      category: Type.Literal('link'),
    }),
    Type.Object({
      event: DeliverableSchema.properties.event,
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
])
