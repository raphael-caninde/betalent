import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { sql } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import type {
  AppendToPackSchema,
  CreatePackSchema,
  ListPacksQuerystringSchema,
  UpdatePackSchema,
} from './models.js'

export class PacksService {
  constructor(private readonly db: ClickmaxKyselyDb) {}

  async createPack(ownerId: string, dto: CreatePackSchema) {
    return await this.db
      .insertInto('api.Packs')
      .values({
        ownerId,
        name: dto.name,
        funnels: dto.funnelIds,
        pages: dto.pageIds,
        cloakers: dto.cloakerIds,
        assets: dto.assetIds,
        flows: dto.flowIds,
      })
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async listPacks(ownerId: string, { page, perPage, column, order }: ListPacksQuerystringSchema) {
    const { limit, offset } = paginateToLimitOffset({
      page,
      perPage,
    })

    const packs = await this.db
      .selectFrom('api.Packs')
      .selectAll()
      .select(({ fn }) => fn.countAll().over().$castTo<number>().as('total'))
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .groupBy('id')
      .limit(limit)
      .offset(offset)
      .orderBy(column || 'createdAt', order)
      .execute()

    return paginate(packs, packs?.[0]?.total || 0, perPage)
  }

  async getPackById(ownerId: string, packId: string) {
    const pack = await this.db
      .selectFrom('api.Packs')
      .where('ownerId', '=', ownerId)
      .where('id', '=', packId)
      .where('deletedAt', 'is', null)
      .select([
        'api.Packs.id',
        'api.Packs.name',
        'api.Packs.createdAt',
        'api.Packs.updatedAt',
        (eb) =>
          jsonArrayFrom(
            eb
              .selectFrom('api.Funnels')
              .select(['id', 'name'])
              .where('api.Funnels.id', '=', sql<string>`ANY(${eb.ref('api.Packs.funnels')})`)
              .where('api.Funnels.deletedAt', 'is', null),
          ).as('funnels'),
        (eb) =>
          jsonArrayFrom(
            eb
              .selectFrom('api.Pages')
              .select(['id', 'name'])
              .where('api.Pages.id', '=', sql<string>`ANY(${eb.ref('api.Packs.pages')})`)
              .where('api.Pages.deletedAt', 'is', null),
          ).as('pages'),
        (eb) =>
          jsonArrayFrom(
            eb
              .selectFrom('editor.Assets')
              .select(['id', 'name'])
              .where('editor.Assets.id', '=', sql<string>`ANY(${eb.ref('api.Packs.assets')})`)
              .where('editor.Assets.deletedAt', 'is', null),
          ).as('assets'),
        (eb) =>
          jsonArrayFrom(
            eb
              .selectFrom('api.Cloakers')
              .select(['id', 'name'])
              .where('api.Cloakers.id', '=', sql<string>`ANY(${eb.ref('api.Packs.cloakers')})`)
              .where('api.Cloakers.deletedAt', 'is', null),
          ).as('cloakers'),
        (eb) =>
          jsonArrayFrom(
            eb
              .selectFrom('flows.Flows')
              .select(['id', 'name'])
              .where('flows.Flows.id', '=', sql<string>`ANY(${eb.ref('api.Packs.flows')})`),
          ).as('flows'),
      ])
      .executeTakeFirstOrThrow()

    this.db.fixInnerSnakeCase(pack, 'funnels')
    this.db.fixInnerSnakeCase(pack, 'pages')
    this.db.fixInnerSnakeCase(pack, 'assets')
    this.db.fixInnerSnakeCase(pack, 'cloakers')
    this.db.fixInnerSnakeCase(pack, 'flows')

    return pack
  }

  async deletePack(ownerId: string, packId: string) {
    const now = new Date()
    await this.db
      .updateTable('api.Packs')
      .set({
        updatedAt: now,
        deletedAt: now,
      })
      .where('id', '=', packId)
      .where('ownerId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()

    return true
  }

  async appendToPack(ownerId: string, packId: string, dto: AppendToPackSchema) {
    const currentPack = await this.db
      .selectFrom('api.Packs')
      .select(['id', 'funnels', 'pages', 'cloakers', 'assets', 'flows'])
      .where('deletedAt', 'is', null)
      .where('ownerId', '=', ownerId)
      .where('id', '=', packId)
      .executeTakeFirstOrThrow()

    const funnels = [...new Set([...currentPack.funnels, ...(dto.funnelIds || [])])]
    const pages = [...new Set([...currentPack.pages, ...(dto.pageIds || [])])]
    const cloakers = [...new Set([...currentPack.cloakers, ...(dto.cloakerIds || [])])]
    const assets = [...new Set([...currentPack.assets, ...(dto.assetIds || [])])]
    const flows = [...new Set([...currentPack.flows, ...(dto.flowIds || [])])]

    const updatedPack = await this.db
      .updateTable('api.Packs')
      .set({
        name: dto.name,
        funnels,
        pages,
        cloakers,
        assets,
        flows,
        updatedAt: new Date(),
      })
      .where('id', '=', packId)
      .returningAll()
      .executeTakeFirstOrThrow()

    return updatedPack
  }

  async updatePack(ownerId: string, packId: string, dto: UpdatePackSchema) {
    return await this.db
      .updateTable('api.Packs')
      .set({
        name: dto.name,
        funnels: dto.funnelIds || [],
        pages: dto.pageIds || [],
        cloakers: dto.cloakerIds || [],
        assets: dto.assetIds || [],
        flows: dto.flowIds || [],
        updatedAt: new Date(),
      })
      .where('deletedAt', 'is', null)
      .where('ownerId', '=', ownerId)
      .where('id', '=', packId)
      .returningAll()
      .executeTakeFirstOrThrow()
  }
}
