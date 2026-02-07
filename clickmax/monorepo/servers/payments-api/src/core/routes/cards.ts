import { tp } from '@clickmax/api-utils'
import type { GatewayService } from '@clickmax/payments-core'
import { getGatewayProvider } from '@clickmax/payments-core'
import { Type } from '@fastify/type-provider-typebox'
import type { FastifyBaseLogger } from 'fastify'
import { validateFingerprint, validateReCaptcha } from './checkout.js'

export const CardRoutes = tp(async (scope) => {
  scope.get(
    '/cards/hash',
    {
      schema: {
        tags: ['Card'],
        operationId: 'generateCardHash',
        querystring: Type.Object({
          recaptcha: Type.String(),
          fingerprint: Type.String(),
        }),
        response: {
          '2xx': Type.Array(
            Type.Object({
              gateway: Type.String(),
              endpointUrl: Type.String(),
              token: Type.String(),
            }),
          ),
        },
      },
    },
    async function (req) {
      await Promise.all([
        validateReCaptcha(req.query.recaptcha, req.log),
        validateFingerprint(req.query.fingerprint, req.log),
      ])

      return await createHash(this.paymentsServices.gateway, this.log)
    },
  )

  scope.get(
    '/cards/hash/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Card'],
        operationId: 'generateCardHashInternal',
        response: {
          '2xx': Type.Array(
            Type.Object({
              gateway: Type.String(),
              endpointUrl: Type.String(),
              token: Type.String(),
            }),
          ),
        },
      },
    },
    async function () {
      return await createHash(this.paymentsServices.gateway, this.log)
    },
  )
})

async function createHash(gateway: GatewayService, logger: FastifyBaseLogger) {
  const data: Array<{ gateway: string; endpointUrl: string; token: string }> = []

  const gateways = gateway.getGatewaysStream()

  for await (const gateway of gateways) {
    try {
      const provider = await getGatewayProvider(gateway)

      const token = await provider.getCardTokenizationAuth()

      data.push({
        gateway: gateway.name,
        endpointUrl: gateway.endpointUrl,
        token,
      })
    } catch (error) {
      logger.error(error)
    }
  }
  return data
}
