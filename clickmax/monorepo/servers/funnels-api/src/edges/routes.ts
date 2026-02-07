import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { ListEdges } from './models.js'

export const EdgesRoutes = tp(async (scope) => {
  scope.get(
    '/funnels/edges/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelEdges'],
        operationId: 'getEdges',
        params: IdSchema,
        response: { '2xx': ListEdges },
      },
    },
    async function (req) {
      const edges = await this.services.edges.getEdges(req.params.id)

      return edges
    },
  )
  scope.get(
    '/funnels/edges/:id/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelEdges'],
        operationId: 'getEdgesInternal',
        params: IdSchema,
        response: { '2xx': ListEdges },
      },
    },
    async function (req) {
      const edges = await this.services.edges.getEdges(req.params.id)
      return edges
    },
  )

  scope.put(
    '/funnels/edges/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelEdges'],
        operationId: 'updateEdge',
        params: IdSchema,
        response: { '2xx': { ok: true } },
      },
    },
    async function (req) {
      const edge = await this.services.edges.updateEdge(req.params.id)

      return edge
    },
  )
})
