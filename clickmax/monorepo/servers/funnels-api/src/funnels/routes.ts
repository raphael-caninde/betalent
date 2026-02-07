import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { FunnelsSchema } from '@clickmax/models/funnels'
import { CreateFunnel } from './models.js'

export const FunnelsRoutes = tp(async (scope) => {
  scope.post(
    '/funnels',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Funnel'],
        operationId: 'createFunnel',
        body: CreateFunnel,
        response: { '2xx': FunnelsSchema },
      },
    },
    async function (req) {
      return await this.services.funnels.createFunnel(req.session.user.id, req.body)
    },
  )

  scope.delete(
    '/funnels/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Funnel'],
        operationId: 'deleteFunnel',
        params: IdSchema,
        response: { '2xx': { ok: true } },
      },
    },
    async function (req) {
      const funnel = await this.services.funnels.deleteFunnel(req.params.id)

      return funnel
    },
  )
})
