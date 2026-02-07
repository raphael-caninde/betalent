import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Append to pack by id', () => {
  it('ensure append pack by id with name and pageIds', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID(), randomUUID()],
      cloakerIds: [randomUUID(), randomUUID()],
      assetIds: [randomUUID(), randomUUID()],
      flowIds: [randomUUID(), randomUUID()],
    })

    const newPackName = `pack-2-${randomUUID()}`
    const newPageIds = [randomUUID(), randomUUID()]

    const response = await services.packsService.appendToPack(owner.id, pack.id, {
      name: newPackName,
      pageIds: newPageIds,
    })

    expect(response.name).toEqual(newPackName)
    // Faz a concatenação dos arrays de ids
    expect(response.pages).toEqual([...pack.pages, ...newPageIds])
  })

  it('should append multiple types of items to pack', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack inicial com alguns items
    const pack = await services.packsService.createPack(owner.id, {
      name: 'Initial Pack',
      funnelIds: [randomUUID()],
      pageIds: [randomUUID()],
      assetIds: [randomUUID()],
    })

    // Preparar novos items para adicionar
    const newItems = {
      name: 'Updated Pack Name',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      cloakerIds: [randomUUID(), randomUUID(), randomUUID()],
      assetIds: [randomUUID()],
      flowIds: [randomUUID(), randomUUID()],
    }

    const response = await services.packsService.appendToPack(owner.id, pack.id, newItems)

    expect(response.name).toEqual(newItems.name)
    expect(response.funnels).toEqual([...pack.funnels, ...newItems.funnelIds])
    expect(response.pages).toEqual([...pack.pages, ...newItems.pageIds])
    expect(response.cloakers).toEqual([...pack.cloakers, ...newItems.cloakerIds])
    expect(response.assets).toEqual([...pack.assets, ...newItems.assetIds])
    expect(response.flows).toEqual([...pack.flows, ...newItems.flowIds])
  })

  it('should append to empty pack arrays', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Criar pack vazio
    const pack = await services.packsService.createPack(owner.id, {
      name: 'Empty Pack',
    })

    const newItems = {
      name: 'Now Filled Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      cloakerIds: [randomUUID()],
      assetIds: [randomUUID(), randomUUID(), randomUUID()],
      flowIds: [randomUUID()],
    }

    const response = await services.packsService.appendToPack(owner.id, pack.id, newItems)

    expect(response.name).toEqual(newItems.name)
    expect(response.funnels).toEqual(newItems.funnelIds)
    expect(response.pages).toEqual(newItems.pageIds)
    expect(response.cloakers).toEqual(newItems.cloakerIds)
    expect(response.assets).toEqual(newItems.assetIds)
    expect(response.flows).toEqual(newItems.flowIds)
  })

  it('should handle append with only name update', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const originalItems = {
      name: 'Original Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      assetIds: [randomUUID()],
    }

    const pack = await services.packsService.createPack(owner.id, originalItems)

    const response = await services.packsService.appendToPack(owner.id, pack.id, {
      name: 'New Name Only',
    })

    expect(response.name).toEqual('New Name Only')
    // Arrays devem permanecer inalterados
    expect(response.funnels).toEqual(originalItems.funnelIds)
    expect(response.pages).toEqual(originalItems.pageIds)
    expect(response.assets).toEqual(originalItems.assetIds)
    expect(response.cloakers).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should handle append with empty arrays in request', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Test Pack',
      funnelIds: [randomUUID()],
      pageIds: [randomUUID(), randomUUID()],
    })

    const response = await services.packsService.appendToPack(owner.id, pack.id, {
      name: 'Same Items Pack',
      funnelIds: [], // Array vazio
      pageIds: [], // Array vazio
      cloakerIds: [], // Array vazio
    })

    expect(response.name).toEqual('Same Items Pack')
    // Items originais devem ser mantidos
    expect(response.funnels).toEqual(pack.funnels)
    expect(response.pages).toEqual(pack.pages)
    expect(response.cloakers).toEqual([])
  })

  it('should handle append with partial items', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'Partial Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      cloakerIds: [randomUUID()],
    })

    // Adicionar apenas alguns tipos de items
    const response = await services.packsService.appendToPack(owner.id, pack.id, {
      name: 'Updated Partial Pack',
      assetIds: [randomUUID(), randomUUID()], // Só adicionar assets
      flowIds: [randomUUID()], // Só adicionar flows
    })

    expect(response.name).toEqual('Updated Partial Pack')
    expect(response.funnels).toEqual(pack.funnels) // Inalterado
    expect(response.pages).toEqual(pack.pages) // Inalterado
    expect(response.cloakers).toEqual(pack.cloakers) // Inalterado
    expect(response.assets).toHaveLength(2) // Novos assets adicionados
    expect(response.flows).toHaveLength(1) // Novo flow adicionado
  })

  it('should keep the original information without updating anything', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: 'No Updates Pack',
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID()],
      cloakerIds: [randomUUID()],
    })

    const response = await services.packsService.appendToPack(owner.id, pack.id, {})

    expect(response.name).toEqual('No Updates Pack')
    expect(response.funnels).toEqual(pack.funnels) // Inalterado
    expect(response.pages).toEqual(pack.pages) // Inalterado
    expect(response.cloakers).toEqual(pack.cloakers) // Inalterado
    expect(response.assets).toEqual(pack.assets) // Inalterado
    expect(response.flows).toEqual(pack.flows) // Inalterado
  })
})
