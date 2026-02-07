import { getGatewayProvider } from '../../gateways/providers/factory.js'
import type { ProcessorContext } from '../../queue/context.js'

export async function updatePendingPix(context: ProcessorContext) {
  const transactions = await context.db
    .selectFrom('payments.Transactions')
    .innerJoin(
      'payments.GatewaySellers',
      'payments.GatewaySellers.id',
      'payments.Transactions.gatewaySellerId',
    )
    .innerJoin('payments.Gateways', 'payments.Gateways.id', 'payments.GatewaySellers.gatewayId')
    .select([
      'payments.Transactions.externalId',
      'payments.Gateways.id as gatewayId',
      'payments.Gateways.name as gatewayName',
      'payments.Gateways.endpointUrl',
      'payments.Gateways.externalId as gatewayExternalId',
    ])
    .where('payments.Transactions.type', '=', 'pix')
    .where('payments.Transactions.status', '=', 'pending')
    .execute()

  await Promise.all(
    transactions.map(async (transaction) => {
      try {
        const provider = await getGatewayProvider({
          id: transaction.gatewayId,
          name: transaction.gatewayName,
          endpointUrl: transaction.endpointUrl,
          externalId: transaction.gatewayExternalId,
        })

        const response = await provider.getTransactionDetails({
          transactionId: transaction.externalId,
        })

        void context.dispatcher.dispatch(
          'iopay.transaction.v1',
          {
            id: response.id,
            status: response.status,
          },
          {
            mode: 'realtime',
            logger: context.log,
          },
        )
      } catch (error) {
        context.log.error(error, `Failed to process transaction ${transaction.externalId}`)
      }
    }),
  )

  return true
}
