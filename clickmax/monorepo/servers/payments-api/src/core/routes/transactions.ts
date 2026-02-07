import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import {
  getDetailsBuyerSaleResponse,
  getDetailsUtmsSaleResponse,
  getGatewayProvider,
  getSaleDetailsResponse,
  getTransactionResponse,
  getUserTransactionsDebtResponse,
  listUserTransactionsResponse,
} from '@clickmax/payments-core'
import { Type } from '@sinclair/typebox'

export const TransactionRoutes = tp(async (scope) => {
  scope.get(
    '/transactions/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'getTransaction',
        params: IdSchema,
        response: {
          '2xx': getTransactionResponse,
        },
      },
    },
    async function (request) {
      const { id } = request.params
      const { id: ownerId } = request.session.user

      return await this.paymentsServices.transaction.getTransactionDetails(ownerId, id)
    },
  )

  scope.post(
    '/transactions/:id/refund',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'refundTransaction',
        params: IdSchema,
        body: Type.Object({}),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id } = request.params
      const { id: ownerId } = request.session.user

      const { gatewayName, amount, externalId, subscriptionId } =
        await this.paymentsServices.transaction.getTransactionDetailsForRefund(ownerId, id)

      const gateway = await this.paymentsServices.gateway.getGateway(gatewayName)

      const provider = await getGatewayProvider(gateway)

      let response:
        | {
            id: string
            status: 'canceled' | 'succeeded'
            voided: boolean
            paymentType: 'credit' | 'pix'
          }
        | undefined

      const transactionIds = [externalId]

      // When the transaction is associated with a subscription, we need to get the id using invoice details (legacy transactions fix)
      if (subscriptionId) {
        try {
          const { transactions } = await provider.getInvoiceDetails({ invoiceId: externalId })
          transactionIds.push(...transactions)
        } catch (error) {
          this.log.error(error, 'Failed to get invoice details')
        }
      }

      for (const transactionId of transactionIds) {
        try {
          response = await provider.refundTransaction({ id: transactionId, amount })
        } catch (error) {
          this.log.error(error, 'Failed to refund transaction')
        }

        const isCreditCanceled =
          response?.status === 'canceled' && response?.paymentType === 'credit'
        const isPixSucceeded = response?.status === 'succeeded' && response?.paymentType === 'pix'

        if (response && (isCreditCanceled || isPixSucceeded)) {
          break
        }
      }

      if (!response) {
        throw new Error('Failed to refund transaction')
      }

      return true
    },
  )

  scope.get(
    '/transactions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'listUserTransactions',
        response: {
          '2xx': listUserTransactionsResponse,
        },
      },
    },
    async function (request) {
      const { id: userId } = request.session.user

      const transactions = await this.paymentsServices.transaction.listUserTransactions(userId)

      return transactions
    },
  )

  scope.get(
    '/transactions/debt',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'getUserTransactionsDebt',
        response: {
          '2xx': getUserTransactionsDebtResponse,
        },
      },
    },
    async function (request) {
      const { id: userId } = request.session.user

      const transaction = await this.paymentsServices.transaction.getUserTransactionsDebt(userId)

      return transaction
    },
  )

  scope.get(
    '/sales/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'getSaleDetails',
        params: IdSchema,
        response: {
          '2xx': getSaleDetailsResponse,
        },
      },
    },
    async function (request) {
      const { id } = request.params
      const { id: ownerId } = request.session.user

      return await this.paymentsServices.transaction.getSaleDetails(ownerId, id)
    },
  )

  scope.get(
    '/sales/:id/buyer',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'getDetailsBuyerSale',
        params: IdSchema,
        response: {
          '2xx': getDetailsBuyerSaleResponse,
        },
      },
    },
    async function (request) {
      const { id } = request.params
      const { id: ownerId } = request.session.user
      return await this.paymentsServices.transaction.getDetailsBuyerSale(id, ownerId)
    },
  )

  scope.get(
    '/sales/:id/utms',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Transaction'],
        operationId: 'getDetailsUtmsSale',
        params: IdSchema,
        response: {
          '2xx': getDetailsUtmsSaleResponse,
        },
      },
    },
    async function (request) {
      const { id } = request.params
      return await this.paymentsServices.transaction.getDetailsUtmsSale(id)
    },
  )
})
