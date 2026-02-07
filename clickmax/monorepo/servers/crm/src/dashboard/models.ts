import { Nullable, Uuid } from '@clickmax/models/base'
import { LeadsSchema } from '@clickmax/models/crm'
import { OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type FunnelStats = Static<typeof FunnelStatsSchema>

const FunnelStatsSchema = Type.Object({
  totalVisitors: Type.Number(),
  totalLeads: Type.Number(),
  totalMessagesSent: Type.Number(),
  totalEngagedContacts: Type.Number(),
  totalOfferViews: Type.Number(),
  totalProductsSold: Type.Number(),
  totalInSales: Type.Number(),
  averageTicket: Type.Number(),
})

const FunnelSalesHistoryEntrySchema = Type.Object({
  label: Type.String(),
  leads: Type.Number(),
  transactions: Type.Number(),
  messagesSent: Type.Number(),
  averageTicket: Type.Number(),
})

export const FunnelAnalyticsSchema = Type.Object({
  steps: FunnelStatsSchema,
  stats: FunnelStatsSchema,
  salesHistory: Type.Array(FunnelSalesHistoryEntrySchema),
})

const ProductSalesSchema = Type.Object({
  name: Type.String(),
  totalSales: Type.Number(),
  yearSales: Type.Number(),
  lastSaleMonth: Type.String(),
  lastSaleYear: Type.String(),
})

export const ProductsOverviewSchema = Type.Object({
  totalProductsRegistered: Type.Number(),
  totalProductsSold: Type.Number(),
  topProducts: Type.Array(ProductSalesSchema),
})

export const SimplePageSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  funnelId: Type.Optional(Uuid),
  projectId: Nullable(Uuid),
})

export const SimpleFunnelSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
})

export const SimpleLeadSchema = Type.Pick(LeadsSchema, ['id', 'name', 'email', 'telephone'])

export const SimpleMessageSchema = Type.Optional(
  Type.Partial(
    Type.Object({
      messageId: Uuid,
      name: Nullable(Type.String()),
      mode: Type.String(),
      platform: Type.String(),
      service: Type.String(),
      emailSubject: Nullable(Type.String()),
      senderEmailAddress: Nullable(Type.String()),
      senderName: Nullable(Type.String()),
    }),
  ),
)

export const SimpleOfferSchema = Type.Optional(
  Type.Partial(
    Type.Composite([OfferSchema, Type.Object({ imageUrl: Type.Optional(Type.String()) })]),
  ),
)

export const SimpleTelegramSchema = Type.Optional(
  Type.Object({
    id: Uuid,
    username: Type.String(),
  }),
)

export const SimpleWhatsappSchema = Type.Optional(
  Type.Object({
    id: Uuid,
    phoneNumber: Type.String(),
  }),
)
export const SalesPagesAnalyticsSchema = Type.Object({
  summary: Type.Object({
    totalPages: Type.Number(),
    totalVisits: Type.Number(),
    averageAccess: Type.Number(),
  }),
  pages: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
      funnelName: Nullable(Type.String()),
      totalVisits: Type.Number(),
      monthlyViews: Type.Array(
        Type.Object({
          label: Type.String(),
          year: Type.Number(),
          count: Type.Number(),
        }),
      ),
    }),
  ),
})

export const FlowOverviewSchema = Type.Object({
  totalExecutions: Type.Number(),
  activeFlows: Type.Number(),
  topFlows: Type.Array(
    Type.Object({
      name: Type.String(),
      executions: Type.Number(),
      reach: Type.Number(),
    }),
  ),
})

export const LeadsDashboardResponseSchema = Type.Object({
  totalFlows: Type.Number(),
  totalEngagedContacts: Type.Number(),
  averageEngagementPercentage: Type.Number(),
  lists: Type.Array(
    Type.Object({
      id: Type.String(),
      name: Type.String(),
      totalContacts: Type.Number(),
      engagementPercentage: Type.Number(),
    }),
  ),
})

export type LeadsDashboardResponse = Static<typeof LeadsDashboardResponseSchema>

const FunnelOverviewSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  description: Nullable(Type.String()),
  imageUrl: Nullable(Type.String()),
  etapas: Type.Number(),
  access: Type.Number(),
  leads: Type.Number(),
  buyers: Type.Number(),
  revenue: Type.Number(),
  averageTicket: Type.Number(),
  conversionAccessToLeads: Type.Number(),
  conversionLeadsToBuyers: Type.Number(),
  conversionAccessToBuyers: Type.Number(),
})

export const FunnelsOverviewResponseSchema = Type.Object({
  totalFunnels: Type.Number(),
  totalRevenue: Type.Number(),
  totalAccess: Type.Number(),
  averageConversion: Type.Number(),
  topFunnel: Nullable(FunnelOverviewSchema),
})

export type FunnelsOverviewResponse = Static<typeof FunnelsOverviewResponseSchema>

export type FunnelSalesOverviewEntry = {
  label: string
  leads: number
  transactions: number
  messagesSent: number
  averageTicket: number
}

export const EMPTY_FUNNELS_OVERVIEW = {
  totalFunnels: 0,
  totalRevenue: 0,
  totalAccess: 0,
  averageConversion: 0,
  topFunnel: null,
} as const

export type FunnelMetadata = {
  id: string
  name: string
  active: boolean
  startNodeId: string | null
  description: string | null
  imageUrl: string | null
}
