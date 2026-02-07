import type { initDatabase } from '~/server/database/database'
import type { UpdateServiceOrderObservation } from '../../core/models/service-order-observation-model'

export class ServiceOrderObservationRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async getById(id: string) {
    return this.db
      .selectFrom('serviceOrderObservations')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async update(id: string, data: UpdateServiceOrderObservation) {
    return this.db
      .updateTable('serviceOrderObservations')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async delete(id: string) {
    return this.db.updateTable('serviceOrderObservations').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }
}
