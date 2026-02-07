import { randomUUID } from 'node:crypto'
import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import { type AssetsSchema, AssetTypeSchema, type EditorKyselyDb } from '@clickmax/models/editor'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import type {
  AssetCountRecordSchema,
  AssetsWithAssociationSchema,
  CloneAssetsSchema,
  CreateAssetSchema,
  CreateFolderSchema,
  FolderCountRecordSchema,
  GetAssetNumbers,
  ListAssetsSchema,
  ListFoldersSchema,
  UpdateAssetSchema,
  UpdateFolderSchema,
} from './models.js'
export class AssetService {
  /**
   * Enriquecimento de assets com informações de pasta e associações.
   *
   * Para cada asset fornecido, o método:
   * - Recupera associações com projetos, produtos e afiliados (via `AssetsAssociations`)
   * - Busca o nome da pasta (caso `folderId` esteja presente e válido)
   * - Formata a data de criação (`addedAt`)
   */
  private async getAssociationsAndFolders(
    assets: Static<typeof AssetsSchema>[],
    ownerId: string,
  ): Promise<AssetsWithAssociationSchema[]> {
    const seenIds = new Set<string>()

    return Promise.all(
      assets.flatMap(async (asset) => {
        // Evita processar o mesmo asset mais de uma vez
        if (seenIds.has(asset.id)) {
          return []
        }

        seenIds.add(asset.id)

        // Busca associações do asset (projeto, produto, afiliado)
        const associations = await this.editorDb
          .selectFrom('AssetsAssociations')
          .selectAll()
          .where('assetId', '=', asset.id)
          .where('deletedAt', 'is', null)
          .execute()

        // Busca nome da pasta, se houver folderId
        let folderName: string | null = null
        if (asset.folderId) {
          const folder = await this.editorDb
            .selectFrom('AssetFolders')
            .selectAll()
            .where('id', '=', asset.folderId)
            .where('userId', '=', ownerId)
            .where('deletedAt', 'is', null)
            .executeTakeFirst()

          folderName = folder?.name ?? ''
        }

        // Enriquecimento do asset
        return [
          {
            ...asset,
            addedAt: asset.createdAt,
            folderName,
            associations: {
              projectIds: associations.map((ass) => ass.projectId!).filter(Boolean),
              productIds: associations.map((ass) => ass.productId!).filter(Boolean),
              affiliateIds: associations.map((ass) => ass.affiliateId!).filter(Boolean),
            },
          },
        ]
      }),
    ).then((r) => r.flat())
  }

  constructor(
    private editorDb: EditorKyselyDb,
    private s3: FastifyInstance['s3'],
  ) {}

  async listAssets(dto: ListAssetsSchema, ownerId: string) {
    await this.createAndPopulateGlobalFolder(ownerId)

    const { page, perPage, folderId, projectId, searchText, type, order, column } = dto
    const { limit, offset } = paginateToLimitOffset({ page, perPage })

    const types = type ? type.map((t) => t) : []

    const [assets, count] = await Promise.all([
      this.editorDb
        .selectFrom('Assets')
        .selectAll()
        .leftJoin('AssetsAssociations', 'assetId', 'Assets.id')
        .where('Assets.userId', '=', ownerId)
        .where('Assets.deletedAt', 'is', null)
        .$if(!!folderId, (qb) => qb.where('Assets.folderId', '=', folderId!))
        .$if(!!types.length, (qb) => qb.where('Assets.type', 'in', types))
        .$if(!!projectId, (qb) => qb.where('AssetsAssociations.projectId', '=', projectId!))
        .$if(!!searchText, (qb) => qb.where('Assets.name', 'ilike', `%${searchText}%`))
        .orderBy(`Assets.${column}`, order)
        .limit(limit)
        .offset(offset)
        .execute(),

      this.editorDb
        .selectFrom('Assets')
        .select((s) => s.fn.countAll<number>().as('count'))
        .leftJoin('AssetsAssociations', 'assetId', 'Assets.id')
        .where('Assets.userId', '=', ownerId)
        .where('Assets.deletedAt', 'is', null)
        .$if(!!folderId, (qb) => qb.where('Assets.folderId', '=', folderId!))
        .$if(!!types.length, (qb) => qb.where('Assets.type', 'in', types))
        .$if(!!projectId, (qb) => qb.where('AssetsAssociations.projectId', '=', projectId!))
        .$if(!!searchText, (qb) => qb.where('Assets.name', 'ilike', `%${searchText}%`))
        .executeTakeFirstOrThrow()
        .then((c) => Number(c.count)),
    ])

    const responseAssets = await this.getAssociationsAndFolders(assets, ownerId)
    return paginate(responseAssets, count, perPage)
  }

