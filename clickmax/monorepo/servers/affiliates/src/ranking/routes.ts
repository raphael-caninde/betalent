import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import { Env } from '../util/environment.js'

export const RankingRoutes = tp(async (scope) => {
  scope.get(
    '/ranking',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Ranking'],
        operationId: 'getRanking',
        response: {
          '2xx': Type.Object({
            ranking: Type.Array(
              Type.Object({
                email: Type.String(),
                firstName: Type.String(),
                lastName: Type.String(),
                salesInCents: Type.Number({ minimum: 0 }),
                totalSales: Type.Number({ minimum: 0 }),
              }),
            ),
          }),
        },
      },
    },
    async function () {
      const ranking = await this.paymentsDb
        .selectFrom('AffiliateSplits')
        .innerJoin('GatewaySellers', 'GatewaySellers.id', 'AffiliateSplits.gatewaySellerId')
        .innerJoin('Sellers', 'Sellers.id', 'GatewaySellers.sellerId')
        .leftJoin('Subscriptions', 'Subscriptions.id', 'AffiliateSplits.subscriptionId')
        .leftJoin(
          'GatewayRecurrences',
          'GatewayRecurrences.id',
          'Subscriptions.gatewayRecurrenceId',
        )
        .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
        .select(({ fn }) => [
          'Sellers.email',
          'Sellers.firstName',
          'Sellers.lastName',
          fn.sum('AffiliateSplits.amount').$castTo<number>().as('salesInCents'),
          fn.count('AffiliateSplits.amount').$castTo<number>().as('totalSales'),
        ])
        .where('Recurrences.offerId', '=', Env.OUTSIDER_OFFER_ID)
        .where('Subscriptions.status', '=', 'active')
        .groupBy(['Sellers.email', 'Sellers.firstName', 'Sellers.lastName'])
        .orderBy('salesInCents', 'desc')
        .limit(10)
        .execute()

      return { ranking }
    },
  )
})
