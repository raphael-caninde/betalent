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

describe('Get pack by id', () => {
  it('should retrieve a pack with pages', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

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
          deletedAt: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID(), page.id],
    })

    const response = await services.packsService.getPackById(owner.id, pack.id)

    expect(response).toBeDefined()
    expect(response.id).toEqual(pack.id)
    expect(response.name).toEqual(pack.name)
    expect(response.pages).toEqual([
      {
        id: page.id,
        name: page.name,
      },
    ])
    expect(response.funnels).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should retrieve a pack with funnels', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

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
          deletedAt: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
      funnelIds: [funnel.id],
    })

    const response = await services.packsService.getPackById(owner.id, pack.id)

    expect(response.name).toBeDefined()
    expect(response.createdAt).toBeDefined()
    expect(response.updatedAt).toBeDefined()
    expect(response.funnels).toEqual([
      {
        id: funnel.id,
        name: funnel.name,
      },
    ])
    expect(response.assets).toEqual([])
    expect(response.pages).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should retrieve an empty pack correctly', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
    })

    const response = await services.packsService.getPackById(owner.id, pack.id)

    expect(response.funnels).toEqual([])
    expect(response.pages).toEqual([])
    expect(response.cloakers).toEqual([])
    expect(response.assets).toEqual([])
    expect(response.flows).toEqual([])
  })

  it('should retrieve a pack with cloakers', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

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
          deletedAt: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
      cloakerIds: [cloaker.id],
    })

    const response = await services.packsService.getPackById(owner.id, pack.id)

    expect(response.cloakers).toEqual([
      {
        id: cloaker.id,
        name: cloaker.name,
      },
    ])
  })

  it('should retrieve a pack with all items', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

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
          deletedAt: null,
        }),
      )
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
          deletedAt: null,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const [page, page2] = await Promise.all([
      db
        .insertInto('api.Pages')
        .values(
          mockSchema(PagesSchema, {
            hex: randomBytes(3).toString('hex'),
            projectId: project.id,
            originalId: null,
            domainId: null,
            funnelId: null,
            packId: null,
            deletedAt: null,
          }),
        )
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('api.Pages')
        .values(
          mockSchema(PagesSchema, {
            hex: randomBytes(3).toString('hex'),
            projectId: project.id,
            originalId: null,
            domainId: null,
            funnelId: null,
            packId: null,
            deletedAt: null,
          }),
        )
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
      cloakerIds: [cloaker.id],
      funnelIds: [funnel.id],
      pageIds: [page.id, page2.id],
    })

    const response = await services.packsService.getPackById(owner.id, pack.id)

    expect(response.cloakers).toEqual([
      {
        id: cloaker.id,
        name: cloaker.name,
      },
    ])
    expect(response.funnels).toEqual([
      {
        id: funnel.id,
        name: funnel.name,
      },
    ])
    expect(response.pages).toEqual([
      {
        id: page.id,
        name: page.name,
      },
      {
        id: page2.id,
        name: page2.name,
      },
    ])
    expect(response.assets).toEqual([])
  })

  it('should not recover a package with deleted pages', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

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

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
      funnelIds: [randomUUID(), randomUUID()],
      pageIds: [randomUUID(), page.id],
    })

    const response = await services.packsService.getPackById(owner.id, pack.id)

    expect(response).toBeDefined()
    expect(response.pages).toEqual([]) // pages are deleted
  })

  it('should throw error when pack does not exist', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()
    const nonExistentPackId = randomUUID()

    await expect(services.packsService.getPackById(owner.id, nonExistentPackId)).rejects.toThrow()
  })

  it('should throw error when user is not the owner', async () => {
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

    const pack = await services.packsService.createPack(owner1.id, {
      name: `pack-${randomUUID()}`,
    })

    await expect(services.packsService.getPackById(owner2.id, pack.id)).rejects.toThrow()
  })

  it('should not retrieve a deleted pack', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const pack = await services.packsService.createPack(owner.id, {
      name: `pack-${randomUUID()}`,
    })

    await services.packsService.deletePack(owner.id, pack.id)

    await expect(services.packsService.getPackById(owner.id, pack.id)).rejects.toThrow()
  })
})
