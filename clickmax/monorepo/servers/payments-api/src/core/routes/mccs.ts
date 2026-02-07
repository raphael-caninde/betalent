import { tp } from '@clickmax/api-utils'
import { getGatewayProvider } from '@clickmax/payments-core'
import { Type } from '@fastify/type-provider-typebox'

export const MCCsRoutes = tp(async (scope) => {
  scope.get(
    '/mccs',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['MCC'],
        operationId: 'getMCCs',
        response: {
          '2xx': Type.Array(
            Type.Object({
              code: Type.String(),
              category: Type.String(),
              description: Type.String(),
            }),
          ),
        },
      },
    },
    async function () {
      const gateway = await this.paymentsServices.gateway.getGateway('iopay')
      const provider = await getGatewayProvider(gateway)
      const mccs = await provider.getMccList()

      return mccs.items
    },
  )
})
