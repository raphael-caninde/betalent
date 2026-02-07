import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Projects Service - setDefaultProject', () => {
  it('sets default project correctly using CASE query', async () => {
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
    const projectId4 = randomUUID()

    const slug1 = `project-1-${randomUUID()}`
    const slug2 = `project-2-${randomUUID()}`
    const slug3 = `project-3-${randomUUID()}`
    const slug4 = `owner-2-project-${randomUUID()}`

    await db
      .insertInto('api.Projects')
      .values([
        {
          id: projectId1,
          name: 'Project 1',
          slug: slug1,
          ownerId: owner.id,
          isDefault: false,
        },
        {
          id: projectId2,
          name: 'Project 2',
          slug: slug2,
          ownerId: owner.id,
          isDefault: true,
        },
        {
          id: projectId3,
          name: 'Project 3',
          slug: slug3,
          ownerId: owner.id,
          isDefault: false,
        },
        {
          id: projectId4,
          name: 'Owner 2 Project',
          slug: slug4,
          ownerId: owner2.id,
          isDefault: false,
        },
      ])
      .execute()

    // Testa mudança de projeto padrão para slug1
    const result1 = await services.projectsService.setDefaultProject(slug1, owner.id)
    expect(result1).toBe(true)

    // Verifica que apenas o projeto com slug1 ficou como default
    const updatedProject1 = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId1)
      .selectAll()
      .executeTakeFirstOrThrow()

    const updatedProject2 = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId2)
      .selectAll()
      .executeTakeFirstOrThrow()

    const updatedProject3 = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId3)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(updatedProject1.isDefault).toBe(true)
    expect(updatedProject2.isDefault).toBe(false)
    expect(updatedProject3.isDefault).toBe(false)

    // Verifica isolamento entre usuários - projeto do owner2 não deve ser afetado
    const owner2Project = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId4)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(owner2Project.isDefault).toBe(false)

    // Testa mudança para slug3
    const result2 = await services.projectsService.setDefaultProject(slug3, owner.id)
    expect(result2).toBe(true)

    // Verifica que agora apenas o projeto com slug3 é default
    const finalProject1 = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId1)
      .selectAll()
      .executeTakeFirstOrThrow()

    const finalProject2 = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId2)
      .selectAll()
      .executeTakeFirstOrThrow()

    const finalProject3 = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId3)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(finalProject1.isDefault).toBe(false)
    expect(finalProject2.isDefault).toBe(false)
    expect(finalProject3.isDefault).toBe(true)

    // Testa projeto inexistente - deve retornar false e não alterar nenhum projeto
    const result3 = await services.projectsService.setDefaultProject(
      'non-existent-project',
      owner.id,
    )

    expect(result3).toBe(false)

    // Verifica que nenhum projeto foi alterado quando o projeto não existe
    const finalProject1AfterNonExistent = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId1)
      .selectAll()
      .executeTakeFirstOrThrow()

    const finalProject2AfterNonExistent = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId2)
      .selectAll()
      .executeTakeFirstOrThrow()

    const finalProject3AfterNonExistent = await db
      .selectFrom('api.Projects')
      .where('id', '=', projectId3)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(finalProject1AfterNonExistent.isDefault).toBe(false)
    expect(finalProject2AfterNonExistent.isDefault).toBe(false)
    expect(finalProject3AfterNonExistent.isDefault).toBe(true) // Deve permanecer como estava antes
  })

  it('handles empty project list for owner', async () => {
    const services = createServices(db, redisDb, clickhouse)
    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    // Testa com owner que não tem projetos
    const result = await services.projectsService.setDefaultProject('any-slug', owner.id)
    expect(result).toBe(false)
  })
})
