import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { GatewayProvider } from '../gateways/providers/base.js'
import type { CreateGatewaySellerBankAccount, CreateOrUpdateBankAccount } from './models.js'

export class GatewaySellerBankAccountService {
  constructor(private db: PaymentsKyselyDb) {}

  async getGatewaySellerBankAccount(sellerId: string, gatewayId: string, trx?: PaymentsKyselyDb) {
    const gatewaySeller = await (trx || this.db)
      .selectFrom('GatewaySellerBankAccounts')
      .selectAll()
      .where('sellerId', '=', sellerId)
      .where('gatewayId', '=', gatewayId)
      .executeTakeFirst()

    return gatewaySeller
  }

  async createGatewaySellerBankAccount(
    dto: CreateGatewaySellerBankAccount,
    trx?: PaymentsKyselyDb,
  ) {
    const gatewaySeller = await (trx || this.db)
      .insertInto('GatewaySellerBankAccounts')
      .values(dto)
      .returningAll()
      .executeTakeFirst()

    return gatewaySeller
  }

  async updateGatewaySellerBankAccount(
    sellerId: string,
    gatewayId: string,
    dto: { externalId: string },
    trx?: PaymentsKyselyDb,
  ) {
    const gatewaySeller = await (trx || this.db)
      .updateTable('GatewaySellerBankAccounts')
      .set(dto)
      .where('sellerId', '=', sellerId)
      .where('gatewayId', '=', gatewayId)
      .returningAll()
      .executeTakeFirst()

    return gatewaySeller
  }

  async createOrUpdateBankAccount(
    provider: GatewayProvider,
    sellerId: string,
    gatewayId: string,
    sellerExternalId: string,
    payload: CreateOrUpdateBankAccount,
    trx?: PaymentsKyselyDb,
  ) {
    const { id: bankAccountExternalId } = await provider.createBankAccount({
      sellerId: sellerExternalId,
      name:
        payload.accountType === 'company'
          ? payload.business.name
          : `${payload.firstName} ${payload.lastName}`,
      bankCode: payload.bankAccount.bankCode,
      agency: `${payload.bankAccount.agency}${payload.bankAccount.agencyDigit}`,
      accountNumber: `${payload.bankAccount.account}${payload.bankAccount.accountDigit}`,
      documentType: payload.accountType === 'company' ? 'cnpj' : 'cpf',
      document: payload.accountType === 'company' ? payload.business.document : payload.document,
      type: payload.bankAccount.type,
    })

    const bankAccount = await this.getGatewaySellerBankAccount(sellerId, gatewayId, trx)

    if (!bankAccount?.externalId) {
      await this.createGatewaySellerBankAccount(
        {
          externalId: bankAccountExternalId,
          sellerId,
          gatewayId,
        },
        trx,
      )
    } else {
      await provider.deleteBankAccount({
        id: bankAccount.externalId,
        sellerId: sellerExternalId,
      })

      await this.updateGatewaySellerBankAccount(
        sellerId,
        gatewayId,
        {
          externalId: bankAccountExternalId,
        },
        trx,
      )
    }
  }
}
