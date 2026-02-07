import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('List packs', () => {
  it('should return empty list when user has no packs', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.packsService.listPacks(owner.id, { page: 1, perPage: 10 })

    expect(response.data).toEqual([])
    expect(response.meta.countItens).toBe(0)
  })

  it('should list all packs for a user with correct data', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const packNames = [`pack-1-${randomUUID()}`, `pack-2-${randomUUID()}`]

    const createdPacks = await Promise.all(
      packNames.map((name) =>
        services.packsService.createPack(owner.id, {
          name,
          funnelIds: [randomUUID(), randomUUID()],
          pageIds: [randomUUID()],
          cloakerIds: [randomUUID()],
          assetIds: [randomUUID(), randomUUID()],
          flowIds: [randomUUID()],
        }),
      ),
    )

    const response = await services.packsService.listPacks(owner.id, { page: 1, perPage: 10 })

    expect(response.data).toHaveLength(2)
    expect(response.meta.countItens).toBe(2)

    createdPacks.forEach((createdPack) => {
      const listedPack = response.data.find((p) => p.id === createdPack.id)
      expect(listedPack).toBeDefined()
      expect(listedPack).toEqual({
        id: createdPack.id,
        ownerId: owner.id,
        name: createdPack.name,
        funnels: expect.arrayContaining(createdPack.funnels),
        pages: expect.arrayContaining(createdPack.pages),
        cloakers: expect.arrayContaining(createdPack.cloakers),
        assets: expect.arrayContaining(createdPack.assets),
        flows: expect.arrayContaining(createdPack.flows),
        createdAt: createdPack.createdAt,
        updatedAt: createdPack.updatedAt,
        deletedAt: null,
        total: '2',
      })
    })
  })

  it('should paginate results correctly', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar 5 pacotes
    for (let i = 1; i <= 5; i++) {
      await services.packsService.createPack(owner.id, {
        name: `pack-${i}-${randomUUID()}`,
        funnelIds: [randomUUID()],
      })
    }

    // Primeira página: 2 itens
    const page1 = await services.packsService.listPacks(owner.id, { page: 1, perPage: 2 })
    expect(page1.data).toHaveLength(2)
    expect(page1.meta.countItens).toBe(5)

    // Segunda página: 2 itens
    const page2 = await services.packsService.listPacks(owner.id, { page: 2, perPage: 2 })
    expect(page2.data).toHaveLength(2)
    expect(page2.meta.countItens).toBe(5)

    // Terceira página: 1 item
    const page3 = await services.packsService.listPacks(owner.id, { page: 3, perPage: 2 })
    expect(page3.data).toHaveLength(1)
    expect(page3.meta.countItens).toBe(5)
  })

  it('should not list packs from other users', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner1 = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()
    const owner2 = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pacotes para ambos os usuários
    await services.packsService.createPack(owner1.id, {
      name: `owner1-pack-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    await Promise.all([
      services.packsService.createPack(owner2.id, {
        name: `owner2-pack1-${randomUUID()}`,
        funnelIds: [randomUUID()],
      }),
      services.packsService.createPack(owner2.id, {
        name: `owner2-pack2-${randomUUID()}`,
        funnelIds: [randomUUID()],
      }),
    ])

    // Listar pacotes do owner1
    const responseOwner1 = await services.packsService.listPacks(owner1.id, {
      page: 1,
      perPage: 10,
    })
    expect(responseOwner1.data).toHaveLength(1)
    expect(responseOwner1.meta.countItens).toBe(1)

    // Listar pacotes do owner2
    const responseOwner2 = await services.packsService.listPacks(owner2.id, {
      page: 1,
      perPage: 10,
    })
    expect(responseOwner2.data).toHaveLength(2)
    expect(responseOwner2.meta.countItens).toBe(2)
  })

  it('should return packs in descending creation order', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack1 = await services.packsService.createPack(owner.id, {
      name: `pack-1-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    // Garantir diferença de tempo entre criações
    await new Promise((resolve) => setTimeout(resolve, 10))

    const pack2 = await services.packsService.createPack(owner.id, {
      name: `pack-2-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    const response = await services.packsService.listPacks(owner.id, {
      page: 1,
      perPage: 10,
      order: 'desc',
      column: 'createdAt',
    })

    expect(response.data[0]!.id).toBe(pack2.id)
    expect(response.data[1]!.id).toBe(pack1.id)
    expect(response.data[0]!.createdAt.getTime()).toBeGreaterThan(
      response.data[1]!.createdAt.getTime(),
    )
  })

  it('should return packs in ascending creation order', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack1 = await services.packsService.createPack(owner.id, {
      name: `pack-1-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    // Garantir diferença de tempo entre criações
    await new Promise((resolve) => setTimeout(resolve, 10))

    const pack2 = await services.packsService.createPack(owner.id, {
      name: `pack-2-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    const response = await services.packsService.listPacks(owner.id, {
      page: 1,
      perPage: 10,
      order: 'asc',
      column: 'createdAt',
    })

    expect(response.data[0]!.id).toBe(pack1.id)
    expect(response.data[1]!.id).toBe(pack2.id)
    expect(response.data[1]!.createdAt.getTime()).toBeGreaterThan(
      response.data[0]!.createdAt.getTime(),
    )
  })

  it('should not include deleted packs in the list', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const activePack = await services.packsService.createPack(owner.id, {
      name: `active-pack-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    const deletedPack = await services.packsService.createPack(owner.id, {
      name: `deleted-pack-${randomUUID()}`,
      funnelIds: [randomUUID()],
    })

    // Deletar um pack
    await services.packsService.deletePack(owner.id, deletedPack.id)

    const response = await services.packsService.listPacks(owner.id, { page: 1, perPage: 10 })

    expect(response.data).toHaveLength(1)
    expect(response.data[0]!.id).toBe(activePack.id)
    expect(response.meta.countItens).toBe(1)
  })

  it('should return correct total count regardless of pagination', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar 15 pacotes
    for (let i = 1; i <= 15; i++) {
      await services.packsService.createPack(owner.id, {
        name: `pack-${i}-${randomUUID()}`,
        funnelIds: [randomUUID()],
      })
    }

    const page1 = await services.packsService.listPacks(owner.id, { page: 1, perPage: 5 })
    expect(page1.data).toHaveLength(5)
    expect(page1.meta.countItens).toBe(15)

    const page2 = await services.packsService.listPacks(owner.id, { page: 2, perPage: 5 })
    expect(page2.data).toHaveLength(5)
    expect(page2.meta.countItens).toBe(15)
  })
})
