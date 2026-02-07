import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

describe('Login admin', () => {
  it('ensure that a user without authentication can log in', async () => {
    await using app = await createTestFastifyInstance(false)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { admin: true, active: true }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await app
      .inject()
      .post('/auth/login/admin')
      .body({ email: user.email })
      .then((res) => res.json())

    // Deve retornar um erro, pois o usuário não está autenticado
    expect(response).toMatchObject({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Unauthorized',
    })
  })

  it('ensure that it is not possible to log in to a user account that does not exist', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const response = services.authService.loginAdmin(`user-${randomUUID()}@email.com`)

    // Deve retornar um erro, pois o usuário não existe
    await expect(response).rejects.toThrowError()
  })

  it('ensure that a user with authentication can log in', async () => {
    await using app = await createTestFastifyInstance(false)

    const [admin, user] = await Promise.all([
      db
        .insertInto('api.Users')
        .values(mockSchema(UsersSchema, { admin: true, active: true }))
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('api.Users')
        .values(mockSchema(UsersSchema, { admin: false, active: true }))
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const response = await app
      .inject()
      .post('/auth/login/admin')
      .body({ email: user.email })
      .headers({ [TestUserHeader]: admin.id })
      .then((res) => res.json())

    expect(response).toBe(true)
  })
})
