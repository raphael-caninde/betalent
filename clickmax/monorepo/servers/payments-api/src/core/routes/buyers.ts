import { tp } from '@clickmax/api-utils'
import { IdSchema, Uuid } from '@clickmax/models/base'
import { GetBuyerCards, GetBuyerPurchases, getGatewayProvider } from '@clickmax/payments-core'
import { Type } from '@sinclair/typebox'

export const BuyerRoutes = tp(async (scope) => {
  scope.get(
    '/buyers/cards',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Buyer'],
        operationId: 'getBuyerCards',
        response: {
          '2xx': GetBuyerCards,
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user

      const cards = await this.paymentsServices.card.getCardsByBuyerId(buyerId)

      return cards
    },
  )

  scope.post(
    '/buyers/cards',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Buyer'],
        operationId: 'createBuyerCard',
        body: Type.Object({
          token: Type.String(),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user

      const gateway = await this.paymentsServices.gateway.getGateway('iopay')

      const provider = await getGatewayProvider(gateway)

      await this.paymentsServices.card.createCardByBuyerId(provider, buyerId, request.body.token)

      return true
    },
  )

  scope.delete(
    '/buyers/cards/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Buyer'],
        operationId: 'deleteBuyerCard',
        params: IdSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user
      const { id: cardId } = request.params

      const gateway = await this.paymentsServices.gateway.getGateway('iopay')

      const provider = await getGatewayProvider(gateway)

      await this.paymentsServices.card.deleteCardById(provider, cardId, buyerId)

      return true
    },
  )

  scope.post(
    '/buyers/cards/default',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Buyer'],
        operationId: 'setDefaultBuyerCard',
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
      const { cardId } = request.body

      const gateway = await this.paymentsServices.gateway.getGateway('iopay')

      const provider = await getGatewayProvider(gateway)

      await this.paymentsServices.card.setDefaultCardById(
        provider,
        cardId,
        buyerId,
        this.dispatcher,
        request.log,
      )

      return true
    },
  )

  scope.get(
    '/buyers/purchases',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Buyer'],
        operationId: 'getBuyerPurchases',
        response: {
          '2xx': GetBuyerPurchases,
        },
      },
    },
    async function (request) {
      const { id: buyerId } = request.session.user

      const { plans, addons } = await this.paymentsServices.buyer.getBuyerPurchases(buyerId)

      return {
        plans,
        addons,
      }
    },
  )
})
