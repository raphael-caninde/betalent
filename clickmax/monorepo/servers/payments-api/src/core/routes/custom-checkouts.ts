import { tp } from '@clickmax/api-utils'
import {
  GetCustomCheckoutResponse,
  SetCustomCheckoutRequest,
  SetCustomCheckoutRequestInternal,
} from '@clickmax/payments-core'
import { Type } from '@sinclair/typebox'

export const CustomCheckoutRoutes = tp(async (scope) => {
  scope.get(
    '/custom-checkout',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['CustomCheckout'],
        operationId: 'getCustomCheckout',
        querystring: Type.Object({
          pageId: Type.String(),
        }),
        response: {
          '2xx': GetCustomCheckoutResponse,
        },
      },
    },
    async function (request) {
      return await this.paymentsServices.customCheckout.getCustomCheckout(
        request.query.pageId,
        request.session.user.id,
      )
    },
  )

  scope.get(
    '/custom-checkout/configs',
    {
      schema: {
        tags: ['CustomCheckout'],
        operationId: 'getCustomCheckoutConfigs',
        querystring: Type.Object({
          pageId: Type.String(),
        }),
        response: {
          '2xx': GetCustomCheckoutResponse,
        },
      },
    },
    async function (request) {
      return await this.paymentsServices.customCheckout.getCustomCheckout(request.query.pageId)
    },
  )

  scope.post(
    '/custom-checkout',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['CustomCheckout'],
        operationId: 'setCustomCheckout',
        body: SetCustomCheckoutRequest,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      await this.paymentsServices.customCheckout.createOrUpdateCustomCheckout(
        request.session.user.id,
        request.body.pageId,
        { configs: request.body.configs },
      )

      return true
    },
  )

  scope.post(
    '/custom-checkout/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['CustomCheckout'],
        operationId: 'setCustomCheckoutInternal',
        body: SetCustomCheckoutRequestInternal,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      await this.paymentsServices.customCheckout.createOrUpdateCustomCheckout(
        request.body.affiliateId,
        request.body.pageId,
        { configs: request.body.configs },
      )

      return true
    },
  )
})
