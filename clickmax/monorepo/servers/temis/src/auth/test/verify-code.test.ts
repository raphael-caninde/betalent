import { randomBytes } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import { PASSWORD_RESET_EXPIRY_MINUTES } from '../constants.js'

describe('Verify Code', () => {
  it('should verify password redefinition code', async () => {
    const services = createServices(db, redisDb, clickhouse)

    // Gera um código de 6 dígitos
    const num = randomBytes(4).readUInt32BE(0) % 1000000
    const code = String(num).padStart(6, '0')

    const currentTime = new Date()
    const thirtyMinutes = PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
    const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

    const codeJson = {
      code,
      tries: 0,
      expirationTime,
    }

    const user = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { code: codeJson }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const verify = await services.authService.verifyCode({
      email: user.email,
      code,
    })

    expect(verify.id).toStrictEqual(user.id)
  })

  it('simulate flow "I forgot my password" - verify code part', async () => {
    await using app = await createTestFastifyInstance(false)

    // Gera um código de 6 dígitos
    const num = randomBytes(4).readUInt32BE(0) % 1000000
    const code = String(num).padStart(6, '0')

    const currentTime = new Date()
    const thirtyMinutes = PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
    const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

    const codeJson = {
      code,
      tries: 0,
      expirationTime,
    }

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { code: codeJson }))
      .returningAll()
      .executeTakeFirstOrThrow()

    {
      // Send password reset email with wrong code
      const verifyCode = await app
        .inject()
        .post('/verify-code')
        .body({ email: owner.email, code: '123456' })
        .then((res) => res.json())

      // Deve retornar um erro, pois o código está incorreto
      expect(verifyCode).toMatchObject({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Bad Request',
      })
    }

    {
      // Send password reset email with correct code
      const verifyCode = await app
        .inject()
        .post('/verify-code')
        .body({ email: owner.email, code: codeJson.code })
        .then((res) => res.json())

      // Deve retornar true, pois o código estava correto
      expect(verifyCode).toBe(true)
    }
  })
})
