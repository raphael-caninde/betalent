import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, test } from 'vitest'
import { db } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import type { GetProfileResponseSchema } from '../models.js'

describe('UserProfile', () => {
  test('getProfile', async () => {
    await using app = await createTestFastifyInstance()

    // Create test user
    const user = await db
      .insertInto('api.Users')
      .values(
        mockSchema(UsersSchema, {
          email: `test-${randomUUID()}@email.com`,
          firstName: 'Test',
          lastName: 'User',
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    // Create user info
    const [userInfo, address, uxProject, defaultProject] = await Promise.all([
      db
        .insertInto('api.UserInfos')
        .values({
          ownerId: user.id,
          cpf: '12345678901',
          birthDate: new Date('1990-01-01'),
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returningAll()
        .executeTakeFirstOrThrow(),

      db
        .insertInto('api.Addresses')
        .values({
          userId: user.id,
          street: 'Test Street',
          city: 'Test City',
          state: 'TS',
          country: 'BR',
          zipCode: '12345-678',
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returningAll()
        .executeTakeFirstOrThrow(),

      db
        .insertInto('api.Projects')
        .values({
          ownerId: user.id,
          slug: `ux-associates-project-${randomUUID()}`,
          name: 'UX Associates Project',
          isImported: true,
          isDefault: false,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returningAll()
        .executeTakeFirstOrThrow(),

      db
        .insertInto('api.Projects')
        .values({
          ownerId: user.id,
          slug: `default-project-${randomUUID()}`,
          name: 'Default Project',
          isImported: false,
          isDefault: true,
          deletedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    // Call getProfile
    const response = await app
      .inject()
      .get('/auth/profile')
      .headers({ [TestUserHeader]: user.id })
      .then((res) => res.json() as GetProfileResponseSchema)

    // Verify complete profile structure
    expect(response).toBeDefined()
    expect(response.profile).toBeDefined()
    expect(response.access).toBeDefined()

    //user
    expect(response.profile.id).toBe(user.id)
    expect(response.profile.email).toBe(user.email)
    expect(response.profile.firstName).toBe(user.firstName)
    expect(response.profile.lastName).toBe(user.lastName)
    expect(response.profile.hash).toBeDefined()

    //userInfo
    expect(response.profile.cpf).toBe(userInfo.cpf)
    expect(response.profile.birthDate).toStrictEqual(userInfo.birthDate?.toISOString())

    //address
    expect(response.profile.street).toBe(address.street)
    expect(response.profile.city).toBe(address.city)
    expect(response.profile.state).toBe(address.state)
    expect(response.profile.country).toBe(address.country)
    expect(response.profile.zipCode).toBe(address.zipCode)

    // Verify project data
    expect(response.profile.uxAssociatesProject).toBeDefined()
    expect(response.profile.uxAssociatesProject?.id).toBe(uxProject.id)
    expect(response.profile.uxAssociatesProject?.slug).toBe(uxProject.slug)
    expect(response.profile.defaultProject).toBeDefined()
    expect(response.profile.defaultProject?.id).toBe(defaultProject.id)
    expect(response.profile.defaultProject?.slug).toBe(defaultProject.slug)
    // Verify sensitive fields are filtered out
    expect(response.profile).not.toHaveProperty('password')
    expect(response.profile).not.toHaveProperty('token')
    expect(response.profile).not.toHaveProperty('code')

    // Test error case for non-existent user
    const nonExistentUserId = randomUUID()

    const responseError = await app
      .inject()
      .get('/auth/profile')
      .headers({ [TestUserHeader]: nonExistentUserId })
      .then((res) => res.json())

    expect(responseError).toStrictEqual({
      statusCode: 404,
      error: 'Not Found',
      message: 'Could not find Users with the given criteria',
    })
  })
})
