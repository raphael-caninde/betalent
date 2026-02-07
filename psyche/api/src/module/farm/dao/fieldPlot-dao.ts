import type { KyselyDb } from '@shared/database/plugin.js'
import { CropNotFound, FieldPlotNotFound, SeasonNotFound } from '../exceptions.js'
import type { createFieldPlotModel, updateFieldPlotModel } from '../models.js'

export class FieldPlotDao {
  constructor(private readonly db: KyselyDb) {}

  private async getCurrentSeasonId(farmId: string): Promise<string> {
    return this.db.transaction().execute(async (trx) => {
      const season = await trx
        .selectFrom('farm.seasons')
        .where('farm.seasons.farmId', '=', farmId)
        .where('farm.seasons.deletedAt', 'is', null)
        .orderBy('farm.seasons.createdAt', 'desc')
        .select('farm.seasons.id')
        .executeTakeFirst()

      if (!season) throw new SeasonNotFound()
      return season.id
    })
  }

  private async createEmptyPolygon(): Promise<string> {
    return this.db.transaction().execute(async (trx) => {
      const poly = await trx
        .insertInto('farm.polygons')
        .defaultValues()
        .returning('farm.polygons.id')
        .executeTakeFirst()

      if (!poly) throw new Error()
      return poly.id
    })
  }

  private async insertCoordinates(polygonId: string, coords: { x: number; y: number }[]) {
    if (coords.length === 0) return []

    return this.db.transaction().execute(async (trx) => {
      const rows = coords.map(({ x, y }) => ({
        x,
        y,
        polygonId,
      }))
      const inserted = await trx
        .insertInto('farm.coordinates')
        .values(rows)
        .returning(['farm.coordinates.x', 'farm.coordinates.y'])
        .execute()

      return inserted.map(({ x, y }) => ({ x, y }))
    })
  }

  async create(farmId: string, body: createFieldPlotModel) {
    const { cropId, variety, notes, polygon = [], name } = body

    const seasonId = await this.getCurrentSeasonId(farmId)
    const polygonId = await this.createEmptyPolygon()

    const fp = await this.db.transaction().execute(async (trx) => {
      const fieldPlot = await trx
        .insertInto('farm.fieldPlots')
        .values({ name, cropId, variety, notes, polygonId })
        .returning([
          'farm.fieldPlots.id',
          'farm.fieldPlots.name',
          'farm.fieldPlots.cropId',
          'farm.fieldPlots.variety',
          'farm.fieldPlots.notes',
        ])
        .executeTakeFirst()
        .catch(() => {
          throw new CropNotFound()
        })

      if (!fieldPlot) throw new Error()

      await trx
        .insertInto('farm.seasonFieldPlots')
        .values({ fieldPlotId: fieldPlot.id, seasonId })
        .execute()

      return fieldPlot
    })

    const polygonCoordinates = await this.insertCoordinates(polygonId, polygon)

    return {
      id: fp.id,
      name: fp.name,
      cropId: fp.cropId,
      variety: fp.variety,
      notes: fp.notes,
      polygon: polygonCoordinates,
    }
  }

  async get(farmId: string, options: { offset: number; limit: number }) {
    const seasonId = await this.getCurrentSeasonId(farmId).catch(() => null)
    if (!seasonId) {
      return []
    }

    const rows = await this.db
      .selectFrom('farm.seasonFieldPlots as sfp')
      .innerJoin('farm.seasons as s', 'sfp.seasonId', 's.id')
      .innerJoin('farm.farms as f', 's.farmId', 'f.id')
      .innerJoin('farm.fieldPlots as fp', 'sfp.fieldPlotId', 'fp.id')
      .where('sfp.seasonId', '=', seasonId)
      .where('sfp.deletedAt', 'is', null)
      .where('fp.deletedAt', 'is', null)
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'fp.id',
        'fp.name',
        'fp.variety',
        'fp.notes',
        'f.address',
      ])
      .orderBy('fp.createdAt', 'desc')
      .offset(options.offset)
      .limit(options.limit)
      .execute()

    return rows
  }

  async getById(fieldPlotId: string, farmId: string) {
    return this.db.transaction().execute(async (trx) => {
      const fp = await trx
        .selectFrom('farm.fieldPlots as fp')
        .innerJoin('farm.seasonFieldPlots as sfp', 'fp.id', 'sfp.fieldPlotId')
        .innerJoin('farm.seasons as s', 'sfp.seasonId', 's.id')
        .innerJoin('farm.farms as f', 's.farmId', 'f.id')
        .innerJoin('farm.crops as c', 'fp.cropId', 'c.id')
        .where('f.id', '=', farmId)
        .where('fp.id', '=', fieldPlotId)
        .where('fp.deletedAt', 'is', null)
        .select([
          'fp.id',
          'fp.name',
          'fp.variety',
          'fp.notes',
          'fp.polygonId',
          'f.address',
          'fp.createdAt',
          'fp.updatedAt',
          'fp.deletedAt',
          'c.key as cropName',
        ])
        .executeTakeFirst()

      if (!fp) throw new FieldPlotNotFound()

      const coords = await trx
        .selectFrom('farm.coordinates')
        .where('farm.coordinates.polygonId', '=', fp.polygonId)
        .orderBy('farm.coordinates.createdAt asc')
        .select(['farm.coordinates.x', 'farm.coordinates.y'])
        .execute()

      return {
        id: fp.id,
        name: fp.name,
        variety: fp.variety,
        notes: fp.notes,
        address: fp.address,
        crops: fp.cropName,
        polygon: {
          id: fp.polygonId,
          coordinates: coords.map(({ x, y }) => ({ x, y })),
        },
        createdAt: fp.createdAt,
        updatedAt: fp.updatedAt,
        deletedAt: fp.deletedAt,
      }
    })
  }

  async update(fieldPlotId: string, farmId: string, body: updateFieldPlotModel) {
    const { polygon, ...data } = body

    const updated = await this.db.transaction().execute(async (trx) => {
      const u = await trx
        .updateTable('farm.fieldPlots')
        .set(data)
        .from('farm.seasonFieldPlots as sfp')
        .innerJoin('farm.seasons as s', 'sfp.seasonId', 's.id')
        .where('farm.fieldPlots.id', '=', fieldPlotId)
        .where('s.farmId', '=', farmId)
        .where('farm.fieldPlots.deletedAt', 'is', null)
        .returning([
          'farm.fieldPlots.id',
          'farm.fieldPlots.name',
          'farm.fieldPlots.cropId',
          'farm.fieldPlots.variety',
          'farm.fieldPlots.notes',
          'farm.fieldPlots.polygonId',
        ])
        .executeTakeFirst()

      if (!u) throw new FieldPlotNotFound()
      return u
    })

    let finalCoords: { x: number; y: number }[] = []
    if (body.polygon) {
      finalCoords = await this.insertCoordinates(updated.polygonId, body.polygon)
    }

    return {
      id: updated.id,
      name: updated.name,
      cropId: updated.cropId,
      variety: updated.variety,
      notes: updated.notes,
      polygon: finalCoords,
    }
  }

  async delete(fieldPlotId: string) {
    const deleted = await this.db
      .updateTable('farm.fieldPlots')
      .set({ deletedAt: new Date() })
      .where('id', '=', fieldPlotId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirst()

    if (!deleted) throw new FieldPlotNotFound()
    return deleted
  }

  async getCrops() {
    return this.db
      .selectFrom('farm.crops')
      .where('deletedAt', 'is', null)
      .select(['id', 'key'])
      .execute()
      .then((crops) => {
        if (!crops) throw new CropNotFound()
        return crops
      })
  }
}
