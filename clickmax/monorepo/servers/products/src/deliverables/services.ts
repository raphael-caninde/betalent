import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { ProductService } from '../products/services.js'
import type { CreateDeliverable } from './models.js'

interface DefaultParams {
  id: string
  ownerId: string
}

export class DeliverableService {
  productService!: ProductService

  constructor(private db: ProductsKyselyDb) {}

  async getDeliverables(ownerId: string, offerId: string) {
    const deliverables = await this.db
      .selectFrom('Deliverables')
      .select([
        'id',
        'url',
        'title',
        'description',
        'type',
        'size',
        'category',
        'links',
        'event',
        'email',
        'membership',
        'createdAt',
      ])
      .where('Deliverables.id', 'in', (qb) =>
        qb
          .selectFrom('OfferDeliverables')
          .select('OfferDeliverables.deliverablesId')
          .where('OfferDeliverables.offerId', '=', offerId),
      )
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .execute()

    return deliverables
  }

  async createDeliverable({ offerId, ...dto }: CreateDeliverable & { ownerId: string }) {
    const deliverable = await this.db
      .insertInto('Deliverables')
      .values({
        ...dto,
        links: dto.category === 'link' && dto.links ? dto.links : [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    await this.db
      .insertInto('OfferDeliverables')
      .values({
        deliverablesId: deliverable.id,
        offerId,
      })
      .execute()

    return deliverable
  }

  async updateDeliverable({ offerId, ...dto }: CreateDeliverable, { id, ownerId }: DefaultParams) {
    const deliverable = await this.db
      .updateTable('Deliverables')
      .set({
        ...dto,
        links: dto.category === 'link' && dto.links ? dto.links : [],
      })
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    return deliverable
  }

  async deleteDeliverable({ id, ownerId }: DefaultParams) {
    const deliverable = await this.db
      .updateTable('Deliverables')
      .set({
        updatedAt: new Date(),
        deletedAt: new Date(),
      })
      .where('id', '=', id)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    return deliverable
  }
}
