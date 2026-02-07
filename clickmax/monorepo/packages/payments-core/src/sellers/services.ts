import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { GatewaySellerService } from '../gateway-sellers/services.js'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import type { GatewayService } from '../gateways/services.js'
import { Env } from '../util/environment.js'
import type { CreateAndUpdateSeller } from './models.js'

export class SellerService {
  private getDispatcher: () => PaymentsEventDispatcher

  constructor(
    private db: PaymentsKyselyDb,
    private gatewayService: GatewayService,
    getDispatcher: () => PaymentsEventDispatcher,
    private gatewaySellerService: GatewaySellerService,
  ) {
    this.getDispatcher = getDispatcher
  }

  async getSeller(id: string, trx?: PaymentsKyselyDb) {
    const seller = await (trx || this.db)
      .selectFrom('Sellers')
      .where('id', '=', id)
      .where('Sellers.deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirstOrThrow()

    return seller
  }

  async getSellerWithValidBankAccount(id: string, trx?: PaymentsKyselyDb) {
    const seller = await (trx || this.db)
      .selectFrom('Sellers')
      .innerJoin('GatewaySellers', 'Sellers.id', 'GatewaySellers.sellerId')
      .innerJoin('GatewaySellerBankAccounts', 'Sellers.id', 'GatewaySellerBankAccounts.sellerId')
      .selectAll('Sellers')
      .where('Sellers.id', '=', id)
      .where('Sellers.deletedAt', 'is', null)
      .where('GatewaySellers.id', 'is not', null)
      .where('GatewaySellers.deletedAt', 'is', null)
      .where('GatewaySellerBankAccounts.id', 'is not', null)
      .executeTakeFirstOrThrow()

    return seller
  }

  async createSeller(dto: CreateAndUpdateSeller & { id: string }, trx?: PaymentsKyselyDb) {
    const seller = await (trx || this.db)
      .insertInto('Sellers')
      .values(dto)
      .returningAll()
      .executeTakeFirstOrThrow()

    return seller
  }

  async updateSeller(
    id: string,
    dto: CreateAndUpdateSeller,
    trx?: PaymentsKyselyDb,
    newSellerId?: string,
  ) {
    const seller = await (trx || this.db)
      .updateTable('Sellers')
      .set({
        ...dto,
        id: newSellerId || id,
        updatedAt: new Date(),
      })
      .where('id', '=', id)
      .where('Sellers.deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirst()

    return seller
  }

  async updateSellerStatusByExternalId(externalId: string, isActive: boolean) {
    await this.db
      .updateTable('GatewaySellers')
      .set({
        isActive,
        updatedAt: new Date(),
      })
      .where('externalId', '=', externalId)
      .execute()
  }

  async createOrUpdateSeller(id: string, dto: CreateAndUpdateSeller, trx?: PaymentsKyselyDb) {
    const seller = await this.updateSeller(id, dto, trx)
    if (!seller) {
      const createdSeller = await this.createSeller({ ...dto, id }, trx)
      return createdSeller
    }
    return seller
  }

  async updateSellerEmailByUserId(id: string, email: string) {
    await this.db
      .updateTable('Sellers')
      .set({
        updatedAt: new Date(),
        email,
      })
      .where('id', '=', id)
      .executeTakeFirstOrThrow()
  }

  async getBalance(sellerId: string) {
    const gateways = this.gatewayService.getGatewaysStream()

    let balance = 0
    let accountBalance = 0

    for await (const gateway of gateways) {
      const provider = await getGatewayProvider(gateway)

      const { availableBalance, pendingBalance } = await this.gatewayService.getBalance(
        provider,
        sellerId,
      )

      balance += availableBalance
      accountBalance += pendingBalance
    }

    return { balance, accountBalance }
  }

  async getBankAccount(sellerId: string, trx?: PaymentsKyselyDb) {
    const bankAccount = await (trx || this.db)
      .selectFrom('Sellers')
      .select(['bankAccount'])
      .where('id', '=', sellerId)
      .where('Sellers.deletedAt', 'is', null)
      .executeTakeFirst()

    return bankAccount
  }

  async getBalanceByGateway(sellerId: string) {
    const gateways = this.gatewayService.getGatewaysStream()

    const balances = []
    let total = 0

    for await (const gateway of gateways) {
      const provider = await getGatewayProvider(gateway)

      const { availableBalance } = await this.gatewayService.getBalance(provider, sellerId)

      balances.push({ gateway, availableBalance })
      total += availableBalance
    }

    return { balances, total }
  }

  async sendBankAccountCreationEmail(
    sellerId: string,
    log: FastifyBaseLogger | null,
    trx?: PaymentsKyselyDb,
  ) {
    const seller = await this.getSeller(sellerId, trx)

    if (!seller) {
      return
    }

    const formattedDocument =
      seller.document.length > 11
        ? seller.document.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
        : seller.document.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')

    void this.getDispatcher().dispatch(
      'hermes.send.template.email.v1',
      {
        to: seller.email,
        template: {
          alias: 'cm-bank-account-registered-template',
          model: {
            name: seller.firstName,
            socialReason:
              seller.accountType === 'company'
                ? seller.business!.name
                : `${seller.firstName} ${seller.lastName}`,
            cnpj: formattedDocument,
            email: seller.email,
            linkSeeDetails: new URL('/-/sales/wallet', Env.VITE_USER_BASE_URL).toString(),
          },
        },
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )
  }

  async deleteSeller(id: string) {
    const gateways = this.gatewayService.getGatewaysStream()

    const seller = await this.getSeller(id)

    return await this.db.transaction().execute(async (trx) => {
      for await (const gateway of gateways) {
        // TODO: Remove this condition when we have more gateways
        if (gateway.name !== 'iopay') continue

        const provider = await getGatewayProvider(gateway)
        if (!provider) continue

        const gatewaySeller = await this.gatewaySellerService.getGatewaySeller(
          gateway.id,
          id,
          undefined,
          trx,
        )
        if (!gatewaySeller) continue

        // Delete seller from IOPAY
        const response = await provider.deleteSeller({
          document: seller.document,
          sellerId: gatewaySeller.externalId,
        })

        // Delete seller from clickmax_payments.GatewaySellers
        if (response.deleted)
          await this.gatewaySellerService.deleteGatewaySeller(gateway.id, id, undefined, trx)
      }

      // Check if the seller was deleted from all gateways
      const notDeletedGatewaySellers = await trx
        .selectFrom('GatewaySellers')
        .selectAll()
        .where('GatewaySellers.sellerId', '=', id)
        .where('GatewaySellers.deletedAt', 'is', null)
        .execute()

      if (notDeletedGatewaySellers.length) {
        throw httpErrors.internalServerError(
          'Failed to delete seller from all gateways. Cannot delete seller account.',
        )
      }

      // Delete seller from clickmax_payments.Sellers
      const deletedSeller = await trx
        .updateTable('Sellers')
        .set({
          deletedAt: new Date(),
          updatedAt: new Date(),
        })
        .where('Sellers.id', '=', id)
        .where('Sellers.deletedAt', 'is', null)
        .returningAll()
        .executeTakeFirstOrThrow()

      return !!deletedSeller.deletedAt
    })
  }

  private createTransferPayload(
    currentSeller: Awaited<ReturnType<typeof this.getSeller>>,
    targetSellerInfo?: CreateAndUpdateSeller,
  ): CreateAndUpdateSeller {
    const isTargetSellerCompany = targetSellerInfo?.accountType === 'company'
    const isCurrentSellerCompany =
      !targetSellerInfo?.accountType && currentSeller.accountType === 'company'
    const isCompany = isTargetSellerCompany || isCurrentSellerCompany

    const basePayload = {
      ...currentSeller,
      ...targetSellerInfo,
    }

    if (isCompany) {
      return {
        ...basePayload,
        accountType: 'company',
        business: isTargetSellerCompany ? targetSellerInfo?.business : currentSeller.business!,
      }
    }

    return { ...basePayload, accountType: 'individual' }
  }

  async transferSeller(
    currentSellerId: string,
    targetSellerId: string,
    targetSeller?: CreateAndUpdateSeller,
  ) {
    const gateways = this.gatewayService.getGatewaysStream()

    const currentSeller = await this.getSeller(currentSellerId)

    const transferPayload = this.createTransferPayload(currentSeller, targetSeller)

    for await (const gateway of gateways) {
      // TODO: Remove this condition when we have more gateways
      if (gateway.name !== 'iopay') continue

      const provider = await getGatewayProvider(gateway)
      if (!provider) continue

      // Transfer in IOPAY
      const iopayResponse = await this.gatewaySellerService.updateOrCreateGatewaySeller(
        provider,
        currentSellerId,
        gateway.id,
        transferPayload,
      )

      // Transfer in clickmax_payments.GatewaySellers
      if (iopayResponse)
        await this.gatewaySellerService.transferGatewaySeller(
          gateway.id,
          currentSellerId,
          targetSellerId,
        )
    }

    // Transfer in clickmax_payments.Sellers
    const updateResponse = await this.updateSeller(
      currentSellerId,
      transferPayload,
      undefined,
      targetSellerId,
    )

    return updateResponse?.id === targetSellerId
  }
}
