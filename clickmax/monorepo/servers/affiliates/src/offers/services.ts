import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { nanoid } from 'nanoid'
import { Env } from '../util/environment.js'

const COMMISSION_DEFAULT = 10
export class AffiliationOfferService {
  constructor(
    private db: AffiliatesKyselyDb,
    private productsDb: ProductsKyselyDb,
  ) {}

  async getAffiliationOffer(offerId: string, ownerId: string) {
    const affiliationOfferDb = await this.db
      .selectFrom('Offers')
      .select(['id', 'ownerId', 'hash', 'commission', 'isActive'])
      .where('id', '=', offerId)
      .where('ownerId', '=', ownerId)
      .where('Offers.deletedAt', 'is', null)
      .executeTakeFirst()
    if (affiliationOfferDb) return affiliationOfferDb

    const hash = nanoid(10)
    const affiliationOffer = await this.db
      .insertInto('Offers')
      .values({
        id: offerId,
        hash,
        ownerId,
        commission: COMMISSION_DEFAULT,
      })
      .returning(['id', 'ownerId', 'hash', 'commission', 'isActive'])
      .executeTakeFirstOrThrow()
    return affiliationOffer
  }

  async updateAffiliationOffer(
    offerId: string,
    ownerId: string,
    commission?: number,
    isActive?: boolean,
  ) {
    const affiliationOffer = await this.db
      .updateTable('Offers')
      .set({ commission, isActive, updatedAt: new Date() })
      .where('id', '=', offerId)
      .where('ownerId', '=', ownerId)
      .returning(['id', 'ownerId', 'hash', 'commission', 'isActive'])
      .executeTakeFirstOrThrow()
    return affiliationOffer
  }

  async getActiveOffers(ownerId: string) {
    const ownerOffers = await this.db
      .selectFrom('Offers')
      .select(['id as offerId', 'hash'])
      .where('ownerId', '=', ownerId)
      .where('isActive', '=', true)
      .where('Offers.deletedAt', 'is', null)
      .orderBy('Offers.createdAt', 'desc')
      .execute()

    return ownerOffers
  }

  async deleteOffers(projectId: string, ownerId: string, cookie: string) {
    const offers = await this.productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Products.id', 'Offers.productId')
      .select(['Offers.id'])
      .where('Offers.ownerId', '=', ownerId)
      .where('Products.projectId', '=', projectId)
      .where('Offers.deletedAt', 'is', null)
      .where('Products.deletedAt', 'is', null)
      .execute()

    if (offers.length) {
      const productsApiUrl = Env.CLICKMAX_PRODUCTS_BASE_URL

      const offerIds = offers.map((o) => o.id)

      const productIds = (
        await this.productsDb
          .selectFrom('Products')
          .select(['id'])
          .where('Products.projectId', '=', projectId)
          .execute()
      ).map((p) => p.id)

      let offersResult = null
      let productsResult = null

      try {
        const response = await fetch(`${productsApiUrl}/offers/multiple`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookie!,
          },
          body: JSON.stringify({
            offerIds,
          }),
        })
        offersResult = await response.json()
      } catch (error) {
        console.error('Error deleting offers in products API: ', (error as Error).message)
      }

      try {
        const response = await fetch(`${productsApiUrl}/products/multiple`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookie!,
          },
          body: JSON.stringify({
            productIds,
          }),
        })
        productsResult = await response.json()
      } catch (error) {
        console.error('Error deleting products in products API: ', (error as Error).message)
      }

      const affiliationOffersResult = await this.db
        .updateTable('Offers')
        .set({ deletedAt: new Date(), updatedAt: new Date(), isActive: false })
        .where('Offers.ownerId', '=', ownerId)
        .where(
          'Offers.id',
          'in',
          offers.map((i) => i.id),
        )
        .where('Offers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      return !!affiliationOffersResult.numUpdatedRows && offersResult && productsResult
    }
    return false
  }
}