  async getAssetById(assetId: string, ownerId: string) {
    const asset = await this.editorDb
      .selectFrom('Assets')
      .selectAll()
      .where('id', '=', assetId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const [row] = await this.getAssociationsAndFolders([asset], ownerId)
    return row
  }

  async createAsset(dto: CreateAssetSchema, ownerId: string, log: FastifyBaseLogger | null) {
    const head = await this.s3.projects.head([dto.path])

    if (!head) {
      log?.error({ ...dto, key: this.s3.projects.buildKey([dto.path]) })
      throw httpErrors.badRequest('Asset does not exist in S3')
    }

    // caso o usuario nao passe a pasta, ele vai para a global
    if (!dto.folderId) {
      const globalFolder = await this.editorDb
        .selectFrom('AssetFolders')
        .select('id')
        .where('userId', '=', ownerId)
        .where('isGlobal', '=', true)
        .where('deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      dto.folderId = globalFolder.id
    }

    const asset = await this.editorDb
      .insertInto('Assets')
      .returningAll()
      .values({
        userId: ownerId,
        path: dto.path,
        type: dto.type,
        name: dto.name,
        size: head.ContentLength,
        alt: dto.alt || dto.name,
        folderId: dto.folderId,
      })
      .executeTakeFirstOrThrow()

    if (dto.projectId) {
      void this.editorDb
        .insertInto('AssetsAssociations')
        .returningAll()
        .values({
          userId: ownerId,
          assetId: asset.id,
          projectId: dto.projectId,
        })
        .execute()
        .catch((error) => log?.error(error))
    }

    return asset
  }

  async cloneAsset(dto: CloneAssetsSchema, ownerId: string, log: FastifyBaseLogger | null) {
    const { sourceAssetsIds, projectId, projectName, isInternalDuplication, affiliateId } = dto
    const duplicatorId = isInternalDuplication ? affiliateId! : ownerId

    return await this.editorDb.transaction().execute(async (trx) => {
      // Cria pasta de destino
      const folder = await trx
        .insertInto('AssetFolders')
        .returningAll()
        .values({
          userId: duplicatorId,
          name: projectName,
          projectId,
          isGlobal: false,
        })
        .executeTakeFirstOrThrow()

      // Busca assets de origem
      const sourceAssets = await trx
        .selectFrom('Assets')
        .selectAll()
        .where('id', 'in', sourceAssetsIds)
        .where('deletedAt', 'is', null)
        .execute()

      if (sourceAssets.length === 0) {
        throw httpErrors.badRequest('No assets found with provided ids')
      }

      // Copia para S3 e obtém novos paths + tamanhos
      const clones = await Promise.all(
        sourceAssets.map(async (a) => {
          const newPath = await this.s3.projects.copyObject(
            [a.path],
            [duplicatorId, 'assets', randomUUID()],
          )
          const head = await this.s3.projects.head([newPath])

          if (!head) {
            log?.error({ assetId: a.id, newPath, duplicatorId })
            throw httpErrors.internalServerError('Could not copy asset to S3')
          }

          return { sourceId: a.id, ...a, newPath, size: head.ContentLength ?? 0 }
        }),
      )

      // persiste todos os Assets recém-criados no s3
      const insertedAssets = await trx
        .insertInto('Assets')
        .values(
          clones.map(({ newPath, type, name, size, alt }) => ({
            userId: duplicatorId,
            path: newPath,
            type,
            name,
            size,
            alt: alt ?? name,
            folderId: folder.id,
          })),
        )
        .returningAll()
        .execute()

      // Cria de uma vez todas as associações
      await trx
        .insertInto('AssetsAssociations')
        .values(
          clones.flatMap((clone, idx) => {
            const newAssetId = insertedAssets[idx]!.id
            return [
              // Associação de origem -> duplicador
              {
                assetId: clone.sourceId,
                userId: clone.userId, // dono original
                affiliateId: duplicatorId,
              },
              // Associação duplicado -> projeto
              {
                assetId: newAssetId,
                userId: duplicatorId,
                projectId,
              },
            ]
          }),
        )
        .execute()

      return insertedAssets
    })
  }

  async updateAsset(assetId: string, { folderId, name, alt }: UpdateAssetSchema, ownerId: string) {
    await this.editorDb
      .updateTable('Assets')
      .where('id', '=', assetId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .set({
        folderId,
        name,
        alt,
      })
      .executeTakeFirstOrThrow()

    return true
  }

  async deleteAsset(assetId: string, ownerId: string, isTemplate: boolean) {
    const asset = await this.editorDb
      .selectFrom('Assets')
      .selectAll()
      .where('id', '=', assetId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const pathToFile = asset.path.replace(`${process.env.CLICKMAX_S3_URL_PROJECTS}/`, '')

    if (isTemplate) {
      await this.s3.projects.delete([pathToFile])
    }

    await this.editorDb
      .updateTable('Assets')
      .set({ deletedAt: new Date() })
      .where('id', '=', assetId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    return true
  }

  async upload(mimetype: string, ownerId: string) {
    const filename = [ownerId, 'assets', randomUUID()]

    return {
      signedUrl: await this.s3.projects.getSignedUploadUrl(filename, mimetype),
      finalUrl: this.s3.projects.getUrl(filename),
    }
  }

  private async countProjectItems(
    projectId: string,
    ownerId: string,
  ): Promise<AssetCountRecordSchema> {
    return this.editorDb
      .selectFrom('AssetsAssociations')
      .innerJoin('Assets', 'Assets.id', 'AssetsAssociations.assetId')
      .select((eb) =>
        AssetTypeSchema.anyOf.map((type) =>
          eb.fn
            .count<number>('Assets.id')
            .filterWhere('Assets.type', '=', type.const)
            .as(type.const),
        ),
      )
      .select((eb) => eb.fn.count<number>('Assets.id').distinct().as('total'))
      .select('AssetsAssociations.projectId as id')
      .where('AssetsAssociations.userId', '=', ownerId)
      .where('AssetsAssociations.projectId', '=', projectId)
      .where('AssetsAssociations.deletedAt', 'is', null)
      .where('Assets.deletedAt', 'is', null)
      .groupBy('AssetsAssociations.projectId')
      .executeTakeFirstOrThrow() as Promise<AssetCountRecordSchema> // TODO FIX
  }

  private async countFolderItems(
    folderIds: string[],
    ownerId: string,
  ): Promise<FolderCountRecordSchema[]> {
    return Promise.all(
      folderIds.map((folderId) =>
        this.editorDb
          .selectFrom('Assets')
          .leftJoin('AssetsAssociations', 'Assets.id', 'AssetsAssociations.assetId')
          .leftJoin('AssetFolders', 'Assets.folderId', 'AssetFolders.id')
          .select(['AssetFolders.isGlobal', 'AssetFolders.name', 'Assets.folderId as id'])
          .select((eb) =>
            AssetTypeSchema.anyOf.map((type) =>
              eb.fn
                .count<number>('Assets.id')
                .filterWhere('Assets.type', '=', type.const)
                .as(type.const),
            ),
          )
          .select((eb) => eb.fn.count<number>('Assets.id').distinct().as('total'))
          .where('Assets.userId', '=', ownerId)
          .where('Assets.folderId', 'in', folderId)
          .where('Assets.deletedAt', 'is', null)
          .groupBy(['AssetFolders.isGlobal', 'AssetFolders.name', 'Assets.folderId'])
          .executeTakeFirstOrThrow(),
      ),
    ) as Promise<FolderCountRecordSchema[]> // TODO FIX
  }

  async getAssetsNumbers(projectId: string, ownerId: string): Promise<GetAssetNumbers> {
    const folders = await this.editorDb
      .selectFrom('AssetFolders')
      .select('id')
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .execute()

    const [projectCount, folderCounts] = await Promise.all([
      this.countProjectItems(projectId, ownerId),
      this.countFolderItems(
        folders.map((f) => f.id),
        ownerId,
      ),
    ])

    return { project: projectCount, folders: folderCounts }
  }

  // =========================== FOLDERS =======================================

  /**
   * Garante que a Pasta Global exista e associa os assets órfãos a ela.
   *
   * Cria a pasta caso não exista e associa todos os assets do usuário
   * que ainda não têm pasta.
   *
   */
  private async createAndPopulateGlobalFolder(ownerId: string) {
    // Cria (ou ignora se já existe) a pasta global
    const globalFolder =
      (await this.editorDb
        .selectFrom('AssetFolders')
        .selectAll()
        .where('userId', '=', ownerId)
        .where('isGlobal', '=', true)
        .where('deletedAt', 'is', null)
        .executeTakeFirst()) ||
      (await this.editorDb
        .insertInto('AssetFolders')
        .values({
          userId: ownerId,
          name: 'Pasta Global',
          isGlobal: true,
        })
        .returningAll()
        .executeTakeFirstOrThrow())

    // Associa todos os assets órfãos à pasta global
    await this.editorDb
      .updateTable('Assets')
      .set({ folderId: globalFolder!.id })
      .where('userId', '=', ownerId)
      .where('folderId', 'is', null)
      .where('deletedAt', 'is', null)
      .execute()

    return globalFolder
  }

  async listFolders(dto: ListFoldersSchema, ownerId: string) {
    const globalFolder = await this.createAndPopulateGlobalFolder(ownerId)
    const { limit, offset } = paginateToLimitOffset(dto)

    const [count, folders] = await Promise.all([
      this.editorDb
        .selectFrom('AssetFolders')
        .select((eb) => [eb.fn.countAll<number>().as('count')])
        .where('userId', '=', ownerId)
        .where('deletedAt', 'is', null)
        .$if(!!dto.projectId, (eb) => eb.where('projectId', '=', dto.projectId!))
        .$if(!!dto.types?.length, (eb) =>
          eb.where('AssetFolders.id', 'in', (eb2) =>
            eb2
              .selectFrom('Assets')
              .select('folderId')
              .where('userId', '=', ownerId)
              .where('deletedAt', 'is', null)
              .$if(!!dto.types?.length, (eb3) => eb3.where('type', 'in', dto.types!)),
          ),
        )
        .executeTakeFirstOrThrow()
        .then((c) => Number(c.count)),

      this.editorDb
        .selectFrom('AssetFolders')
        .select(['id', 'userId', 'name', 'projectId', 'isGlobal'])
        .where('userId', '=', ownerId)
        .where('deletedAt', 'is', null)
        .$if(!!dto.projectId, (eb) => eb.where('projectId', '=', dto.projectId!))
        .$if(!!dto.types?.length, (eb) =>
          eb.where('AssetFolders.id', 'in', (eb2) =>
            eb2
              .selectFrom('Assets')
              .select('folderId')
              .where('userId', '=', ownerId)
              .where('deletedAt', 'is', null)
              .$if(!!dto.types?.length, (eb3) => eb3.where('type', 'in', dto.types!)),
          ),
        )
        .orderBy('isGlobal', 'desc')
        .limit(limit)
        .offset(offset)
        .execute(),
    ])

    return paginate(
      [
        // só inclui globalFolder quando nao tiver filtro de project
        ...(dto.projectId ? [] : [globalFolder]),
        ...folders,
      ].filter((item): item is NonNullable<typeof item> => item !== undefined),
      count,
      dto.perPage,
    )
  }

  async getFolderById(assetId: string, ownerId: string) {
    return await this.editorDb
      .selectFrom('AssetFolders')
      .selectAll()
      .where('id', '=', assetId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()
  }

  async createFolder(dto: CreateFolderSchema, ownerId: string) {
    await this.editorDb
      .insertInto('AssetFolders')
      .values({
        userId: ownerId,
        name: dto.name,
        projectId: dto.projectId,
        isGlobal: false,
      })
      .executeTakeFirstOrThrow()

    return true
  }

  async updateFolder(folderId: string, dto: UpdateFolderSchema, ownerId: string) {
    if (!Object.values(dto).filter(Boolean).length) {
      return false
    }

    await this.editorDb
      .updateTable('AssetFolders')
      .returningAll()
      .where('id', '=', folderId)
      .where('userId', '=', ownerId)
      .where('isGlobal', '=', false)
      .where('deletedAt', 'is', null)
      .set({
        name: dto.name,
        isGlobal: dto.isGlobal,
      })
      .executeTakeFirstOrThrow()

    return true
  }

  async deleteFolder(folderId: string, ownerId: string) {
    const folder = await this.editorDb
      .selectFrom('AssetFolders')
      .select('isGlobal')
      .where('id', '=', folderId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    if (folder.isGlobal) throw new Error('Cannot delete global folder')

    // deleta os assets e associados e a pasta
    const assetsDeleted = await this.editorDb
      .updateTable('Assets')
      .returning('id')
      .where('folderId', '=', folderId)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .set({ deletedAt: new Date() })
      .execute()

    await Promise.all([
      this.editorDb
        .updateTable('AssetsAssociations')
        .returning('id')
        .where(
          'assetId',
          'in',
          assetsDeleted.map((asset) => asset.id),
        )
        .where('userId', '=', ownerId)
        .where('deletedAt', 'is', null)
        .set({ deletedAt: new Date() })
        .execute(),

      this.editorDb
        .updateTable('AssetFolders')
        .returning('id')
        .where('id', '=', folderId)
        .where('userId', '=', ownerId)
        .where('deletedAt', 'is', null)
        .set({ deletedAt: new Date() })
        .execute(),
    ])
    return true
  }
}
