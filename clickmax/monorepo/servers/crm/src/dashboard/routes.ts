import { tp } from '@clickmax/api-utils'
import { Nullable } from '@clickmax/models/base'

import { TagsSchema } from '@clickmax/models/crm'
import { BuyerSchema, TransactionSchema } from '@clickmax/models/payments'
import { ProductSchema } from '@clickmax/models/products'
import { Type } from '@sinclair/typebox'
import { RegisteredLeadActivitySchema } from '../lead-activities/models.js'
import {
  EMPTY_FUNNELS_OVERVIEW,
  FlowOverviewSchema,
  FunnelAnalyticsSchema,
  FunnelsOverviewResponseSchema,
  LeadsDashboardResponseSchema,
  ProductsOverviewSchema,
  SalesPagesAnalyticsSchema,
  SimpleFunnelSchema,
  SimpleLeadSchema,
  SimpleMessageSchema,
  SimpleOfferSchema,
  SimplePageSchema,
  SimpleTelegramSchema,
  SimpleWhatsappSchema,
} from './models.js'

export const DashboardRoutes = tp(async (scope) => {
  scope.get(
    '/dashboard/analytics',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getFunnelAnalytics',
        querystring: Type.Object({
          funnelIds: Type.Optional(Type.Array(Type.String())),
          projectSlug: Type.Optional(Type.String()),
        }),
        tags: ['Funnels'],
        response: {
          '2xx': FunnelAnalyticsSchema,
        },
      },
    },
    async function (req) {
      const { funnelIds, projectSlug } = req.query
      return await this.crmServices.dashboard.getFunnelAnalytics(
        req.session.user.id,
        projectSlug,
        funnelIds ?? [],
      )
    },
  )

  scope.get(
    '/dashboard/activities',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'listRecentActivitiesByOwner',
        querystring: Type.Object(
          {
            funnelIds: Type.Optional(Type.Array(Type.String())),
            projectSlug: Type.Optional(Type.String()),
            limit: Type.Optional(Type.Number({ minimum: 1, maximum: 100, default: 15 })),
          },
          { additionalProperties: true },
        ),
        tags: ['Dashboard'],
        response: {
          '2xx': Type.Array(
            Type.Intersect([
              RegisteredLeadActivitySchema,
              Type.Object({
                translatedEventName: Type.String(),
              }),
              Type.Object({
                offer: SimpleOfferSchema,
                product: Type.Optional(ProductSchema),
                tag: Type.Optional(TagsSchema),
                buyer: Type.Optional(BuyerSchema),
                transaction: Type.Optional(TransactionSchema),
                page: Nullable(SimplePageSchema),
                funnel: Nullable(SimpleFunnelSchema),
                lead: Nullable(SimpleLeadSchema),
                message: SimpleMessageSchema,
                telegram: SimpleTelegramSchema,
                whatsapp: SimpleWhatsappSchema,
              }),
            ]),
          ),
        },
      },
    },
    async function (req) {
      return await this.crmServices.dashboard.getRecentLeadActivities(
        req.session.user.id,
        req.query.limit ?? 15,
      )
    },
  )

  scope.get(
    '/dashboard/products-overview',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'listTopSellingProducts',
        querystring: Type.Object({
          projectSlug: Type.Optional(Type.String()),
        }),
        tags: ['Dashboard'],
        response: {
          '2xx': ProductsOverviewSchema,
        },
      },
    },
    async function (req) {
      const projectSlug = req.query.projectSlug

      return await this.crmServices.dashboard.getTopSellingProducts(
        req.session.user.id,
        projectSlug,
      )
    },
  )

  scope.get(
    '/dashboard/pages-access',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getMostAccessedSalesPages',
        querystring: Type.Object({
          projectSlug: Type.String(),
          limit: Type.Optional(Type.Number({ default: 5 })),
        }),
        tags: ['SalesPages'],
        response: {
          '2xx': SalesPagesAnalyticsSchema,
        },
      },
    },
    async function (req) {
      const { projectSlug, limit } = req.query
      return await this.crmServices.dashboard.getMostAccessedSalesPages(
        req.session.user.id,
        projectSlug,
        limit,
      )
    },
  )

  scope.get(
    '/dashboard/flows-overview',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getFlowsOverview',
        querystring: Type.Object({
          projectSlug: Type.String(),
        }),
        tags: ['Dashboard'],
        response: {
          '2xx': FlowOverviewSchema,
        },
      },
    },
    async function (req) {
      const { projectSlug } = req.query
      return await this.crmServices.dashboard.getFlowsOverview(req.session.user.id, projectSlug)
    },
  )

  scope.get(
    '/dashboard/leads',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getLeadsDashboardData',
        tags: ['Dashboard'],
        response: {
          '2xx': LeadsDashboardResponseSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.dashboard.getLeadsOverview(req.session.user.id)
    },
  )

  scope.get(
    '/dashboard/funnels-overview',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getFunnelsOverview',
        querystring: Type.Object({
          projectSlug: Type.String(),
        }),
        tags: ['Dashboard'],
        response: {
          '2xx': FunnelsOverviewResponseSchema,
        },
      },
    },
    async function (req) {
      const { projectSlug } = req.query

      const result = await this.crmServices.dashboard.getFunnelsOverview(
        req.session.user.id,
        projectSlug,
      )

      return result ?? EMPTY_FUNNELS_OVERVIEW
    },
  )
})
