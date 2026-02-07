import { OrganizationNotFound } from '@module/identity/exceptions.js'
import type { KyselyDb } from '@shared/database/plugin.js'
import { FarmNotFound } from '../exceptions.js'
import type { createFarmModel, updateFarmModel } from '../models.js'

export class FarmDao {
  constructor(private readonly db: KyselyDb) {}

  async createFarm(organizationId: string, body: createFarmModel) {
    return await this.db.transaction().execute(async (trx) => {
      const farm = await trx
        .insertInto('farm.farms')
        .values({
          ...body,
          organizationId,
        })
        .returningAll()
        .executeTakeFirst()
      if (!farm) throw new OrganizationNotFound()

      await trx
        .insertInto('farm.seasons')
        .values({
          farmId: farm.id,
          name: new Date().toISOString(),
        })
        .execute()

      return farm
    })
  }

  async get(organizationId: string, options: { offset: number; limit: number }) {
    return await this.db
      .selectFrom('farm.farms')
      .where('organizationId', '=', organizationId)
      .where('deletedAt', 'is', null)
      .selectAll()
      .select(({ fn }) => [fn.countAll().over().$castTo<number>().as('total')])
      .orderBy('createdAt', 'desc')
      .offset(options.offset)
      .limit(options.limit)
      .execute()
  }

  async getFarmById(farmId: string, organizationId: string) {
    return this.db
      .selectFrom('farm.farms')
      .selectAll()
      .where('deletedAt', 'is', null)
      .where('id', '=', farmId)
      .where('organizationId', '=', organizationId)
      .executeTakeFirstOrThrow(() => new FarmNotFound())
  }

  async updateFarm(farmId: string, organizationId: string, body: updateFarmModel) {
    return this.db
      .updateTable('farm.farms')
      .set(body)
      .where('id', '=', farmId)
      .where('deletedAt', 'is', null)
      .where('organizationId', '=', organizationId)
      .returningAll()
      .executeTakeFirstOrThrow(() => new FarmNotFound())
  }

  async deleteFarm(farmId: string, organizationId: string) {
    return this.db
      .updateTable('farm.farms')
      .set({ deletedAt: new Date() })
      .where('id', '=', farmId)
      .where('organizationId', '=', organizationId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow(() => new FarmNotFound())
  }
}
