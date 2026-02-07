import { catchError } from '@shared/lib/catch-errors.js'
import type { FarmDao } from '../dao/farm-dao.js'
import { FarmNotFound } from '../exceptions.js'
import type { createFarmModel, updateFarmModel } from '../models.js'

export class FarmService {
  constructor(private readonly farmDao: FarmDao) {}

  async createFarm(organizationId: string, farmData: createFarmModel) {
    const [error, farm] = await catchError(this.farmDao.createFarm(organizationId, farmData))

    if (error) {
      throw new Error('Error creating farm')
    }

    return farm
  }

  async getFarmById(farmId: string, organizationId: string) {
    const [error, farm] = await catchError(this.farmDao.getFarmById(farmId, organizationId))

    if (error) throw error

    return farm
  }

  async updateFarm(farmId: string, organizationId: string, farmData: updateFarmModel) {
    const [error, updatedFarm] = await catchError(
      this.farmDao.updateFarm(farmId, organizationId, farmData),
    )

    if (error) {
      throw new FarmNotFound()
    }

    return updatedFarm
  }

  async deleteFarm(farmId: string, organizationId: string) {
    const [error] = await catchError(this.farmDao.deleteFarm(farmId, organizationId))

    if (error) {
      throw new FarmNotFound()
    }
  }

  async get(organizationId: string, options: { offset: number; limit: number }) {
    const [error, farms] = await catchError(this.farmDao.get(organizationId, options))

    if (error) throw error

    return farms
  }
}
