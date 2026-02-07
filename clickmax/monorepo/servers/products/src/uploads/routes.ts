import { randomUUID } from 'node:crypto'
import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { httpErrors } from '@fastify/sensible'
import { Env } from '../util/environment.js'
import { GetOfferUploadsParams, GetOfferUploadsResponse } from './models.js'

export const UploadRoutes = tp(async (scope) => {
  scope.get(
    '/offers/:id/uploads',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'getOfferUploads',
        params: IdSchema,
        querystring: GetOfferUploadsParams,
        response: {
          '2xx': GetOfferUploadsResponse,
        },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { id: offerId } = request.params
      const { type, mimetype } = request.query

      if (type === 'deliverable') {
        const offer = await this.productsDb
          .selectFrom('Offers')
          .select(['name', 'status', 'salesCount', 'moderatedAt'])
          .where('id', '=', offerId)
          .where('ownerId', '=', ownerId)
          .where('deletedAt', 'is', null)
          .executeTakeFirstOrThrow()

        if (offer.status === 'blocked') {
          throw httpErrors.forbidden('Offer is blocked')
        }

        if (offer.moderatedAt && offer.salesCount > 0) {
          await this.productsDb
            .updateTable('Offers')
            .set({
              status: ownerId === Env.CLICKMAX_OWNER_ID ? 'approved' : 'pending',
            })
            .where('id', '=', offerId)
            .where('ownerId', '=', ownerId)
            .where('deletedAt', 'is', null)
            .executeTakeFirstOrThrow()

          if (ownerId !== Env.CLICKMAX_OWNER_ID) {
            this.services.email
              .sendProductReviewEmail(ownerId, offer.name, request.log)
              .catch((error) => request.log.error(error, 'Failed to send product review email'))
          }
        }
      }

      const types = {
        deliverable: `deliverables/${randomUUID()}`,
        checkoutSide: 'checkout/side',
        checkoutCover: 'checkout/cover',
        checkoutProduct: 'thumbnail',
      }

      const filename = [ownerId, 'offers', offerId, types[type]]

      // do not wait for the invalidation to complete
      void this.s3.projects.invalidateFiles(filename).catch((error) => request.log.error(error))

      return {
        signedUrl: await this.s3.projects.getSignedUploadUrl(filename, mimetype),
        url: this.s3.projects.getUrl(filename),
      }
    },
  )
})
