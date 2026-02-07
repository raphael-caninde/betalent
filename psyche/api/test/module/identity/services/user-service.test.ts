import { randomUUID } from 'node:crypto'
import { UserDao } from '@module/identity/dao/user-dao.js'
import { EmailAlreadyExists, TermsNotAccepted, UserNotFound } from '@module/identity/exceptions.js'
import type { CreateUserModel } from '@module/identity/models.js'
import { UserService } from '@module/identity/services/user-service.js'
import { db } from '@shared/database/kysely.js'
import { userMock } from '@shared/database/mocks.js'
import { sql } from 'kysely'
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'

beforeAll(async () => {
  await sql`START TRANSACTION`.execute(db)
})

afterAll(async () => {
  await sql`ROLLBACK`.execute(db)
})

describe('IDENTITY - UserService', () => {
  describe('getUserByEmail', () => {
    const userPayload = userMock()

    const userDaoMock = {
      getUserByEmail: vi.fn().mockImplementation((email) => {
        if (email === userPayload.email) {
          return Promise.resolve(userPayload)
        }

        return Promise.reject(new UserNotFound())
      }),
    } as unknown as UserDao

    test('Should return a user by email', async () => {
      const userService = new UserService(userDaoMock)

      const user = await userService.getUserByEmail(userPayload.email.toString())

      expect(userDaoMock.getUserByEmail).toHaveBeenCalledWith(userPayload.email)
      expect(userDaoMock.getUserByEmail).toHaveReturned()
      expect(user).toEqual(userPayload)
    })

    test('Should throw UserNotFound when the user is not found by email', async () => {
      const userService = new UserService(userDaoMock)

      await expect(userService.getUserByEmail(randomUUID())).rejects.toThrow(UserNotFound)
    })
  })
})

test('should get user by id', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userService = new UserService(userDao)
  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  const user = await userService.getUserById(userPayload.id)

  expect(user).toEqual(userPayload)
  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should create new user', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userService = new UserService(userDao)
  const body: CreateUserModel = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'JohnDoe@email.com',
    password: '123456aB!',
    termsAcceptance: {
      termsOfService: true,
      privacyPolicy: true,
    },
  }

  try {
    const newUser = await userService.createUser(body)

    cleanup.push(async () => {
      await db.deleteFrom('identity.users').where('id', '=', newUser.id).execute()
    })

    expect(newUser).toEqual({
      id: expect.any(String),
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      origin: null,
      deletedAt: null,
      lastLoginAt: null,
      password: expect.any(String),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      termsOfServiceAcceptedAt: expect.any(Date),
      privacyPolicyAcceptedAt: expect.any(Date),
      marketingEmailsAcceptedAt: null,
      phone: null,
    })
  } finally {
    await Promise.all(cleanup.map((fn) => fn()))
  }
})

test('Should throw TermsNotAccepted if privacyPolicy or termsOfService is false', async () => {
  const userDao = new UserDao(db)
  const userService = new UserService(userDao)

  const invalidBody1: CreateUserModel = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe1@email.com',
    password: '123456aB!',
    termsAcceptance: {
      termsOfService: true,
      privacyPolicy: false,
    },
  }

  await expect(userService.createUser(invalidBody1)).rejects.toThrow(TermsNotAccepted)

  const invalidBody2: CreateUserModel = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe2@email.com',
    password: '123456aB!',
    termsAcceptance: {
      termsOfService: false,
      privacyPolicy: true,
    },
  }

  await expect(userService.createUser(invalidBody2)).rejects.toThrow(TermsNotAccepted)
})

test('Throw new EmailAlreadyExists', async () => {
  const cleanup: Array<() => Promise<void>> = []
  const userDao = new UserDao(db)
  const userService = new UserService(userDao)
  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  const userError = async () =>
    await userService.createUser({
      firstName: 'exist',
      lastName: 'email',
      email: userPayload.email,
      password: '123456aB!',
      termsAcceptance: {
        termsOfService: true,
        privacyPolicy: true,
      },
    })

  await expect(userError()).rejects.toThrowError(EmailAlreadyExists)

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should update user', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userService = new UserService(userDao)
  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  const updatedUser = await userService.updateUser(userPayload.id, {
    email: 'updated.user@test.com',
  })
  expect(updatedUser.email).toEqual('updated.user@test.com')

  await Promise.all(cleanup.map((fn) => fn()))
})

test('Should soft-delete user', async () => {
  const cleanup: Array<() => Promise<void>> = []

  const userDao = new UserDao(db)
  const userService = new UserService(userDao)
  const userPayload = await db
    .insertInto('identity.users')
    .values(userMock())
    .returningAll()
    .executeTakeFirstOrThrow()

  cleanup.push(async () => {
    await db.deleteFrom('identity.users').where('id', '=', userPayload.id).execute()
  })

  const deletedUser = await userService.deleteUser(userPayload.id)

  expect(deletedUser).toEqual(true)
})
