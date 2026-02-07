import { tp } from '@clickmax/api-utils'
import { EmailSchema, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  GetAllPurchasesDeliveredQuerystring,
  GetAllPurchasesDeliveredResponse,
  GetDeliverablesByTransactionResponse,
  PartialBuyerSchema,
} from './models.js'

export const deliveryRoutes = tp(async (scope) => {
  scope.post(
    '/deliveries/token',
    {
      schema: {
        tags: ['Delivery'],
        operationId: 'sendDeliveryToken',
        body: Type.Object({ email: EmailSchema }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.services.deliveryService.sendToken(req.body.email, req.log)
      return true
    },
  )

  scope.post(
    '/deliveries/validate',
    {
      schema: {
        tags: ['Delivery'],
        operationId: 'validateDeliveryToken',
        body: Type.Object({
          email: EmailSchema,
          token: Type.Integer({ minimum: 100000, maximum: 999999 }),
        }),
        response: { '2xx': PartialBuyerSchema },
      },
    },
    async function (req) {
      const buyer = await this.services.deliveryService.validateToken(
        req.body.email,
        req.body.token,
      )

      req.session.user = buyer

      return buyer
    },
  )

  scope.get(
    '/deliveries',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Delivery'],
        operationId: 'getAllPurchasesDelivered',
        querystring: GetAllPurchasesDeliveredQuerystring,
        response: { '2xx': GetAllPurchasesDeliveredResponse },
      },
    },
    async function (req) {
      const purshases = await this.services.deliveryService.getAllPurchasesDelivered(
        req.session.user.id,
        req.query,
      )

      return { username: req.session.user.name || req.session.user.firstName, purshases }
    },
  )

  scope.get(
    '/deliveries/transaction/:transactionId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Delivery'],
        operationId: 'getDeliverablesByTransaction',
        params: Type.Object({ transactionId: Uuid }),
        response: { '2xx': GetDeliverablesByTransactionResponse },
      },
    },
    async function (req) {
      const deliverables = await this.services.deliveryService.getAllDeliverablesByTransactionId(
        req.session.user.id,
        req.params.transactionId,
      )

      return deliverables
    },
  )
})
