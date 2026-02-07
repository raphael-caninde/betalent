import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Projects Service - listProjects', () => {
  it('lists projects with pagination and metrics', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const projectId1 = randomUUID()
    const projectId2 = randomUUID()
    const projectId3 = randomUUID()
    const funnelId = randomUUID()
    const pageId = randomUUID()
    const cloakerId = randomUUID()

    // Cria projetos
    await db
      .insertInto('api.Projects')
      .values([
        {
          id: projectId1,
          name: 'Project Alpha',
          slug: `project-alpha-${randomUUID()}`,
          ownerId: owner.id,
          active: true,
          isDefault: true,
          isImported: false,
        },
        {
          id: projectId2,
          name: 'Project Beta',
          slug: `project-beta-${randomUUID()}`,
          ownerId: owner.id,
          active: false,
          isDefault: false,
          isImported: true,
        },
        {
          id: projectId3,
          name: 'Project Gamma',
          slug: `project-gamma-${randomUUID()}`,
          ownerId: owner.id,
          active: true,
          isDefault: false,
          isImported: false,
        },
      ])
      .execute()

    // Cria dependências para o primeiro projeto
    await Promise.all([
      db
        .insertInto('api.Funnels')
        .values({
          id: funnelId,
          projectId: projectId1,
          name: 'Test Funnel',
          path: '/test',
          videos: [],
        })
        .execute(),
      db
        .insertInto('api.Pages')
        .values({
          id: pageId,
          projectId: projectId1,
          name: 'Test Page',
          slug: `test-page-${randomUUID()}`,
          type: 'landing',
        })
        .execute(),
      db
        .insertInto('api.Cloakers')
        .values({
          id: cloakerId,
          projectId: projectId1,
          name: 'Test Cloaker',
        })
        .execute(),
    ])

    const result = await services.projectsService.listProjects(
      {
        page: 1,
        perPage: 10,
        isActive: true,
        orderBy: 'name',
        orderByMode: 'asc',
      },
      owner.id,
    )

    // Verifica ordenação alfabética
    expect(result.data).toHaveLength(2)
    expect(result.data[0]?.name).toBe('Project Alpha')
    expect(result.data[1]?.name).toBe('Project Gamma')

    // Verifica métricas do primeiro projeto
    const projectAlpha = result.data.find((p) => p.name === 'Project Alpha')
    expect(projectAlpha?.metrics).toEqual({
      funnelCount: 1,
      pageCount: 1,
      cloakerCount: 1,
    })

    // Verifica métricas dos outros projetos (sem dependências)
    const projectGamma = result.data.find((p) => p.name === 'Project Gamma')
    expect(projectGamma?.metrics).toEqual({
      funnelCount: 0,
      pageCount: 0,
      cloakerCount: 0,
    })
  })

  it('filters projects by search term', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    await db
      .insertInto('api.Projects')
      .values([
        {
          id: randomUUID(),
          name: 'Alpha Project',
          slug: `alpha-project-${randomUUID()}`,
          ownerId: owner.id,
        },
        {
          id: randomUUID(),
          name: 'Beta Project',
          slug: `beta-project-${randomUUID()}`,
          ownerId: owner.id,
        },
        {
          id: randomUUID(),
          name: 'Gamma Project',
          slug: `gamma-project-${randomUUID()}`,
          ownerId: owner.id,
        },
      ])
      .execute()

    // Testa busca por nome
    const resultByName = await services.projectsService.listProjects(
      {
        page: 1,
        perPage: 10,
        isActive: true,
        search: 'Alpha',
        orderBy: 'name',
        orderByMode: 'asc',
      },
      owner.id,
    )

    expect(resultByName.data).toHaveLength(1)
    expect(resultByName.data[0]?.name).toBe('Alpha Project')

    // Testa busca por slug
    const resultBySlug = await services.projectsService.listProjects(
      {
        page: 1,
        perPage: 10,
        isActive: true,
        search: 'beta',
        orderBy: 'name',
        orderByMode: 'asc',
      },
      owner.id,
    )

    expect(resultBySlug.data).toHaveLength(1)
    expect(resultBySlug.data[0]?.name).toBe('Beta Project')
  })
})
