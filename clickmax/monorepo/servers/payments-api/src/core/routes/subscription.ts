import { Readable } from 'node:stream'
import { tp } from '@clickmax/api-utils'
import { IdSchema, Uuid } from '@clickmax/models/base'
import {
  GetSubscriptionDetails,
  GetSubscriptionsQuerystring,
  GetSubscriptionsSchema,
  getGatewayProvider,
  SubscriptionsExportCsv,
  SuggestionQuerySchema,
  SuggestionResponseSchema,
} from '@clickmax/payments-core'
import { httpErrors } from '@fastify/sensible'
import { Type } from '@sinclair/typebox'
import { Env } from '../../util/environment.js'

export const SubscriptionRoutes = tp(async (scope) => {
  scope.put(
    '/subscriptions/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'updateSubscription',
        params: IdSchema,
        body: Type.Object({
          cardId: Uuid,
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user
      const { id: subscriptionId } = request.params
      const { cardId } = request.body

      const { name } = await this.paymentsServices.subscription.getSubscriptionById(subscriptionId)

      const gateway = await this.paymentsServices.gateway.getGateway(name)

      const provider = await getGatewayProvider(gateway)

      await this.paymentsServices.subscription.updateSubscriptionById(
        provider,
        buyerId,
        subscriptionId,
        cardId,
        this.dispatcher,
        request.log,
      )

      return true
    },
  )

  scope.get(
    '/subscriptions/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'getSubscriptionDetails',
        params: IdSchema,
        response: {
          '2xx': GetSubscriptionDetails,
        },
      },
    },
    async function (request) {
      const { id: subscriptionId } = request.params

      return await this.paymentsServices.subscription.getSubscriptionDetails(subscriptionId)
    },
  )

  scope.post(
    '/subscriptions/cancel',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'cancelUserSubscription',
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user
      const response = await this.paymentsServices.subscription.cancelAllSubscription(
        buyerId,
        request.log,
      )
      await request.session.destroy()

      return response
    },
  )

  scope.post(
    '/subscriptions/:id/cancel',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'cancelSubscription',
        params: IdSchema,
        body: Type.Object({
          reason: Type.Optional(Type.String()),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: subscriptionId } = request.params
      const { reason } = request.body

      const { name } = await this.paymentsServices.subscription.getSubscriptionById(subscriptionId)

      const gateway = await this.paymentsServices.gateway.getGateway(name)

      const provider = await getGatewayProvider(gateway)

      await this.paymentsServices.subscription.cancelSubscriptionById(
        provider,
        subscriptionId,
        reason,
      )

      return true
    },
  )

  scope.put(
    '/subscriptions/request-cancellation',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'requestSubscriptionCancellation',
        body: Type.Object({
          reason: Type.String(),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user
      const { reason } = request.body

      request.log.info(
        {
          ip: request.headers['x-forwarded-ip'] || request.headers['x-forwarded-for'],
          buyerId,
          reason,
        },
        'multiple subscriptions cancellation request log',
      )

      try {
        const subscriptionIds = await this.paymentsDb
          .selectFrom('Subscriptions')
          .select('Subscriptions.id')
          .leftJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
          .leftJoin(
            'GatewayRecurrences',
            'Subscriptions.gatewayRecurrenceId',
            'GatewayRecurrences.id',
          )
          .leftJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
          .where('GatewayBuyers.buyerId', '=', buyerId)
          .where('Subscriptions.status', '=', 'active')
          .where('Subscriptions.reason', 'is', null)
          .where('Recurrences.sellerId', '=', Env.CLICKMAX_OWNER_ID)
          .execute()

        if (!subscriptionIds.length) {
          return true
        }

        await this.paymentsDb
          .updateTable('Subscriptions')
          .set({
            reason,
            updatedAt: new Date(),
          })
          .where(
            'id',
            'in',
            subscriptionIds.map((subscription) => subscription.id),
          )
          .execute()

        return true
      } catch (error) {
        this.log.error(error, 'Error requesting subscription cancellation')
        throw httpErrors.internalServerError('Error requesting subscription cancellation')
      }
    },
  )

  scope.get(
    '/subscriptions/report',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'getSubscriptionReport',
      },
    },
    async function () {
      return await this.paymentsServices.subscription.getSubscriptionsReport()
    },
  )

  scope.post(
    '/subscriptions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'getSubscriptions',
        body: GetSubscriptionsQuerystring,
        response: {
          '2xx': GetSubscriptionsSchema,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      return await this.paymentsServices.subscription.getSubscriptionsByOwnerId(
        ownerId,
        request.body,
      )
    },
  )

  scope.get(
    '/subscriptions/suggestions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'getSubscriptionSuggestions',
        querystring: SuggestionQuerySchema,
        response: {
          '2xx': SuggestionResponseSchema,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      return await this.paymentsServices.subscription.getSubscriptionSuggestions(
        ownerId,
        request.query,
      )
    },
  )

  scope.post(
    '/subscriptions/csv',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Subscription'],
        operationId: 'exportCsvSubscriptions',
        body: SubscriptionsExportCsv,
      },
    },
    async function (req, res) {
      const { id: ownerId } = req.session.user

      return res
        .header('content-type', 'text/csv')
        .header('content-disposition', 'attachment; filename=subscriptions.csv')
        .send(
          Readable.from(
            this.paymentsServices.subscription.generateSubscriptionsCsv(ownerId, req.body),
          ),
        )
    },
  )
})
