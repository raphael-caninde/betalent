import { catchError } from '@shared/lib/catch-errors.js'
import type { FarmDao } from '../dao/farm-dao.js'
import type { FieldPlotDao } from '../dao/fieldPlot-dao.js'
import { CropNotFound, FarmNotFound, FieldPlotNotFound } from '../exceptions.js'
import type { createFieldPlotModel, updateFieldPlotModel } from '../models.js'

export class FieldPlotService {
  constructor(
    private readonly fieldPlotDao: FieldPlotDao,
    private readonly farmDao: FarmDao,
  ) {}

  async create(farmId: string, organizationId: string, body: createFieldPlotModel) {
    const [farmNotFound] = await catchError(this.farmDao.getFarmById(farmId, organizationId))

    if (farmNotFound) {
      throw new FarmNotFound()
    }

    const [error, plotField] = await catchError(this.fieldPlotDao.create(farmId, body))

    if (error && error instanceof CropNotFound) {
      throw new CropNotFound()
    }

    return plotField
  }

  async get(farmId: string, organizationId: string, options: { offset: number; limit: number }) {
    const [farmNotFound] = await catchError(this.farmDao.getFarmById(farmId, organizationId))

    if (farmNotFound) {
      throw new FarmNotFound()
    }

    return await this.fieldPlotDao.get(farmId, options)
  }

  async getById(farmId: string, organizationId: string, fieldPlotId: string) {
    const [farmNotFound] = await catchError(this.farmDao.getFarmById(farmId, organizationId))

    if (farmNotFound) {
      throw new FarmNotFound()
    }

    const [error, fieldPlot] = await catchError(this.fieldPlotDao.getById(fieldPlotId, farmId))

    if (error) {
      throw new FieldPlotNotFound()
    }

    return fieldPlot
  }

  async update(
    farmId: string,
    organizationId: string,
    fieldPlotId: string,
    body: updateFieldPlotModel,
  ) {
    const [farmNotFound] = await catchError(this.farmDao.getFarmById(farmId, organizationId))

    if (farmNotFound) {
      throw new FarmNotFound()
    }

    const [error, updateFieldPlot] = await catchError(
      this.fieldPlotDao.update(fieldPlotId, farmId, body),
    )

    if (error && error instanceof FieldPlotNotFound) {
      throw new FieldPlotNotFound()
    }

    if (error) throw new Error()

    return updateFieldPlot
  }

  async delete(farmId: string, organizationId: string, fieldPlotId: string) {
    const [farmNotFound] = await catchError(this.farmDao.getFarmById(farmId, organizationId))

    if (farmNotFound) {
      throw new FarmNotFound()
    }

    const [error, result] = await catchError(this.fieldPlotDao.delete(fieldPlotId))

    if (error && error instanceof FieldPlotNotFound) {
      throw new FieldPlotNotFound()
    }

    return result
  }

  async getCrops() {
    const [error, crops] = await catchError(this.fieldPlotDao.getCrops())

    if (error) {
      throw new CropNotFound()
    }

    return crops
  }
}
