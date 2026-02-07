import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

describe('Mobile login', () => {
  it('ensures a qrcode is generated for mobile auth', async () => {
    const services = createServices(db, redisDb, clickhouse)

    let owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { mobileToken: null }))
      .returningAll()
      .executeTakeFirstOrThrow()

    expect(owner.mobileToken).toBeNull()

    const qrcode = await services.mobileService.generateMobileQRCode(owner.id)

    expect(qrcode).toBeDefined()
    expect(qrcode.length).toBeLessThanOrEqual(127)
    expect(qrcode.length).toBeGreaterThanOrEqual(113)

    owner = await db
      .selectFrom('api.Users')
      .selectAll()
      .where('id', '=', owner.id)
      .executeTakeFirstOrThrow()

    expect(owner.mobileToken).toEqual(qrcode)
  })

  it('reverts back a qrcode token', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { mobileToken: null }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const qrcode = await services.mobileService.generateMobileQRCode(owner.id)
    const user = await services.mobileService.loginMobileQRCode(qrcode, null)

    expect(user.updatedAt).not.toBe(owner.updatedAt)
    expect(user).toBeDefined()

    // Reset updatedAt for comparison
    user.updatedAt = owner.updatedAt
    expect(user).toStrictEqual(owner)
  })

  it('simulates login', async () => {
    await using app = await createTestFastifyInstance(false)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { mobileToken: null }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const deviceId = randomUUID()

    const qrcode = await app.services.mobileService.generateMobileQRCode(owner.id)
    const response = await app
      .inject()
      .post('/mobile/auth/login')
      .body({ qrcode, deviceId, deviceKind: 'other' })

    expect(response.json()).toBe(true)
    expect(response.headers['set-cookie']).toBeDefined()

    // finds itself in the session
    let sessions = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ cookie: response.headers['set-cookie'] })

    expect(sessions.json()).toMatchObject([
      {
        id: expect.any(String),
        deviceId,
        deviceKind: 'other',
      },
    ])
    expect(sessions.json()).toHaveLength(1)

    await app
      .inject()
      .put('/mobile/sessions')
      .headers({ cookie: response.headers['set-cookie'] })
      .body({
        deviceKind: 'ios',
      })

    // ensure the device kind is updated
    sessions = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ cookie: response.headers['set-cookie'] })

    expect(sessions.json()).toMatchObject([
      {
        id: expect.any(String),
        deviceId,
        deviceKind: 'ios',
      },
    ])
    expect(sessions.json()).toHaveLength(1)

    // Test user isolation - create a second user and verify sessions are isolated
    const otherUser = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema, { mobileToken: null }))
      .returningAll()
      .executeTakeFirstOrThrow()

    const otherDeviceId = randomUUID()
    const otherQrcode = await app.services.mobileService.generateMobileQRCode(otherUser.id)
    const otherResponse = await app
      .inject()
      .post('/mobile/auth/login')
      .body({ qrcode: otherQrcode, deviceId: otherDeviceId, deviceKind: 'android' })

    expect(otherResponse.json()).toBe(true)
    expect(otherResponse.headers['set-cookie']).toBeDefined()

    // First user should only see their own session
    const firstUserSessions = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ cookie: response.headers['set-cookie'] })

    expect(firstUserSessions.json()).toHaveLength(1)
    expect(firstUserSessions.json()[0].deviceId).toBe(deviceId)

    // Second user should only see their own session
    const secondUserSessions = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ cookie: otherResponse.headers['set-cookie'] })

    expect(secondUserSessions.json()).toHaveLength(1)
    expect(secondUserSessions.json()[0].deviceId).toBe(otherDeviceId)

    // Verify session isolation by trying to access other user's sessions via TestUserHeader
    const isolatedSessions = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ [TestUserHeader]: otherUser.id })

    expect(isolatedSessions.json()).toHaveLength(1)
    expect(isolatedSessions.json()[0].deviceId).toBe(otherDeviceId)

    // disconnect the session
    const disconnect = await app
      .inject()
      .delete(`/mobile/sessions/${sessions.json()[0].id}`)
      .headers({ [TestUserHeader]: owner.id })

    expect(disconnect.json()).toBe(true)

    // Verify disconnected session disappears from listing
    sessions = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ [TestUserHeader]: owner.id })

    expect(sessions.json()).toHaveLength(0)

    // Other user's session should still be active
    const otherUserSessionsAfterDisconnect = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ [TestUserHeader]: otherUser.id })

    expect(otherUserSessionsAfterDisconnect.json()).toHaveLength(1)
    expect(otherUserSessionsAfterDisconnect.json()[0].deviceId).toBe(otherDeviceId)

    // cookie is not valid anymore
    const unauthorized = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ cookie: response.headers['set-cookie'] })

    expect(unauthorized.statusCode).toBe(401)
    expect(unauthorized.json()).toMatchObject({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Unauthorized',
    })

    // Other user's cookie should still work
    const otherUserStillValid = await app
      .inject()
      .get('/mobile/sessions')
      .headers({ cookie: otherResponse.headers['set-cookie'] })

    expect(otherUserStillValid.statusCode).toBe(200)
    expect(otherUserStillValid.json()).toHaveLength(1)
  })
})
