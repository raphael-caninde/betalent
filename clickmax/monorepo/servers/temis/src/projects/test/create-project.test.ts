import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Projects Service - createProject', () => {
  it('tests createSlug method with various inputs', async () => {
    const services = createServices(db, redisDb, clickhouse)

    // Testa diferentes cenários de entrada
    const testCases = [
      { input: 'My Awesome Project! @#$%', expected: 'my-awesome-project' },
      { input: 'Project 123 !@#$%^&*()', expected: 'project-123' },
      { input: 'Project---Name', expected: 'project-name' },
      { input: '-Project-', expected: 'project' },
      { input: 'Project with --- multiple --- dashes', expected: 'project-with-multiple-dashes' },
      {
        input: '---Project with leading/trailing dashes---',
        expected: 'project-with-leading-trailing-dashes',
      },
      { input: '', expected: '' },
    ]

    for (const testCase of testCases) {
      const owner = await db
        .insertInto('api.Users')
        .values(mockSchema(UsersSchema))
        .returningAll()
        .executeTakeFirstOrThrow()

      const result = await services.projectsService.createProject(testCase.input, owner.id)
      expect(result.slug).toBe(testCase.expected)
      expect(result.name).toBe(testCase.input)

      // Verifica se o domínio foi criado corretamente
      const domain = await db
        .selectFrom('api.Domains')
        .selectAll()
        .where('projectId', '=', result.id)
        .executeTakeFirstOrThrow()

      // Verifica se o domínio segue o padrão esperado
      expect(domain.name).toMatch(
        new RegExp(`^${testCase.expected}\\.clickmax\\.(xyz|dev|localhost)$`),
      )
      expect(domain.origin).toBe('clickmax')
      expect(domain.ownerId).toBe(owner.id)
      expect(domain.projectId).toBe(result.id)
      expect(domain.status).toBe('connected')
    }
  })

  it('creates multiple projects for same owner', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const project1 = await services.projectsService.createProject('Project 1', owner.id)
    const project2 = await services.projectsService.createProject('Project 2', owner.id)

    // Verifica se ambos os projetos foram criados
    expect(project1.id).not.toBe(project2.id)
    expect(project1.slug).toBe('project-1')
    expect(project2.slug).toBe('project-2')

    // Verifica se ambos os domínios foram criados
    const domains = await db
      .selectFrom('api.Domains')
      .selectAll()
      .where('ownerId', '=', owner.id)
      .execute()

    expect(domains).toHaveLength(2)
    expect(domains.map((d) => d.projectId)).toContain(project1.id)
    expect(domains.map((d) => d.projectId)).toContain(project2.id)
  })
})
