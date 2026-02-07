import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import baseConfig from './base-config.js'
import type { CreateCustomCheckout } from './models.js'

export class CustomCheckoutService {
  constructor(
    private db: PaymentsKyselyDb,
    private funnelsDb: FunnelsKyselyDb,
    private productsDb: ProductsKyselyDb,
  ) {}

  async getCustomCheckout(pageId: string, ownerId?: string) {
    const customCheckout = await this.db
      .selectFrom('CustomCheckouts')
      .select(['configs'])
      // .$if(!!ownerId, (eb) => eb.where('ownerId', '=', ownerId!))
      .where('pageId', '=', pageId)
      .executeTakeFirst()

    const funnelStartOffersIds = await this.funnelsDb
      .selectFrom('Nodes')
      .innerJoin('Nodes as offerNodes', (join) =>
        join
          .onRef('offerNodes.funnelId', '=', 'Nodes.funnelId')
          .on('Nodes.pageId', '=', pageId)
          .on('Nodes.isStartOffer', 'is not', true)
          .on('Nodes.isMainStartOffer', 'is not', true)
          .on('Nodes.deletedAt', 'is', null)
          .on('offerNodes.deletedAt', 'is', null)
          .on((eb) =>
            eb.or([
              eb('offerNodes.isStartOffer', 'is', true),
              eb('offerNodes.isMainStartOffer', 'is', true),
            ]),
          ),
      )
      .select(['offerNodes.offerId'])
      .execute()

    let isOTO = false
    if (funnelStartOffersIds.length) {
      const funnelStartOffers = await this.productsDb
        .selectFrom('Offers')
        .select(['paymentMethods', 'externalUrl'])
        .where(
          'id',
          'in',
          funnelStartOffersIds!.map(({ offerId }) => offerId),
        )
        .where('deletedAt', 'is', null)
        .execute()

      const onlyCardOffers = funnelStartOffers.filter(({ paymentMethods, externalUrl }) => {
        return (
          externalUrl === null &&
          paymentMethods.pix.active === false &&
          paymentMethods.boleto.active === false &&
          paymentMethods.credit.active === true
        )
      })

      if (onlyCardOffers.length === funnelStartOffersIds.length) {
        isOTO = true
      }
    }

    if (customCheckout) {
      return { configs: customCheckout.configs, isOTO }
    }

    if (!ownerId) {
      throw httpErrors.badRequest('Custom checkout not found')
    }

    await this.createOrUpdateCustomCheckout(ownerId, pageId, { configs: baseConfig })

    return { configs: baseConfig, isOTO }
  }

  async createOrUpdateCustomCheckout(ownerId: string, pageId: string, dto: CreateCustomCheckout) {
    const checkout = await this.db
      .updateTable('CustomCheckouts')
      .where('ownerId', '=', ownerId)
      .where('pageId', '=', pageId)
      .set({
        configs: dto.configs,
      })
      .returning(['id'])
      .executeTakeFirst()

    if (!checkout) {
      await this.db
        .insertInto('CustomCheckouts')
        .values({ ownerId, pageId, configs: dto.configs })
        .execute()
    }
  }
}
