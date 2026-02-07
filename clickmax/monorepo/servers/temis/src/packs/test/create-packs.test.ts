import { randomBytes, randomUUID } from 'node:crypto'
import {
  CloakersSchema,
  DomainsSchema,
  FunnelsSchema,
  PagesSchema,
  ProjectsSchema,
  UsersSchema,
} from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Create packs', () => {
  it('ensure create pack', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const response = await services.packsService.createPack(owner.id, {
      name,
      funnelIds: [],
      pageIds: [],
      cloakerIds: [],
      assetIds: [],
      flowIds: [],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [],
      pages: [],
      cloakers: [],
      assets: [],
      flows: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack without params', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const response = await services.packsService.createPack(owner.id, {
      name,
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [],
      pages: [],
      cloakers: [],
      assets: [],
      flows: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack with funnelIds', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const project = await db
      .insertInto('api.Projects')
      .values(mockSchema(ProjectsSchema, { ownerId: owner.id, slug: `project-${randomUUID()}` }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const domain = await db
      .insertInto('api.Domains')
      .values(
        mockSchema(DomainsSchema, {
          ownerId: owner.id,
          projectId: project.id,
          postmarkDomainId: 123,
          pageId: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const funnel = await db
      .insertInto('api.Funnels')
      .values(
        mockSchema(FunnelsSchema, {
          domainId: domain.id,
          projectId: project.id,
          steps: 2,
          timesShared: 1,
          originalId: null,
          startNodeId: null,
          courseId: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.packsService.createPack(owner.id, {
      name,
      funnelIds: [funnel.id],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [funnel.id],
      pages: [],
      cloakers: [],
      assets: [],
      flows: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack with pageIds', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const project = await db
      .insertInto('api.Projects')
      .values(mockSchema(ProjectsSchema, { ownerId: owner.id, slug: `project-${randomUUID()}` }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const page = await db
      .insertInto('api.Pages')
      .values(
        mockSchema(PagesSchema, {
          hex: randomBytes(3).toString('hex'),
          projectId: project.id,
          originalId: null,
          domainId: null,
          funnelId: null,
          packId: null,
          deletedAt: new Date(),
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.packsService.createPack(owner.id, {
      name,
      pageIds: [page.id],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [],
      pages: [page.id],
      cloakers: [],
      assets: [],
      flows: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack with cloakerIds', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const project = await db
      .insertInto('api.Projects')
      .values(mockSchema(ProjectsSchema, { ownerId: owner.id, slug: `project-${randomUUID()}` }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const cloaker = await db
      .insertInto('api.Cloakers')
      .values(
        mockSchema(CloakersSchema, {
          projectId: project.id,
          adPageId: null,
          domainId: null,
          neutralPageId: null,
          deletedAt: new Date(),
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.packsService.createPack(owner.id, {
      name,
      cloakerIds: [cloaker.id],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [],
      pages: [],
      cloakers: [cloaker.id],
      assets: [],
      flows: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack with flowIds', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const flowId = randomUUID()

    const response = await services.packsService.createPack(owner.id, {
      name,
      flowIds: [flowId],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [],
      pages: [],
      cloakers: [],
      assets: [],
      flows: [flowId],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack with assetIds', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const assetIds = randomUUID()

    const response = await services.packsService.createPack(owner.id, {
      name,
      assetIds: [assetIds],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [],
      pages: [],
      cloakers: [],
      assets: [assetIds],
      flows: [],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })

  it('ensure create pack with all params', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const name = `pack-${randomUUID()}`

    const project = await db
      .insertInto('api.Projects')
      .values(mockSchema(ProjectsSchema, { ownerId: owner.id, slug: `project-${randomUUID()}` }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const domain = await db
      .insertInto('api.Domains')
      .values(
        mockSchema(DomainsSchema, {
          ownerId: owner.id,
          projectId: project.id,
          postmarkDomainId: 123,
          pageId: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const funnel = await db
      .insertInto('api.Funnels')
      .values(
        mockSchema(FunnelsSchema, {
          domainId: domain.id,
          projectId: project.id,
          steps: 2,
          timesShared: 1,
          originalId: null,
          startNodeId: null,
          courseId: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const cloaker = await db
      .insertInto('api.Cloakers')
      .values(
        mockSchema(CloakersSchema, {
          projectId: project.id,
          adPageId: null,
          domainId: null,
          neutralPageId: null,
          deletedAt: new Date(),
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const page = await db
      .insertInto('api.Pages')
      .values(
        mockSchema(PagesSchema, {
          hex: randomBytes(3).toString('hex'),
          projectId: project.id,
          originalId: null,
          domainId: null,
          funnelId: null,
          packId: null,
          deletedAt: new Date(),
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const assetIds = randomUUID()
    const flowIds = randomUUID()

    const response = await services.packsService.createPack(owner.id, {
      name,
      funnelIds: [funnel.id],
      pageIds: [page.id],
      cloakerIds: [cloaker.id],
      assetIds: [assetIds],
      flowIds: [flowIds],
    })

    expect(response).toEqual({
      id: expect.any(String),
      ownerId: owner.id,
      name,
      funnels: [funnel.id],
      pages: [page.id],
      cloakers: [cloaker.id],
      assets: [assetIds],
      flows: [flowIds],
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })
  })
})
