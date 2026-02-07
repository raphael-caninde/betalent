import {
  type BasicPaginateInputSchema,
  paginate,
  paginateToLimitOffset,
} from '@clickmax/models/base'
import type { PaymentsKyselyDb, WithdrawStatus } from '@clickmax/models/payments'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import { t } from 'try'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import { defaultCurrency } from '../util/configs.js'
import { Env } from '../util/environment.js'

export class WithdrawService {
  private getDispatcher: () => PaymentsEventDispatcher

  constructor(
    private db: PaymentsKyselyDb,
    getDispatcher: () => PaymentsEventDispatcher,
    private log?: FastifyBaseLogger,
  ) {
    this.getDispatcher = getDispatcher
  }

  async getWithdraws(ownerId: string, input: BasicPaginateInputSchema) {
    const { limit, offset } = paginateToLimitOffset(input)

    const withdraws = await this.db
      .selectFrom('Withdraws')
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'Withdraws.createdAt',
        'Withdraws.transferredAt',
        'Withdraws.status',
        'Withdraws.amount',
        'Withdraws.reason',
        'Withdraws.isAutomatic',
      ])
      .innerJoin(
        'GatewaySellerBankAccounts',
        'GatewaySellerBankAccounts.id',
        'Withdraws.gatewaySellerBankAccountId',
      )
      .where('GatewaySellerBankAccounts.sellerId', '=', ownerId)
      .offset(offset)
      .limit(limit)
      .execute()

    return paginate(withdraws, withdraws?.[0]?.total || 0, input.perPage)
  }

  async createWithdraw(
    ownerId: string,
    value: number,
    gatewayBalances: {
      balances: Array<{
        gateway: {
          id: string
          name: string
          endpointUrl: string
        }
        availableBalance: number
      }>
      total: number
    },
    log: FastifyBaseLogger | null,
  ) {
    if (value > gatewayBalances.total) {
      throw httpErrors.badRequest('Insufficient funds')
    }

    let valueToWithdraw = value

    for await (const { gateway, availableBalance } of gatewayBalances.balances) {
      if (valueToWithdraw <= 0) {
        break
      }

      const amount = Math.floor(
        availableBalance < valueToWithdraw ? availableBalance : valueToWithdraw,
      )

      const provider = await getGatewayProvider(gateway)

      const gatewaySeller = await this.db
        .selectFrom('GatewaySellers')
        .select(['externalId'])
        .where('sellerId', '=', ownerId)
        .where('gatewayId', '=', gateway.id)
        .where('GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      const bankAccount = await this.db
        .selectFrom('GatewaySellerBankAccounts')
        .select(['id', 'externalId'])
        .where('sellerId', '=', ownerId)
        .where('gatewayId', '=', gateway.id)
        .executeTakeFirstOrThrow()

      const [ok, error, withdraw] = await t(
        provider.makeTransfer({
          amount,
          bankAccountId: bankAccount.externalId,
          sellerId: gatewaySeller.externalId,
        }),
      )

      if (!ok) {
        this.log?.error(error, 'Failed to withdraw balance')

        // TODO: use continue and return errors only from the gateway that failed
        throw httpErrors.internalServerError('Failed to withdraw balance')
      }

      valueToWithdraw -= amount

      const withdrawResult = await t(
        this.db
          .insertInto('Withdraws')
          .values({
            amount,
            externalId: withdraw.id,
            gatewaySellerBankAccountId: bankAccount.id,
            status: withdraw.status,
            transferredAt: withdraw.status === 'completed' ? new Date() : null,
          })
          .returningAll()
          .executeTakeFirstOrThrow(),
      )

      if (!withdrawResult.ok) {
        this.log?.error(error, 'Failed to save withdraw')
      }
    }

    const seller = await this.db
      .selectFrom('Sellers')
      .select(['email'])
      .where('id', '=', ownerId)
      .where('Sellers.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    void this.getDispatcher().dispatch(
      'hermes.send.template.email.v1',
      {
        to: seller.email,
        template: {
          alias: 'cm-transfer-requested-template',
          model: {
            value: defaultCurrency(value).value.toString(),
            email: seller.email,
            helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
            linkHowCreateSalesFunnel: Env.CLICKMAX_URL_HOW_CREATE_SALES_FUNNEL,
            termsAndPolicies: Env.CLICKMAX_TERMS_AND_POLICIES,
          },
        },
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )
  }

  async updateOrCreateWithdrawStatus(
    externalId: string,
    status: WithdrawStatus,
    reason: string,
    isAutomatic: boolean,
    amount: number,
    bankAccountExternalId: string,
  ) {
    const existingWithdraw = await this.db
      .selectFrom('Withdraws')
      .selectAll()
      .where('externalId', '=', externalId)
      .executeTakeFirst()

    if (existingWithdraw) {
      await this.db
        .updateTable('Withdraws')
        .set({
          status,
          reason,
          isAutomatic,
          transferredAt: status === 'completed' ? new Date() : null,
          updatedAt: new Date(),
        })
        .where('externalId', '=', externalId)
        .execute()

      return
    }

    const bankAccount = await this.db
      .selectFrom('GatewaySellerBankAccounts')
      .select(['id', 'externalId'])
      .where('externalId', '=', bankAccountExternalId)
      .executeTakeFirstOrThrow()

    await this.db
      .insertInto('Withdraws')
      .values({
        status,
        reason,
        amount: Math.floor(amount),
        externalId,
        gatewaySellerBankAccountId: bankAccount.id,
        isAutomatic,
        transferredAt: status === 'completed' ? new Date() : null,
        updatedAt: new Date(),
      })
      .execute()

    return
  }
}
