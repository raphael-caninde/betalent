import type { initDatabase } from '~/server/database/database'
import type { NewServiceOrderEquipment } from '../../core/models/service-order-equipment-model'

export class ServiceOrderEquipmentRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async createMany(serviceOrderEquipments: NewServiceOrderEquipment[]) {
    return await this.db.insertInto('serviceOrderEquipments').values(serviceOrderEquipments).returningAll().execute()
  }

  async deleteById(id: string) {
    return await this.db.deleteFrom('serviceOrderEquipments').where('id', '=', id).execute()
  }
}
