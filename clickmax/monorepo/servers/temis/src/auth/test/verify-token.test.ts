import { randomBytes } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

describe('Verify Token', () => {
  it('should verify user first access token', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { token: randomBytes(8).toString('hex') }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const verify = await services.authService.verifyToken({
      email: user.email,
      token: user.token!,
    })

    expect(verify.id).toStrictEqual(user.id)
  })

  it('simulate flow "First time login" - verify token part', async () => {
    await using app = await createTestFastifyInstance(false)

    const invalidToken = randomBytes(8).toString('hex')
    const token = randomBytes(8).toString('hex')

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { token }))
      .returningAll()
      .executeTakeFirstOrThrow()

    {
      // Verify with invalid token
      const verifyToken = await app
        .inject()
        .post('/verify-token')
        .body({ email: owner.email, token: invalidToken })
        .then((res) => res.json())

      // Deve retornar um erro, pois o token está incorreto
      expect(verifyToken).toMatchObject({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Forbidden',
      })
    }

    {
      // Verify with valid token
      const verifyToken = await app
        .inject()
        .post('/verify-token')
        .body({ email: owner.email, token })
        .then((res) => res.json())

      // Deve retornar true, pois o token estava correto
      expect(verifyToken).toBe(true)
    }
  })
})
