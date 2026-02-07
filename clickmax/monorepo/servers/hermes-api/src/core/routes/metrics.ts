import { tp } from '@clickmax/api-utils'
import {
  LeadOpenedMessageCountRowSchema,
  MessageMetricsOutputSchema,
  MetrifyMessagesFilterSchema,
  PlatformAndNSchema,
} from '@clickmax/hermes-core'
import { Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const metricsRoutes = tp(async (scope) => {
  scope.post(
    '/metrics/messages',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'loadMessageMetrics',
        body: Type.Object({
          leadIds: Type.Optional(Type.Array(Uuid)),
          filter: MetrifyMessagesFilterSchema,
        }),
        response: {
          '2xx': MessageMetricsOutputSchema,
        },
      },
    },
    async function (req) {
      const data = this.coreServices.analytics.metrifyMessagesByLeads(
        req.session.user.id,
        req.body.filter,
        false,
      )

      return this.coreServices.analytics.groupMessagesMetrics(data, false)
    },
  )

  scope.post(
    '/metrics/messages/list',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'loadMessageMetricsByListIds',
        body: Type.Object({
          listIds: Type.Array(Uuid),
          filter: MetrifyMessagesFilterSchema,
        }),
        response: {
          '2xx': MessageMetricsOutputSchema,
        },
      },
    },
    async function (req) {
      const data = this.coreServices.analytics.metrifyMessagesByLists(
        req.session.user.id,
        req.body.listIds,
        req.body.filter,
        false,
      )

      return this.coreServices.analytics.groupMessagesMetrics(data, false)
    },
  )

  scope.post(
    '/metrics/messages/lists-preview',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'loadMessageMetricsPreviewByListIds',
        body: Type.Object({
          listIds: Type.Array(Uuid),
          filter: MetrifyMessagesFilterSchema,
        }),
        response: {
          '2xx': Type.Record(Uuid, MessageMetricsOutputSchema),
        },
      },
    },
    async function (req) {
      return this.coreServices.analytics.loadMessageMetricsPreviewByListIds(
        req.session.user.id,
        req.body.listIds,
        req.body.filter,
      )
    },
  )

  scope.post(
    '/metrics/messages/leads-preview',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'loadMessageMetricsPreviewByLeadIds',
        body: Type.Object({
          leadIds: Type.Array(Uuid),
          filter: MetrifyMessagesFilterSchema,
        }),
        response: {
          '2xx': Type.Record(Uuid, MessageMetricsOutputSchema),
        },
      },
    },
    async function (req) {
      const data = this.coreServices.analytics.metrifyMessagesByLeads(
        req.session.user.id,
        req.body.filter,
        true,
        req.body.leadIds,
      )

      return this.coreServices.analytics.groupMessagesMetrics(data, true)
    },
  )

  scope.post(
    '/metrics/messages/last-opened',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'loadLastOpenedMessages',
        body: Type.Composite([
          PlatformAndNSchema,
          Type.Partial(Type.Object({ leadIds: Type.Array(Uuid) })),
        ]),
        response: {
          '2xx': LeadOpenedMessageCountRowSchema,
        },
      },
    },
    async function (req) {
      const data = await this.coreServices.analytics.countLeadsOpenedLastNMessagesByLeads(
        req.session.user.id,
        req.body.platform,
        req.body.n,
        req.body.leadIds,
      )

      return this.coreServices.analytics.groupLeadsOpenedLastNMessages(data)
    },
  )

  scope.post(
    '/metrics/messages/last-opened/list',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Analytics'],
        operationId: 'loadLastOpenedMessagesByListIds',
        body: Type.Composite([PlatformAndNSchema, Type.Object({ listIds: Type.Array(Uuid) })]),
        response: {
          '2xx': LeadOpenedMessageCountRowSchema,
        },
      },
    },
    async function (req) {
      const data = await this.coreServices.analytics.countLeadsOpenedLastNMessagesByLists(
        req.session.user.id,
        req.body.platform,
        req.body.n,
        req.body.listIds,
      )

      return this.coreServices.analytics.groupLeadsOpenedLastNMessages(data)
    },
  )
})
