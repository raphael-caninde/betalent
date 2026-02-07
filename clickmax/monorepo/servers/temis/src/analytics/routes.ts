import { tp } from '@clickmax/api-utils'
import {
  AnalyzeFunnelPerformanceBody,
  CloakersPageResponse,
  DashboardPageResponse,
  FunnelsPageResponse,
  PagesPageResponse,
  PostFunnelsResponse,
  ShowAnalyticsForPagesParams,
} from './models.js'

export const analyticsRoutes = tp(async (scope) => {
  scope.get(
    '/analytics/page/pages',
    {
      schema: {
        tags: ['Analytics'],
        operationId: 'getPagesAnalytics',
        querystring: ShowAnalyticsForPagesParams,
        response: {
          '2xx': PagesPageResponse,
        },
      },
      onRequest: scope.authorize,
    },
    async function (req) {
      return await this.services.analyticsService.getPagesAnalytics({
        projectSlug: req.query.projectSlug,
        ownerId: req.session.user.id,
        template: req.session.user.template,
      })
    },
  )

  scope.get(
    '/analytics/page/cloakers',
    {
      schema: {
        tags: ['Analytics'],
        operationId: 'getCloakersAnalytics',
        querystring: ShowAnalyticsForPagesParams,
        response: {
          '2xx': CloakersPageResponse,
        },
      },
      onRequest: scope.authorize,
    },
    async function (req) {
      return await this.services.analyticsService.getCloakersAnalytics({
        projectSlug: req.query.projectSlug,
        ownerId: req.session.user.id,
      })
    },
  )

  scope.get(
    '/analytics/page/funnels',
    {
      schema: {
        tags: ['Analytics'],
        operationId: 'getFunnelsAnalytics',
        querystring: ShowAnalyticsForPagesParams,
        response: {
          '2xx': FunnelsPageResponse,
        },
      },
      onRequest: scope.authorize,
    },
    async function (req) {
      return await this.services.analyticsService.getFunnelsAnalytics({
        projectSlug: req.query.projectSlug,
        ownerId: req.session.user.id,
      })
    },
  )

  scope.get(
    '/analytics/page/dashboard',
    {
      schema: {
        tags: ['Analytics'],
        operationId: 'getDashboardAnalytics',
        response: {
          '2xx': DashboardPageResponse,
        },
      },
      onRequest: scope.authorize,
    },
    async function (req) {
      return await this.services.analyticsService.getDashboardAnalytics(req.session.user.id)
    },
  )

  scope.post(
    '/analytics/funnels/performance',
    {
      schema: {
        tags: ['Analytics'],
        operationId: 'analyzeFunnelPerformance',
        body: AnalyzeFunnelPerformanceBody,
        response: {
          '2xx': PostFunnelsResponse,
        },
      },
      onRequest: scope.authorize,
    },
    async function (req) {
      return await this.services.analyticsService.analyzeFunnelPerformance(
        {
          sellerId: req.session.user.id,
          areFeesApplied: req.body.areFeesApplied ?? true,
          funnelId: req.body.funnelId,
          period: req.body.period,
          edges: req.body.edges || [],
          nodes: req.body.nodes || [],
        },
        req.session.user.id,
        req.log,
      )
    },
  )
})
