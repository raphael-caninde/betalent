import { randomBytes } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'
import { PASSWORD_RESET_EXPIRY_MINUTES } from '../constants.js'

describe('Send Redefinition Password', () => {
  it('ensure to send the user a password reset email and set the code in the user file', async () => {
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

    await services.authService.sendRedefinitionPassword(user.email, null)

    const updatedUser = await db
      .selectFrom('api.Users')
      .select('code')
      .where('id', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(updatedUser.code).not.toEqual(codeJson)
    expect(updatedUser.code).toEqual(
      expect.objectContaining({
        code: expect.any(String),
        tries: 0,
        expirationTime: expect.any(String),
      }),
    )
  })
})
