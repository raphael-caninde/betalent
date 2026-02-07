import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { redisDb } from '../../util/test/databases.js'
import { testSetup } from '../../util/test/setup.js'

describe('create user', () => {
  test('should create user', async () => {
    const setup = await testSetup('should create user')
    const { services } = setup

    const email = `email-${randomUUID()}@email.com`
    const firstName = `first-${randomUUID()}`
    const lastName = `last-${randomUUID()}`

    const response = await services.users.createUser(
      {
        id: randomUUID(),
        email,
        firstName,
        lastName,
      },
      setup.logger,
    )

    expect(response).toBeDefined()
    expect(response.id).toBeDefined()
    expect(response.email).toBe(email)
    expect(response.firstName).toBe(firstName)
    expect(response.lastName).toBe(lastName)
  })

  test('ensures that you do not create a user whose email already exists', async () => {
    const setup = await testSetup(
      'ensures that you do not create a user whose email already exists',
      redisDb,
    )
    const { services } = setup

    const email = `email-${randomUUID()}@email.com`
    const firstName = `first-${randomUUID()}`
    const lastName = `last-${randomUUID()}`

    await services.users.createUser(
      {
        id: randomUUID(),
        email,
        firstName,
        lastName,
      },
      setup.logger,
    )

    const response = services.users.createUser(
      {
        id: randomUUID(),
        email,
        firstName,
        lastName,
      },
      setup.logger,
    )

    await expect(response).rejects.toThrow()
  })

  test('ensures that you do not create a user whose id already exists', async () => {
    const setup = await testSetup(
      'ensures that you do not create a user whose id already exists',
      redisDb,
    )
    const { services } = setup

    const id = randomUUID()
    const firstName = `first-${randomUUID()}`
    const lastName = `last-${randomUUID()}`

    await services.users.createUser(
      {
        id,
        email: `email-${randomUUID()}@email.com`,
        firstName,
        lastName,
      },
      setup.logger,
    )

    const response = services.users.createUser(
      {
        id,
        email: `email-${randomUUID()}@email.com`,
        firstName,
        lastName,
      },
      setup.logger,
    )

    await expect(response).rejects.toThrow()
  })
})
