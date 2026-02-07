import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import {
  DuplicateFunnel,
  DuplicateFunnelInternal,
  FunnelAnalyticsStructure,
  FunnelStructure,
} from './models.js'

export const FunnelStructureRoutes = tp(async (scope) => {
  scope.get(
    '/funnels/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelStructure'],
        operationId: 'getFunnel',
        params: IdSchema,
        response: { '2xx': FunnelStructure },
      },
    },
    async function (req) {
      const funnel = await this.services.funnelStructure.getFunnelStructure(req.params.id)
      return funnel
    },
  )

  scope.get(
    '/funnels/:id/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelStructure'],
        operationId: 'getFunnelInternal',
        params: IdSchema,
        response: { '2xx': FunnelStructure },
      },
    },
    async function (req) {
      const funnel = await this.services.funnelStructure.getFunnelStructure(req.params.id)
      return funnel
    },
  )

  scope.get(
    '/funnels/analytics/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelStructure'],
        operationId: 'analyticsStructure',
        params: IdSchema,
        response: { '2xx': FunnelAnalyticsStructure },
      },
    },
    async function (req) {
      const funnel = await this.services.funnelStructure.analyticsStructure(req.params.id)

      return funnel
    },
  )

  scope.patch(
    '/funnels/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelStructure'],
        operationId: 'createFunnelStructure',
        params: IdSchema,
        body: FunnelStructure,
        response: { '2xx': FunnelStructure },
      },
    },
    async function (req) {
      return await this.services.funnelStructure.createFunnelStructure(
        req.params.id,
        req.headers.cookie!,
        req.body,
        req.log,
      )
    },
  )

  scope.post(
    '/funnels/duplicate',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelStructure'],
        operationId: 'duplicateFunnelStructure',
        body: DuplicateFunnel,
        response: { '2xx': { ok: true } },
      },
    },
    async function (req) {
      const funnel = await this.services.funnelStructure.duplicateFunnelStructure(
        req.session.user.id,
        req.body,
      )

      return funnel
    },
  )

  scope.post(
    '/funnels/duplicate/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelStructure'],
        operationId: 'duplicateFunnelStructureInternal',
        body: DuplicateFunnelInternal,
        response: { '2xx': { ok: true } },
      },
    },
    async function (req) {
      const funnel = await this.services.funnelStructure.duplicateFunnelStructure(
        req.body.affiliateId,
        req.body,
      )

      return funnel
    },
  )
})
