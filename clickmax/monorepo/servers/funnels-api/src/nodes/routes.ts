import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import {
  GetNodesWithOldNodesParams,
  GetNodesWithOldNodesResponse,
  GetNodeWithOffer,
  ListNodes,
  UpdateOfferIdByPageIdBody,
} from './models.js'

export const NodesRoutes = tp(async (scope) => {
  scope.get(
    '/funnels/nodes/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelNodes'],
        operationId: 'getNodes',
        params: IdSchema,
        response: { '2xx': ListNodes },
      },
    },
    async function (req) {
      const nodes = await this.services.nodes.getNodes(req.params.id)

      return nodes
    },
  )
  scope.get(
    '/funnels/nodes/:id/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelNodes'],
        operationId: 'getNodesInternal',
        params: IdSchema,
        response: { '2xx': ListNodes },
      },
    },
    async function (req) {
      const nodes = await this.services.nodes.getNodes(req.params.id)
      return nodes
    },
  )

  scope.get(
    '/funnels/nodes/page/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelNodes'],
        operationId: 'getPageNode',
        params: IdSchema,
        response: { '2xx': GetNodeWithOffer },
      },
    },
    async function (req) {
      const node = await this.services.nodes.getPageNode(req.params.id)

      return node
    },
  )

  scope.get(
    '/funnels/nodes/all',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelNodes'],
        operationId: 'getPagesAndNodes',
        querystring: GetNodesWithOldNodesParams,
        response: { '2xx': GetNodesWithOldNodesResponse },
      },
    },
    async function (req) {
      const { id: ownerId, template } = req.session.user
      const nodes = await this.services.nodes.getPagesAndNodes({
        ...req.query,
        ownerId,
        template: !!template,
      })
      return nodes
    },
  )

  scope.put(
    '/funnels/nodes/page/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['FunnelNodes'],
        operationId: 'updateOfferIdByPageId',
        params: IdSchema,
        body: UpdateOfferIdByPageIdBody,
        response: {
          '2xx': { ok: true },
        },
      },
    },
    async function (req) {
      const { id } = req.params
      const { offerId } = req.body
      return await this.services.nodes.updateOfferIdByPageId(id, offerId)
    },
  )
})
