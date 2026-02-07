import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Update pack by id', () => {
  it('should completely replace pack items with new ones', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack com items iniciais
    const originalItems = {
      name: 'Original Pack',
      funnelIds: [randomUUID(), randomUUID(), randomUUID()],
      pageIds: [randomUUID(), randomUUID()],
      cloakerIds: [randomUUID()],
      assetIds: [randomUUID(), randomUUID()],
      flowIds: [randomUUID()],
    }

    const pack = await services.packsService.createPack(owner.id, originalItems)

    // Novos items que vão substituir os originais
    const newItems = {
      name: 'Completely New Pack',
      funnelIds: [randomUUID()], // Apenas 1 em vez de 3
      pageIds: [randomUUID(), randomUUID(), randomUUID()], // 3 em vez de 2
      cloakerIds: [], // Vazio em vez de 1
      assetIds: [randomUUID()], // 1 em vez de 2
      flowIds: [randomUUID(), randomUUID()], // 2 em vez de 1
    }

    const response = await services.packsService.updatePack(owner.id, pack.id, newItems)

    expect(response.name).toEqual(newItems.name)
    expect(response.funnels).toEqual(newItems.funnelIds)
    expect(response.pages).toEqual(newItems.pageIds)
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual(newItems.assetIds)
    expect(response.flows).toEqual(newItems.flowIds)

    // Garantir que os arrays originais não existem mais
    expect(response.funnels).not.toEqual(originalItems.funnelIds)
    expect(response.pages).not.toEqual(originalItems.pageIds)
  })

  it('should replace all arrays with empty arrays when not provided', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack com vários items
    const pack = await services.packsService.createPack(owner.id, {
      name: 'Full Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID(), randomUUID(), randomUUID()],
      cloakerIds: [randomUUID()],
      assetIds: [randomUUID(), randomUUID()],
      flowIds: [randomUUID()],
    })

    // Update apenas com nome (sem especificar arrays)
    const response = await services.packsService.updatePack(owner.id, pack.id, {
      name: 'Empty Pack Now',
    })

    expect(response.name).toEqual('Empty Pack Now')
    expect(response.funnels).toEqual([])
    expect(response.pages).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should update pack with only specific item types', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Mixed Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      assetIds: [randomUUID()],
    })

    // Update apenas com pages e assets
    const newPageIds = [randomUUID(), randomUUID(), randomUUID()]
    const newAssetIds = [randomUUID()]

    const response = await services.packsService.updatePack(owner.id, pack.id, {
      name: 'Pages and Assets Only',
      pageIds: newPageIds,
      assetIds: newAssetIds,
    })

    expect(response.name).toEqual('Pages and Assets Only')
    expect(response.pages).toEqual(newPageIds)
    expect(response.assets).toEqual(newAssetIds)
    // Items não especificados devem ser arrays vazios
    expect(response.funnels).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should handle update with empty arrays explicitly', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Pack With Items',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      cloakerIds: [randomUUID()],
      assetIds: [randomUUID()],
      flowIds: [randomUUID()],
    })

    // Explicitamente definir arrays como vazios
    const response = await services.packsService.updatePack(owner.id, pack.id, {
      name: 'Explicitly Empty Pack',
      funnelIds: [],
      pageIds: [],
      cloakerIds: [],
      assetIds: [],
      flowIds: [],
    })

    expect(response.name).toEqual('Explicitly Empty Pack')
    expect(response.funnels).toEqual([])
    expect(response.pages).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should update from empty pack to filled pack', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack vazio
    const emptyPack = await services.packsService.createPack(owner.id, {
      name: 'Empty Pack',
    })

    expect(emptyPack.funnels).toEqual([])
    expect(emptyPack.pages).toEqual([])

    // Preencher com items
    const newItems = {
      name: 'Now Full Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID(), randomUUID(), randomUUID()],
      cloakerIds: [randomUUID()],
      assetIds: [randomUUID(), randomUUID(), randomUUID()],
      flowIds: [randomUUID()],
    }

    const response = await services.packsService.updatePack(owner.id, emptyPack.id, newItems)

    expect(response.name).toEqual(newItems.name)
    expect(response.funnels).toEqual(newItems.funnelIds)
    expect(response.pages).toEqual(newItems.pageIds)
    expect(response.cloakers).toEqual(newItems.cloakerIds)
    expect(response.assets).toEqual(newItems.assetIds)
    expect(response.flows).toEqual(newItems.flowIds)
  })

  it('should handle massive array replacement', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack com muitos items
    const largePack = await services.packsService.createPack(owner.id, {
      name: 'Large Pack',
      funnelIds: Array.from({ length: 100 }, () => randomUUID()),
      pageIds: Array.from({ length: 50 }, () => randomUUID()),
    })

    // Substituir por arrays menores
    const smallerArrays = {
      name: 'Smaller Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      assetIds: Array.from({ length: 200 }, () => randomUUID()), // Mas assets maior
    }

    const response = await services.packsService.updatePack(owner.id, largePack.id, smallerArrays)

    expect(response.name).toEqual(smallerArrays.name)
    expect(response.funnels).toHaveLength(2)
    expect(response.pages).toHaveLength(1)
    expect(response.assets).toHaveLength(200)
    expect(response.cloakers).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should preserve other pack properties during update', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Original Pack',
      funnelIds: [randomUUID()],
    })

    const originalCreatedAt = pack.createdAt
    const originalId = pack.id
    const originalOwnerId = pack.ownerId

    const response = await services.packsService.updatePack(owner.id, pack.id, {
      name: 'Updated Pack',
      pageIds: [randomUUID()],
    })

    // Propriedades imutáveis devem ser preservadas
    expect(response.id).toEqual(originalId)
    expect(response.ownerId).toEqual(originalOwnerId)
    expect(response.createdAt).toEqual(originalCreatedAt)
    expect(response.deletedAt).toBeNull()
  })

  it('should throw error when pack does not exist', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const nonExistentPackId = randomUUID()

    await expect(
      services.packsService.updatePack(owner.id, nonExistentPackId, {
        name: 'Non-existent Pack Update',
        pageIds: [randomUUID()],
      }),
    ).rejects.toThrow()
  })

  it('should throw error when user is not the owner', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const otherUser = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Owner Pack',
      pageIds: [randomUUID()],
    })

    await expect(
      services.packsService.updatePack(otherUser.id, pack.id, {
        name: 'Unauthorized Update',
        pageIds: [randomUUID()],
      }),
    ).rejects.toThrow()
  })

  it('should handle update with same data (idempotent)', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const originalData = {
      name: 'Idempotent Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      assetIds: [randomUUID()],
    }

    const pack = await services.packsService.createPack(owner.id, originalData)

    // Update com os mesmos dados
    const response = await services.packsService.updatePack(owner.id, pack.id, originalData)

    expect(response.name).toEqual(originalData.name)
    expect(response.funnels).toEqual(originalData.funnelIds)
    expect(response.pages).toEqual(originalData.pageIds)
    expect(response.assets).toEqual(originalData.assetIds)
    expect(response.cloakers).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should handle pack with deleted items during update', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Pack to Clear',
      funnelIds: [randomUUID(), randomUUID(), randomUUID()],
      pageIds: [randomUUID(), randomUUID()],
      cloakerIds: [randomUUID()],
    })

    // Limpar todos os arrays mantendo apenas o nome
    const response = await services.packsService.updatePack(owner.id, pack.id, {
      name: 'Cleared Pack',
    })

    expect(response.name).toEqual('Cleared Pack')
    expect(response.funnels).toEqual([])
    expect(response.pages).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should keep the original information without updating anything', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack com vários items
    const pack = await services.packsService.createPack(owner.id, {
      name: 'Full Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID(), randomUUID(), randomUUID()],
      cloakerIds: [randomUUID()],
      assetIds: [randomUUID(), randomUUID()],
      flowIds: [randomUUID()],
    })

    // Update vazio
    const response = await services.packsService.updatePack(owner.id, pack.id, {})

    expect(response.name).toEqual('Full Pack')
    expect(response.funnels).toEqual([])
    expect(response.pages).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual([])
    expect(response.flows).toEqual([])
  })
})
