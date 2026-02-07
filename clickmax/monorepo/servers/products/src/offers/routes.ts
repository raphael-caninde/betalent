import { tp } from '@clickmax/api-utils'
import { EmailSchema, IdSchema, Uuid } from '@clickmax/models/base'
import { OfferSchema } from '@clickmax/models/products'
import { Type } from '@sinclair/typebox'
import { CreateOffer, GetOffer, OffersSupportEmailPublicSchema, UpdateOffer } from './models.js'

export const OfferRoutes = tp(async (scope) => {
  scope.post(
    '/offers',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'createOffer',
        body: Type.Omit(CreateOffer, ['isMain']),
        response: { '2xx': OfferSchema },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const offer = await this.services.offer.createOffer({
        ...request.body,
        ownerId,
        isMain: false,
      })

      return offer
    },
  )

  scope.get(
    '/offers/:id',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'getOffer',
        params: IdSchema,
        response: { '2xx': GetOffer },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user
      const product = await this.services.offer.getOffer({ id: request.params.id, ownerId })

      if (!product) {
        return reply.notFound()
      }

      return product
    },
  )

  scope.get(
    '/offers/list-support-email',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Offer'],
        operationId: 'getSupportEmail',
        response: { '2xx': Type.Array(OffersSupportEmailPublicSchema) },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      return this.services.offer.listSupportEmails(ownerId)
    },
  )

  scope.post(
    '/offers/validate-support-email',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Offer'],
        operationId: 'validateSupportEmail',
        body: Type.Object({
          token: Type.String(),
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const supportEmail = await this.services.offer.validateSupportEmail(
        ownerId,
        request.body.token,
      )
      return supportEmail
    },
  )
  scope.post(
    '/offers/create-support-email',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Offer'],
        operationId: 'createSupportEmail',
        body: Type.Object({
          email: EmailSchema,
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      await this.services.offer.createSupportEmail(ownerId, request.body.email, request.log)
      return true
    },
  )

  scope.post(
    '/offers/resend-support-email-validation',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Offer'],
        operationId: 'resendSupportEmailValidation',
        body: Type.Object({
          offerSupportEmailId: Uuid,
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      await this.services.offer.resendSupportEmailValidation(
        ownerId,
        request.body.offerSupportEmailId,
        request.log,
      )
      return true
    },
  )

  scope.put(
    '/offers/:id',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'updateOffer',
        params: IdSchema,
        body: UpdateOffer,
        response: { '2xx': OfferSchema },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user
      const offer = await this.services.offer.updateOffer(
        { id: request.params.id, ownerId },
        request.body,
        request.log,
      )

      if (!offer) {
        return reply.notFound()
      }

      return offer
    },
  )

  scope.put(
    '/offers/:id/archive',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'archiveOffer',
        params: IdSchema,
        response: { '2xx': OfferSchema },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id } = request.params
      const { id: ownerId } = request.session.user

      const offer = await this.services.offer.archiveOffer({ id, ownerId })

      if (!offer) {
        return reply.notFound()
      }

      return offer
    },
  )

  scope.put(
    '/offers/:id/unarchive',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'unarchiveOffer',
        params: IdSchema,
        response: { '2xx': OfferSchema },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id } = request.params
      const { id: ownerId } = request.session.user

      const offer = await this.services.offer.unarchiveOffer({ id, ownerId })

      if (!offer) {
        return reply.notFound()
      }

      return offer
    },
  )

  scope.delete(
    '/offers/:id',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'deleteOffer',
        params: IdSchema,
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user

      const offer = await this.services.offer.deleteOffer({ id: request.params.id, ownerId })

      if (!offer) {
        return reply.notFound()
      }

      return true
    },
  )

  scope.delete(
    '/offers/multiple',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'deleteMultipleOffers',
        body: Type.Object({ offerIds: Type.Array(Uuid) }),
        response: { '2xx': Type.Boolean() },
      },
      onRequest: scope.authorize,
    },
    async function (request, reply) {
      const { id: ownerId } = request.session.user
      const { offerIds } = request.body

      if (!offerIds.length) {
        return reply.badRequest('No offer IDs provided')
      }

      const offersResult = await this.services.offer.deleteMultipleOffers({
        offerIds,
        ownerId,
      })

      if (offersResult.length !== offerIds.length) {
        request.log.error(
          { missingOfferIds: offerIds.filter((id) => !offersResult.map((o) => o.id).includes(id)) },
          'Some offer IDs were not found',
        )
        return reply.notFound('Some offers were not found')
      }

      return true
    },
  )
})
