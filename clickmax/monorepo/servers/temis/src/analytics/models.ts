import { StringEnum, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type ShowAnalyticsForPagesParams = Static<typeof ShowAnalyticsForPagesParams>
export const ShowAnalyticsForPagesParams = Type.Object({
  projectSlug: Type.String(),
})

export type GetPagesParams = Static<typeof GetPagesParams>
export const GetPagesParams = Type.Object({
  projectSlug: Type.String(),
  ownerId: Uuid,
  template: Type.Optional(Type.Boolean()),
})

export type PagesPageResponse = Static<typeof PagesPageResponse>
export const PagesPageResponse = Type.Object({
  uniqueViews: Type.Number(),
  uniqueViewsLastMonth: Type.Number(),
  totalViews: Type.Number(),
  totalViewsLastMonth: Type.Number(),
  pages: Type.Number(),
})

export type GetCloakersParams = Static<typeof GetCloakersParams>
export const GetCloakersParams = Type.Object({
  projectSlug: Type.String(),
  ownerId: Uuid,
})

export type CloakersPageResponse = Static<typeof CloakersPageResponse>
export const CloakersPageResponse = Type.Object({
  cloakers: Type.Number(),
  cloakersAllowed: Type.Number(),
  cloakersBlocked: Type.Number(),
})

export type GetFunnelsParams = Static<typeof GetFunnelsParams>
export const GetFunnelsParams = Type.Object({
  projectSlug: Type.String(),
  ownerId: Uuid,
})

export type FunnelsPageResponse = Static<typeof FunnelsPageResponse>
export const FunnelsPageResponse = Type.Object({
  uniqueViews: Type.Number({ default: 0 }),
  sales: Type.Number({ default: 0 }),
  revenue: Type.Number({ default: 0 }),
  registers: Type.Number({ default: 0 }),
  buyers: Type.Number({ default: 0 }),
  averageTicket: Type.Number({ default: 0 }),
})

export type GetDashboardParams = Static<typeof GetDashboardParams>
export const GetDashboardParams = Type.Object({
  ownerId: Uuid,
})

export type DashboardPageResponse = Static<typeof DashboardPageResponse>
export const DashboardPageResponse = Type.Object({
  sales: Type.Number({ default: 0 }),
  revenue: Type.Number({ default: 0 }),
  salesPercentage: Type.Number({ default: 0 }),
  revenuePercentage: Type.Number({ default: 0 }),
})

export type Period = Static<typeof Period>
export const Period = Type.Object({
  startDate: Type.Date(),
  endDate: Type.Date(),
})

export type PeriodUnion = Static<typeof PeriodUnion>
export const PeriodUnion = Type.Union([
  Type.Object({
    startDate: Type.String(),
    endDate: Type.String(),
  }),
  Type.Number(),
])

export type PageData = Static<typeof PageData>
export const PageData = Type.Object({
  id: Type.Optional(Uuid),
  type: Type.Optional(Type.String()),
  funnelNodeId: Type.Optional(Type.String()),
})

export type NodeData = Static<typeof NodeData>
export const NodeData = Type.Object({
  id: Uuid,
  type: Type.String(),
})

export type EdgeData = Static<typeof EdgeData>
export const EdgeData = Type.Object({
  source: Type.String(),
  sourcePageId: Type.Optional(Uuid),
  sourceSlug: Type.String(),
  target: Type.String(),
  targetPageId: Type.Optional(Uuid),
  targetSlug: Type.String(),
})

export type AnalyzeFunnelPerformanceBody = Static<typeof AnalyzeFunnelPerformanceBody>
export const AnalyzeFunnelPerformanceBody = Type.Object({
  projectId: Uuid,
  funnelId: Uuid,
  domain: Type.String(),
  path: Type.String(),
  period: PeriodUnion,
  areFeesApplied: Type.Optional(Type.Boolean({ default: true })),
  nodes: Type.Optional(Type.Array(NodeData)),
  edges: Type.Optional(Type.Array(EdgeData)),
})

export type GetFunnelAnalyticsParams = Static<typeof GetFunnelAnalyticsParams>
export const GetFunnelAnalyticsParams = Type.Object({
  sellerId: Uuid,
  funnelId: Uuid,
  period: PeriodUnion,
  areFeesApplied: Type.Boolean({ default: true }),
  nodes: Type.Optional(Type.Array(NodeData)),
  edges: Type.Optional(Type.Array(EdgeData)),
})

export type FunnelAnalyticsResponse = Static<typeof FunnelAnalyticsResponse>
export const FunnelAnalyticsResponse = Type.Object({
  funnelId: Uuid,
})

export type CalculatePeriodsResponse = Static<typeof CalculatePeriodsResponse>
export const CalculatePeriodsResponse = Type.Object({
  currentPeriod: Type.Object({
    startDate: Type.Date(),
    endDate: Type.Date(),
  }),
  previousPeriod: Type.Object({
    startDate: Type.Date(),
    endDate: Type.Date(),
  }),
  currentPeriodDays: Type.Number(),
  previousPeriodDays: Type.Number(),
})

export type FunnelData = Static<typeof FunnelData>
export const FunnelData = Type.Object({
  nodes: Type.Array(NodeData),
  edges: Type.Array(EdgeData),
  pages: Type.Array(PageData),
})

export type ExtractedPageData = Static<typeof ExtractedPageData>
export const ExtractedPageData = Type.Object({
  pageIds: Type.Array(Uuid),
  pageSalesIds: Type.Array(Uuid),
  pageLeadsIds: Type.Array(Uuid),
  nodePage: Type.Record(Type.String(), Type.String()),
})

export type SalesSummary = Static<typeof SalesSummary>
export const SalesSummary = Type.Object({
  totalSales: Type.Number(),
  totalAmount: Type.Number(),
  recurringSales: Type.Number(),
  totalAmountRecurringSales: Type.Number(),
})

export type PageSalesData = Static<typeof PageSalesData>
export const PageSalesData = Type.Object({
  trackings: Type.Array(
    Type.Record(
      Type.String(),
      Type.Object({
        normalAmount: Type.Number(),
        recurringAmount: Type.Number(),
        totalAmount: Type.Number(),
      }),
    ),
  ),
  salesSummary: SalesSummary,
})

export type SalesData = Static<typeof SalesData>
export const SalesData = Type.Object({
  salesSummary: SalesSummary,
  pages: Type.Record(Type.String(), PageSalesData),
})

export type TransactionAmountsByTrackingIds = Static<typeof TransactionAmountsByTrackingIds>
export const TransactionAmountsByTrackingIds = Type.Object({
  normal: Type.Record(Type.String(), Type.Number()),
  recurring: Type.Record(Type.String(), Type.Number()),
})

export type Subscription = Static<typeof Subscription>
export const Subscription = Type.Object({
  subscriptionId: Uuid,
  trackingId: Type.Optional(Uuid),
  transactions: Type.Array(
    Type.Object({
      transactionId: Type.Optional(Uuid),
      amount: Type.Optional(Type.Number()),
      status: Type.Optional(Type.String()),
      ownerId: Uuid,
    }),
  ),
  affiliateSplits: Type.Array(
    Type.Object({
      affiliateAmount: Type.Optional(Type.Number()),
      affiliateId: Uuid,
    }),
  ),
  coproductionSplits: Type.Array(
    Type.Object({
      coproductionAmount: Type.Optional(Type.Number()),
      coproducerId: Uuid,
    }),
  ),
  clickmaxFeeSplit: Type.Number(),
})

export type Transaction = Static<typeof Transaction>
export const Transaction = Type.Object({
  transactionId: Uuid,
  amount: Type.Number(),
  affiliateSplits: Type.Array(
    Type.Object({
      affiliateAmount: Type.Number(),
      affiliateId: Uuid,
    }),
  ),
  coproductionSplits: Type.Array(
    Type.Object({
      coproductionAmount: Type.Number(),
      coproducerId: Uuid,
    }),
  ),
  clickmaxFeeSplit: Type.Number(),
  trackingId: Type.Optional(Uuid),
})

export type ProcessedTransaction = Static<typeof ProcessedTransaction>
export const ProcessedTransaction = Type.Object({
  transactionId: Uuid,
  trackingId: Uuid,
  netAmount: Type.Number(),
  type: StringEnum(['normal', 'recurring']),
})

export type FunnelDetailsResponse = Static<typeof FunnelDetailsResponse>
export const FunnelDetailsResponse = Type.Object({
  absolutes: Type.Object({
    viewsCurrentMonth: Type.Number(),
    viewsLastMonth: Type.Number(),
    clicksCurrentMonth: Type.Number(),
    clicksLastMonth: Type.Number(),
  }),
  multiples: Type.Array(
    Type.Object({
      pageId: Uuid,
      viewsCurrentMonth: Type.Number(),
    }),
  ),
})

export type AnalyticsData = Static<typeof AnalyticsData>
export const AnalyticsData = Type.Object({
  fromPageId: Uuid,
  toPageId: Uuid,
  uniqueViews: Type.Number(),
})

export type MultiplesData = Static<typeof MultiplesData>
export const MultiplesData = Type.Object({
  pageId: Uuid,
  viewsCurrentMonth: Type.Number(),
})

export type AbsolutesData = Static<typeof AbsolutesData>
export const AbsolutesData = Type.Object({
  leadsCurrentPeriod: Type.Number(),
  leadsPreviousPeriod: Type.Number(),
})

export type AbsoluteViewsData = Static<typeof AbsoluteViewsData>
export const AbsoluteViewsData = Type.Object({
  viewsCurrentMonth: Type.Number(),
  viewsLastMonth: Type.Number(),
  clicksCurrentMonth: Type.Number(),
  clicksLastMonth: Type.Number(),
})

export type PageLeadsData = Static<typeof PageLeadsData>
export const PageLeadsData = Type.Object({
  pageId: Type.Union([Uuid, Type.Null()]),
  total: Type.Number(),
})

export type BuildResponseParams = Static<typeof BuildResponseParams>
export const BuildResponseParams = Type.Object({
  absolutes: AbsolutesData,
  absoluteViews: AbsoluteViewsData,
  pageSales: Type.Object({
    salesCurrentPeriod: SalesData,
    salesLastPeriod: SalesData,
  }),
  pageLeads: Type.Array(PageLeadsData),
  funnelNodes: Type.Record(Type.String(), Type.Number()),
  nodes: Type.Array(NodeData),
  nodePage: Type.Record(Type.String(), Type.String()),
  analyticsData: Type.Array(AnalyticsData),
  edges: Type.Array(
    Type.Object({
      sourcePageId: Type.Union([Uuid, Type.Undefined()]),
      targetPageId: Type.Union([Uuid, Type.Undefined()]),
      source: Type.String(),
      sourceSlug: Type.String(),
      target: Type.String(),
      targetSlug: Type.String(),
    }),
  ),
  nodeInfos: Type.Record(Type.String(), Type.Union([Type.Literal('leads'), Type.Literal('sales')])),
})

export type PostFunnelsResponse = Static<typeof PostFunnelsResponse>
export const PostFunnelsResponse = Type.Object({
  sales: Type.Number(),
  salesPercent: Type.Number(),
  recurringSales: Type.Number(),
  recurringSalesPercent: Type.Number(),
  revenue: Type.Number(),
  revenuePercent: Type.Number(),
  averageTicket: Type.Number(),
  averageTicketPercent: Type.Number(),
  leads: Type.Number(),
  leadsPercent: Type.Number(),
  uniqueViews: Type.Number(),
  uniqueViewsPercent: Type.Number(),
  earningsPerClick: Type.Number(),
  earningsPerClickPercent: Type.Number(),
  nodes: Type.Array(
    Type.Object({
      id: Uuid,
      uniqueViews: Type.Number(),
      sales: Type.Number(),
      revenue: Type.Number(),
      leads: Type.Optional(Type.Number()),
    }),
  ),
  edges: Type.Array(
    Type.Object({
      traffic: Type.Number(),
      trafficPercent: Type.Number(),
      source: Type.String(),
      target: Type.String(),
    }),
  ),
})
