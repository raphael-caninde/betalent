import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import {
  GetValidatedEmailsMetricsFilter,
  GetValidatedEmailsMetricsOutput,
  UtmOutputSchema,
} from './models.js'

export const AnalyticsRoutes = tp(async (scope) => {
  scope.get(
    '/crm/analytics/get-utm-metrics-by-owner',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'getUtmMetricsByOwner',
        response: {
          '2xx': UtmOutputSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.analytics.getUtmMetrics(req.session.user.id)
    },
  )

  scope.get(
    '/crm/analytics/get-utm-metrics-by-list-id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'getUtmMetricsByListId',
        querystring: Type.Object({
          listId: Type.String(),
        }),
        response: {
          '2xx': UtmOutputSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.analytics.getUtmMetrics(req.session.user.id, req.query.listId)
    },
  )

  scope.get(
    '/crm/analytics/get-validated-emails-metrics',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'getValidatedEmailsMetrics',
        querystring: Type.Object({
          filter: GetValidatedEmailsMetricsFilter,
        }),
        response: {
          '2xx': GetValidatedEmailsMetricsOutput,
        },
      },
    },
    async function (req) {
      return await this.crmServices.analytics.getValidatedEmailsMetrics(
        req.session.user.id,
        req.query.filter,
      )
    },
  )

  scope.get(
    '/crm/analytics/get-validated-emails-metrics-by-list',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'getValidatedEmailsMetricsByList',
        querystring: Type.Object({
          filter: GetValidatedEmailsMetricsFilter,
          listId: Type.String(),
        }),
        response: {
          '2xx': GetValidatedEmailsMetricsOutput,
        },
      },
    },
    async function (req) {
      return await this.crmServices.analytics.getValidatedEmailsMetrics(
        req.session.user.id,
        req.query.filter,
        req.query.listId,
      )
    },
  )
})
