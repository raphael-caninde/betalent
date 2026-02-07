import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Projects Service - filterProjects', () => {
  it('filters and orders projects correctly', async () => {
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

    const projectId1 = randomUUID()
    const projectId2 = randomUUID()
    const projectId3 = randomUUID()
    const slug1 = `zebra-project-${randomUUID()}`
    const slug2 = `alpha-project-${randomUUID()}`
    const slug3 = `beta-project-${randomUUID()}`

    await db
      .insertInto('api.Projects')
      .values([
        {
          id: projectId1,
          name: 'Zebra Project',
          slug: slug1,
          ownerId: owner.id,
          active: true,
          imageIconUrl: 'https://example.com/icon.png',
        },
        {
          id: projectId2,
          name: 'Alpha Project',
          slug: slug2,
          ownerId: owner.id,
          active: false,
        },
        {
          id: projectId3,
          name: 'Beta Project',
          slug: slug3,
          ownerId: owner2.id, // projeto de outro usuário
        },
      ])
      .execute()

    const projects = await services.projectsService.filterProjects(owner.id)

    // Verifica filtro por owner
    expect(projects).toHaveLength(2)
    expect(projects.map((p) => p.id)).not.toContain(projectId3)

    // Verifica ordenação alfabética
    expect(projects[0]?.name).toBe('Alpha Project')
    expect(projects[1]?.name).toBe('Zebra Project')

    // Verifica campos obrigatórios
    expect(projects[0]).toMatchObject({
      id: projectId2,
      name: 'Alpha Project',
      slug: slug2,
      active: false,
    })

    expect(projects[1]).toMatchObject({
      id: projectId1,
      name: 'Zebra Project',
      slug: slug1,
      active: true,
      imageIconUrl: 'https://example.com/icon.png',
    })
  })

  it('returns empty array when owner has no projects', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const projects = await services.projectsService.filterProjects(owner.id)

    expect(projects).toEqual([])
  })
})
