import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import { CreateDeliverable, GetDeliverable } from './models.js'

export const DeliverableRoutes = tp(async (scope) => {
  scope.post(
    '/deliverables',
    {
      schema: {
        tags: ['Deliverable'],
        operationId: 'createDeliverable',
        body: CreateDeliverable,
        response: { '2xx': GetDeliverable },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const deliverable = await this.services.deliverable.createDeliverable({
        ...request.body,
        ownerId,
      })

      return deliverable
    },
  )

  scope.put(
    '/deliverables/:id',
    {
      schema: {
        tags: ['Deliverable'],
        operationId: 'updateDeliverable',
        body: CreateDeliverable,
        params: IdSchema,
        response: { '2xx': GetDeliverable },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const deliverable = await this.services.deliverable.updateDeliverable(
        {
          ...request.body,
        },
        {
          id: request.params.id,
          ownerId,
        },
      )

      return deliverable
    },
  )

  scope.delete(
    '/deliverables/:id',
    {
      schema: {
        tags: ['Deliverable'],
        operationId: 'deleteDeliverable',
        params: IdSchema,
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user

      const deliverable = await this.services.deliverable.deleteDeliverable({
        id: request.params.id,
        ownerId,
      })

      if (!deliverable) {
        return reply.notFound()
      }

      return true
    },
  )
})
