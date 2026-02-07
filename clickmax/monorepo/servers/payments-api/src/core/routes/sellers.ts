import { tp } from '@clickmax/api-utils'
import { PaginateInputSchema } from '@clickmax/models/base'
import {
  CreateAndUpdateSeller,
  GetSeller,
  GetSellerBalance,
  GetSellerUnavailableBalance,
  GetSellerWithdraws,
  GetSellerWithdrawsQuerystring,
  getGatewayProvider,
} from '@clickmax/payments-core'
import { Type } from '@fastify/type-provider-typebox'
import fastDeepEqual from 'fast-deep-equal'

export const SellerRoutes = tp(async (scope) => {
  scope.get(
    '/sellers',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'getSeller',
        response: { '2xx': GetSeller },
      },
    },
    async function (request) {
      const { id } = request.session.user

      const seller = await this.paymentsServices.seller.getSellerWithValidBankAccount(id)

      return {
        canEdit: false,
        ...seller,
      }
    },
  )

  scope.put(
    '/sellers',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'updateSeller',
        body: CreateAndUpdateSeller,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      const { id } = request.session.user

      const createdSeller = await this.paymentsServices.seller.createOrUpdateSeller(
        id,
        request.body,
      )

      const gateways = this.paymentsServices.gateway.getGatewaysStream()

      for await (const gateway of gateways) {
        const provider = await getGatewayProvider(gateway)

        const sellerExternalId =
          await this.paymentsServices.gatewaySeller.updateOrCreateGatewaySeller(
            provider,
            id,
            gateway.id,
            request.body,
          )

        await this.paymentsServices.gatewaySellerBankAccount.createOrUpdateBankAccount(
          provider,
          id,
          gateway.id,
          sellerExternalId,
          request.body,
        )
      }

      const currentBankAccount = await this.paymentsServices.seller.getBankAccount(id)

      if (
        !currentBankAccount ||
        !fastDeepEqual(currentBankAccount.bankAccount, request.body.bankAccount)
      ) {
        this.paymentsServices.seller.sendBankAccountCreationEmail(id, request.log)
      }

      if (createdSeller) {
        void this.dispatcher.dispatch(
          'seller.created.v1',
          {
            firstName: createdSeller.firstName,
            lastName: createdSeller.lastName,
            email: createdSeller.email,
            id: createdSeller.id,
          },
          {
            mode: 'realtime',
            logger: request.log,
          },
        )
      }

      return true
    },
  )

  scope.get(
    '/sellers/balance',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'getSellerBalance',
        response: { '2xx': GetSellerBalance },
      },
    },
    async function (request) {
      const { id } = request.session.user

      const [seller, { balance, accountBalance }, unavailableBalance] = await Promise.all([
        this.paymentsServices.seller.getSeller(id),
        this.paymentsServices.seller.getBalance(id),
        this.paymentsServices.transaction.getUnavailableBalanceAggregate(id),
      ])

      return {
        balance,
        accountBalance,
        bankAccount: seller.bankAccount,
        unavailableBalance,
      }
    },
  )

  scope.get(
    '/sellers/unavailable-balance',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'getSellerUnavailableBalance',
        querystring: PaginateInputSchema({}),
        response: { '2xx': GetSellerUnavailableBalance },
      },
    },
    async function (request) {
      const { id } = request.session.user
      const { perPage, page } = request.query

      const WITHDRAWAL_PERIOD_DAYS = 30
      const WITHDRAWAL_PERIOD_MS = WITHDRAWAL_PERIOD_DAYS * 24 * 60 * 60 * 1000 // 30 days

      const sales = await this.paymentsServices.transaction.getTransactionsMySales(id, {
        perPage,
        page,
        transactionPeriod: {
          from: new Date(Date.now() - WITHDRAWAL_PERIOD_MS), // 30 dias antes da compra
          to: new Date(Date.now() + WITHDRAWAL_PERIOD_MS), // 30 dias depois da compra
        },
        transactionStatus: ['paid'],
      })

      return {
        meta: sales.meta,
        data: sales.data.map((sale) => ({
          transactionId: sale.code,
          transactionShortenId: sale.shortenCode,
          commission: sale.commission,
          amount: sale.saleValue,
          paymentMethod: sale.paymentMethod,
          saleDate: sale.createdAt,
          withdrawalDate: new Date(sale.createdAt.getTime() + WITHDRAWAL_PERIOD_MS), // 30 dias após a compra
        })),
      }
    },
  )

  scope.get(
    '/sellers/balance/withdraw',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'listSellerWithdraws',
        querystring: GetSellerWithdrawsQuerystring,
        response: {
          '2xx': GetSellerWithdraws,
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      return await this.paymentsServices.withdraw.getWithdraws(ownerId, request.query)
    },
  )

  scope.post(
    '/sellers/balance/withdraw',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'withdrawSellerBalance',
        body: Type.Object({
          value: Type.Integer({ minimum: 0, description: 'value in cents' }),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const gatewayBalances = await this.paymentsServices.seller.getBalanceByGateway(ownerId)

      await this.paymentsServices.withdraw.createWithdraw(
        ownerId,
        request.body.value,
        gatewayBalances,
        request.log,
      )

      return true
    },
  )

  scope.delete(
    '/sellers',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'deleteSeller',
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      const { id } = request.session.user
      return await this.paymentsServices.seller.deleteSeller(id)
    },
  )

  scope.put(
    '/sellers/transfer',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Seller'],
        operationId: 'transferSeller',
        response: { '2xx': Type.Boolean() },
        body: Type.Object({
          targetId: Type.String(),
          updatePayload: Type.Optional(CreateAndUpdateSeller),
        }),
      },
    },
    async function (request) {
      const { id } = request.session.user
      const { targetId, updatePayload } = request.body
      return await this.paymentsServices.seller.transferSeller(id, targetId, updatePayload)
    },
  )
})
