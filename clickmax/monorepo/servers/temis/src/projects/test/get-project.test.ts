import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

// mock the affiliates api
vi.mock('@clickmax/affiliates-sdk', () => ({
  createAffiliatesApi: vi.fn(() => ({
    getConfig: vi.fn().mockResolvedValue({
      isActive: true,
    }),
  })),
}))

describe('Projects Service - getProject', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns project with correct data and counts', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const projectId = randomUUID()
    const funnelId = randomUUID()
    const pageId = randomUUID()
    const cloakerId = randomUUID()

    const slug = `test-project-${randomUUID()}`

    await db
      .insertInto('api.Projects')
      .values({
        id: projectId,
        name: 'Test Project',
        slug,
        ownerId: owner.id,
      })
      .execute()

    // Cria dependências para testar contagem
    await Promise.all([
      db
        .insertInto('api.Funnels')
        .values({
          id: funnelId,
          projectId,
          name: 'Test Funnel',
          path: '/test',
          videos: [],
        })
        .execute(),
      db
        .insertInto('api.Pages')
        .values({
          id: pageId,
          projectId,
          name: 'Test Page',
          slug: `test-page-${randomUUID()}`,
          type: 'landing',
        })
        .execute(),
      db
        .insertInto('api.Cloakers')
        .values({
          id: cloakerId,
          projectId,
          name: 'Test Cloaker',
        })
        .execute(),
    ])

    const project = await services.projectsService.getProject(slug, owner.id)

    expect(project).toMatchObject({
      id: projectId,
      name: 'Test Project',
      slug,
      ownerId: owner.id,
      metrics: {
        funnelCount: 1,
        pageCount: 1,
        cloakerCount: 1,
      },
    })
  })

  it('handles project without dependencies and errors', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const owner2 = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const projectId = randomUUID()
    const slug = `test-project-${randomUUID()}`

    await db
      .insertInto('api.Projects')
      .values({
        id: projectId,
        name: 'Test Project',
        slug,
        ownerId: owner.id,
      })
      .execute()

    // Testa projeto sem dependências
    const project = await services.projectsService.getProject(slug, owner.id)

    expect(project).toMatchObject({
      id: projectId,
      name: 'Test Project',
      slug,
      ownerId: owner.id,
      metrics: {
        funnelCount: 0,
        pageCount: 0,
        cloakerCount: 0,
      },
    })

    // Testa erros
    await expect(
      services.projectsService.getProject('non-existent-project', owner.id),
    ).rejects.toThrow()

    await expect(services.projectsService.getProject(slug, owner2.id)).rejects.toThrow()
  })
})
