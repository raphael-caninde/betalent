import { randomUUID } from 'node:crypto'
import { UserDao } from '@module/identity/dao/user-dao.js'
import { UserNotFound } from '@module/identity/exceptions.js'
import type { CreateUserModel } from '@module/identity/models.js'
import { db } from '@shared/database/kysely.js'
import { userMock } from '@shared/database/mocks.js'
import { sql } from 'kysely'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

beforeAll(async () => {
  await sql`START TRANSACTION`.execute(db)
})

afterAll(async () => {
  await sql`ROLLBACK`.execute(db)
})

describe('IDENTITY - UserDao', () => {
  describe('getUserByEmail', () => {
    const userDao = new UserDao(db)

    test('Should return a user by email', async () => {
      const userPayload = await db
        .insertInto('identity.users')
        .values(userMock())
        .returningAll()
        .executeTakeFirstOrThrow()

      const user = await userDao.getUserByEmail(userPayload.email)

      expect(user).toEqual(userPayload)
    })

    test('Should throw UserNotFound when the user is not found by email', async () => {
      await expect(userDao.getUserByEmail(randomUUID())).rejects.toThrowError(UserNotFound)
    })
  })
})

test('should get user by id', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  const user = await userDao.getUserById(userPayload.id)

  expect(user).toEqual(userPayload)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should create new user', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const body: CreateUserModel = {
    firstName: 'john',
    lastName: 'doe',
    email: 'test@email.com',
    password: '123456aB!',
    termsAcceptance: {
      termsOfService: true,
      privacyPolicy: true,
    },
  }
  const user = await userDao.createUser(body)

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', user.id).execute()
  })

  expect(user).toEqual(
    expect.objectContaining({
      id: expect.any(String),
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      origin: null,
    }),
  )

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should update user', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userPayload = await db
    .insertInto('identity.users')
    .values({ ...userMock() })
    .returning(['id'])
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  const updatedUser = await userDao.updateUser(userPayload.id, { email: 'test@test.com' })
  expect(updatedUser.email).toEqual('test@test.com')

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should delete user', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userPayload = await db
    .insertInto('identity.users')
    .values({ ...userMock() })
    .returning(['id'])
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  await userDao.deleteUser(userPayload.id)

  const deletedUser = await db
    .selectFrom('identity.users')
    .where('identity.users.id', '=', userPayload.id)
    .selectAll()
    .executeTakeFirstOrThrow()
  expect(deletedUser).toHaveProperty('deletedAt', expect.any(Date))

  await Promise.all(cleanup.map((fn) => fn()))
})
