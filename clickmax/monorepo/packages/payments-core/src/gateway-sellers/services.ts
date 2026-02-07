import type { PaymentsDb, PaymentsKyselyDb } from '@clickmax/models/payments'
import type { Transaction } from 'kysely'
import type { CreateSellerPayload, GatewayProvider } from '../gateways/providers/base.js'
import type { CreateGatewaySeller } from './models.js'

export class GatewaySellerService {
  constructor(private db: PaymentsKyselyDb) {}

  async getGatewaySeller(
    gatewayId: string,
    sellerId: string,
    trx?: PaymentsKyselyDb,
    transaction?: Transaction<PaymentsDb>,
  ) {
    const seller = await (trx || transaction || this.db)
      .selectFrom('GatewaySellers')
      .selectAll()
      .where('gatewayId', '=', gatewayId)
      .where('sellerId', '=', sellerId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .executeTakeFirst()

    return seller
  }

  async createGatewaySeller(dto: CreateGatewaySeller, trx?: PaymentsKyselyDb) {
    const seller = await (trx || this.db)
      .insertInto('GatewaySellers')
      .values(dto)
      .returningAll()
      .executeTakeFirst()

    return seller
  }

  async transferGatewaySeller(
    gatewayId: string,
    currentSellerId: string,
    targetSellerId: string,
    trx?: PaymentsKyselyDb,
  ) {
    const seller = await (trx || this.db)
      .updateTable('GatewaySellers')
      .set({ updatedAt: new Date(), sellerId: targetSellerId })
      .where('gatewayId', '=', gatewayId)
      .where('sellerId', '=', currentSellerId)
      .returningAll()
      .executeTakeFirst()

    return seller
  }

  async updateOrCreateGatewaySeller(
    provider: GatewayProvider,
    sellerId: string,
    gatewayId: string,
    payload: CreateSellerPayload,
    trx?: PaymentsKyselyDb,
  ) {
    const gatewaySeller = await this.getGatewaySeller(gatewayId, sellerId, trx)

    let sellerExternalId = gatewaySeller?.externalId

    if (gatewaySeller) {
      sellerExternalId = await provider.updateSeller({
        ...payload,
        sellerId: gatewaySeller.externalId,
      })
    } else {
      sellerExternalId = await provider.createSeller(payload)

      await this.createGatewaySeller(
        {
          externalId: sellerExternalId,
          rate: 100,
          sellerId,
          gatewayId,
        },
        trx,
      )
    }

    return sellerExternalId
  }

  async deleteGatewaySeller(
    gatewayId: string,
    sellerId: string,
    trx?: PaymentsKyselyDb,
    transaction?: Transaction<PaymentsDb>,
  ) {
    return await (trx || transaction || this.db)
      .updateTable('GatewaySellers')
      .set({ deletedAt: new Date(), updatedAt: new Date(), isActive: false })
      .where('gatewayId', '=', gatewayId)
      .where('sellerId', '=', sellerId)
      .execute()
  }
}
