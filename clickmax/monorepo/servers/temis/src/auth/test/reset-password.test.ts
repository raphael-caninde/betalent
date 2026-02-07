import { randomBytes, randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import bcrypt from 'bcrypt'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import { PASSWORD_RESET_EXPIRY_MINUTES } from '../constants.js'

describe('Reset Password', () => {
  it('should reset user password with code', async () => {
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
      .values(
        mockSchema(UsersSchema, {
          code: codeJson,
          password: bcrypt.hashSync('123456aB!', 10),
          active: true,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const newPassword = 'newPassword123!'

    const response = await services.authService.resetPassword({
      newPassword,
      code,
      email: user.email,
    })

    expect(response).toStrictEqual(true)

    const updatedUser = await db
      .selectFrom('api.Users')
      .select(['password', 'code', 'token', 'active'])
      .where('id', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(updatedUser.password).not.toEqual(bcrypt.hashSync('123456aB!', 10))
    expect(bcrypt.compareSync(newPassword, updatedUser.password!)).toEqual(true)
    expect(updatedUser.code).toEqual(null)
    expect(updatedUser.token).toEqual(null)
    expect(updatedUser.active).toEqual(true)
  })

  it('should return an error when attempting to reset the users password with a code with more than 2 attempts', async () => {
    const services = createServices(db, redisDb, clickhouse)

    // Gera um código de 6 dígitos
    const num = randomBytes(4).readUInt32BE(0) % 1000000
    const code = String(num).padStart(6, '0')

    const currentTime = new Date()
    const thirtyMinutes = PASSWORD_RESET_EXPIRY_MINUTES * 60 * 1000
    const expirationTime = new Date(currentTime.getTime() + thirtyMinutes)

    const codeJson = {
      code,
      tries: 3,
      expirationTime,
    }

    const user = await db
      .insertInto('api.Users')
      .values(
        mockSchema(UsersSchema, {
          code: codeJson,
          password: bcrypt.hashSync('123456aB!', 10),
          active: true,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const newPassword = 'newPassword123!'

    await expect(
      services.authService.resetPassword({
        newPassword,
        code,
        email: user.email,
      }),
    ).rejects.toThrow()
  })

  it('should reset user password with token', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const token = randomBytes(8).toString('hex')
    const user = await db
      .insertInto('api.Users')
      .values(
        mockSchema(UsersSchema, {
          token,
          password: bcrypt.hashSync('123456aB!', 10),
          active: true,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const newPassword = 'newPassword123!'

    const response = await services.authService.resetPassword({
      newPassword,
      token,
      email: user.email,
    })

    expect(response).toStrictEqual(true)

    const updatedUser = await db
      .selectFrom('api.Users')
      .select(['password', 'code', 'token', 'active'])
      .where('id', '=', user.id)
      .executeTakeFirstOrThrow()

    expect(updatedUser.password).not.toEqual(bcrypt.hashSync('123456aB!', 10))
    expect(bcrypt.compareSync(newPassword, updatedUser.password!)).toEqual(true)
    expect(updatedUser.code).toEqual(null)
    expect(updatedUser.token).toEqual(null)
    expect(updatedUser.active).toEqual(true)
  })

  it('should return an error when attempting to reset the users password with a token that does not exist', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const token = randomBytes(8).toString('hex')
    const newPassword = 'newPassword123!'

    await expect(
      services.authService.resetPassword({
        newPassword,
        token,
        email: 'a@b.com',
      }),
    ).rejects.toThrow()
  })

  it('simulate complete flow "I forgot my password"', async () => {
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
      const resetPassword = await app
        .inject()
        .post('/reset-password')
        .body({
          email: `email-${randomUUID()}@email.com`,
          newPassword: '123456aB!',
          code: codeJson.code,
        })
        .then((res) => res.json())

      // Deve retornar um erro, pois o email informado foi incorreto
      expect(resetPassword).toMatchObject({
        statusCode: 404,
        error: 'Not Found',
        message: 'Could not find Users with the given criteria',
      })
    }

    {
      const resetPassword = await app
        .inject()
        .post('/reset-password')
        .body({ email: owner.email, newPassword: '123456aB!', code: codeJson.code })
        .then((res) => res.json())

      expect(resetPassword).toBe(true)

      const updatedUser = await db
        .selectFrom('api.Users')
        .select(['password', 'code', 'token', 'active'])
        .where('id', '=', owner.id)
        .executeTakeFirstOrThrow()

      expect(updatedUser.password).not.toEqual(bcrypt.hashSync('123456aB!', 10))
      expect(bcrypt.compareSync('123456aB!', updatedUser.password!)).toEqual(true)
      expect(updatedUser.code).toEqual(null)
      expect(updatedUser.token).toEqual(null)
    }
  })

  it('simulate complete flow "First time login"', async () => {
    await using app = await createTestFastifyInstance(false)

    const token = randomBytes(8).toString('hex')

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { token }))
      .returningAll()
      .executeTakeFirstOrThrow()

    {
      const resetPassword = await app
        .inject()
        .post('/reset-password')
        .body({
          email: `email-${randomUUID()}@email.com`,
          newPassword: '123456aB!',
          token,
        })
        .then((res) => res.json())

      // Deve retornar um erro, pois o email estava incorreto
      expect(resetPassword).toMatchObject({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Forbidden',
      })
    }

    {
      const resetPassword = await app
        .inject()
        .post('/reset-password')
        .body({ email: owner.email, newPassword: '123456aB!', token })
        .then((res) => res.json())

      expect(resetPassword).toBe(true)

      const updatedUser = await db
        .selectFrom('api.Users')
        .select(['password', 'code', 'token', 'active'])
        .where('id', '=', owner.id)
        .executeTakeFirstOrThrow()

      expect(updatedUser.password).not.toEqual(bcrypt.hashSync('123456aB!', 10))
      expect(bcrypt.compareSync('123456aB!', updatedUser.password!)).toEqual(true)
      expect(updatedUser.code).toEqual(null)
      expect(updatedUser.token).toEqual(null)
    }
  })
})
