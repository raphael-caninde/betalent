import { tp } from '@clickmax/api-utils'
import { Uuid } from '@clickmax/models/base'
import { httpErrors } from '@fastify/sensible'
import { Type } from '@sinclair/typebox'
import { IngestTokenSchema, LeadAndDealIdSchema } from './models.js'

export const IngestRoutes = tp(async (scope) => {
  scope.post(
    '/ingest/:urlToken',
    {
      schema: {
        tags: ['Ingest'],
        operationId: 'ingestToken',
        body: IngestTokenSchema,
        params: Type.Object({ urlToken: Uuid }),
        response: { '2xx': LeadAndDealIdSchema },
      },
    },
    async function (request, reply) {
      const publicIngestLink = await this.crmDb
        .selectFrom('PublicIngestLinks')
        .select(['id', 'ownerId', 'urlToken', 'active'])
        .where('urlToken', '=', request.params.urlToken)
        .executeTakeFirst()

      if (!publicIngestLink) {
        request.log.error(
          { params: request.params, body: request.body },
          'Public ingest link not found',
        )

        throw httpErrors.unauthorized('You do not have access to this link')
      }

      reply.cmCookie()

      const jsonResponse = await this.crmServices.leads.createLeadFromIngestToken(
        {
          ...request.body,
          referer: request.headers.referer!,
        },
        publicIngestLink.ownerId,
        publicIngestLink,
        request._cm,
      )

      reply.status(201)
      return jsonResponse
    },
  )
})
