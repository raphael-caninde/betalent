import { PaginateInputSchema } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

/**
 * The response schema for the `getClients` operation.
 * Author: Andre von Glehn
 */

// const PageSchema = Type.Object({
//   name: Type.String(),
//   type: Type.String(),
//   slug: Type.String(),
//   published: Type.Boolean(),
// })

const ClientContactInfoSchema = Type.Object({
  name: Type.String(),
  email: Type.String(),
  phone: Type.Optional(Type.String()),
  birthDate: Type.Optional(Type.String({ format: 'date' })),
  address: Type.Optional(Type.String()),
})

// const GatewaySchema = Type.Object({
//   name: Type.String(),
//   isActive: Type.Boolean(),
// })

// const SalesSchema = Type.Object({
//   createdAt: Type.String({ format: 'date-time' }),
//   product: Type.String(),
//   value: Type.Number(),
//   buyer: Type.Object({
//     fullName: Type.String(),
//     email: Type.String(),
//     telephone: Type.String(),
//   }),
//   page: Type.Optional(PageSchema),
//   status: Type.String(),
//   gateway: Type.Optional(GatewaySchema),
// })

const ActivitySchema = Type.Object({
  type: Type.String(),
  date: Type.String({ format: 'date-time' }),
  info: Type.String(),
})

// const LeadSchema = Type.Object({
//   id: Type.String(),
//   name: Type.String(),
//   email: Type.String(),
//   telephone: Type.String(),
//   createdAt: Type.String({ format: 'date-time' }),
// })

const ListSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
  description: Type.String(),
  favorite: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
})

const TagSchema = Type.Object({
  tagId: Type.String(),
  leadId: Type.String(),
  tagName: Type.String(),
  tagSystem: Type.Boolean(),
  tagColor: Type.String(),
  tagCreatedAt: Type.String({ format: 'date-time' }),
})

// const LeadWithTagsSchema = Type.Object({
//   id: Type.String(),
//   name: Type.String(),
//   email: Type.String(),
//   telephone: Type.String(),
//   createdAt: Type.String({ format: 'date-time' }),
//   tags: Type.Array(TagSchema),
// })

export const GetClientsResponse = Type.Object({
  status: Type.String(),
  planExpiration: Type.Optional(Type.String({ format: 'date-time' })),
  contactInfo: Type.Object({
    id: Type.String(),
    name: Type.String(),
    email: Type.String(),
    phone: Type.Optional(Type.String()),
    domain: Type.Optional(
      Type.Object({
        count: Type.Number(),
        hasOwnDomain: Type.Boolean(),
      }),
    ),
    createdAt: Type.String({ format: 'date-time' }),
    updatedAt: Type.String({ format: 'date-time' }),
    lastSeen: Type.String({ format: 'date-time' }),
  }),

  activities: Type.Object({
    revenue: Type.Number(),
    totalLeads: Type.Number(),
    totalFunnels: Type.Number(),
    sellingFunnels: Type.Number(),
    messagesSent: Type.Number(),
    engagement: Type.Number(),
    pageViews: Type.Number(),
  }),
})

export const GetClientsRequest = PaginateInputSchema({
  page: Type.Optional(Type.Number({ minimum: 1, default: 1 })),
  perPage: Type.Optional(Type.Number({ minimum: 1, default: 1000 })),
  order: Type.Optional(
    Type.Union([Type.Literal('asc'), Type.Literal('desc')], { default: 'desc' }),
  ),
  column: Type.Optional(
    Type.Union(
      [
        Type.Literal('lastSeen'),
        Type.Literal('name'),
        Type.Literal('totalLeads'),
        Type.Literal('totalFunnels'),
        Type.Literal('pageViews'),
        Type.Literal('totalMessages'),
      ],
      { default: 'lastSeen' },
    ),
  ),
  searchTerm: Type.Optional(Type.String()),

  makesSales: Type.Optional(Type.Boolean()),
  capturesLeads: Type.Optional(Type.Boolean()),
  hasOwnDomain: Type.Optional(Type.Boolean()),
  createsPages: Type.Optional(Type.Boolean()),
  sendsMessages: Type.Optional(Type.Boolean()),

  minFunnels: Type.Optional(Type.Number({ minimum: 0 })),
  minRevenue: Type.Optional(Type.Number({ minimum: 0 })),
  maxRevenue: Type.Optional(Type.Number({ minimum: 0 })),
  minContacts: Type.Optional(Type.Number({ minimum: 0 })),
  maxContacts: Type.Optional(Type.Number({ minimum: 0 })),
  minEngagement: Type.Optional(Type.Number({ minimum: 0, maximum: 100 })),
  maxEngagement: Type.Optional(Type.Number({ minimum: 0, maximum: 100 })),

  subscribersSince: Type.Optional(Type.String({ format: 'date' })),
  accessedAfter: Type.Optional(Type.String({ format: 'date' })),
  statusFilter: Type.Optional(
    Type.Union([Type.Literal('all'), Type.Literal('blocked'), Type.Literal('non-blocked')], {
      default: 'all',
    }),
  ),
})

const ClientTransactionSchema = Type.Object({
  createdAt: Type.String({ format: 'date-time' }),
  product: Type.String(),
  productName: Type.String(),
  offer: Type.String(),
  offerName: Type.String(),
  type: Type.String(),
  value: Type.Number(),
  status: Type.String(),
  gateway: Type.String(),
})

const ClientInsightsSchema = Type.Object({
  transactionCount: Type.Number(),
  averageTransactionValue: Type.Number(),
  ltv: Type.Number(),
  revenue: Type.Number(),
})

export const GetClientDetailsResponse = Type.Object({
  contactInfo: ClientContactInfoSchema,
  activities: Type.Object({
    revenue: Type.Number(),
    totalLeads: Type.Number(),
    totalFunnels: Type.Number(),
    sellingFunnels: Type.Number(),
    messagesSent: Type.Number(),
    engagement: Type.Number(),
    pageViews: Type.Number(),
  }),
  transactions: Type.Array(ClientTransactionSchema),
  sales: Type.Array(ClientTransactionSchema),
  insights: ClientInsightsSchema,
  lists: Type.Array(ListSchema),
  tags: Type.Array(TagSchema),
})

export const GetClientActivitiesResponse = Type.Object({
  data: Type.Array(ActivitySchema),
  meta: Type.Object({
    total: Type.Number(),
    page: Type.Number(),
    limit: Type.Number(),
    perPage: Type.Number(),
    totalPages: Type.Number(),
    countPages: Type.Number(),
    countItens: Type.Number(),
  }),
})

export type GetClientsRequest = Static<typeof GetClientsRequest>
export type GetClientsResponse = Static<typeof GetClientsResponse>
export type GetClientDetailsResponse = Static<typeof GetClientDetailsResponse>
export type GetClientActivitiesResponse = Static<typeof GetClientActivitiesResponse>
