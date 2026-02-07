import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'
import { randomUUID } from 'node:crypto'

let app

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)

  app.get('/test/authorize', {
    handler: (req, reply) => {
      reply.send({ ok: true, email: req.session.user.email })
    },
    onRequest: app.authorize,
  })
})

beforeEach(async() => {
  app.spy.restore().mock()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { },
      expireAt: new Date(),
      legacy: 0,
    },
    keys: [`${randomUUID()}`],
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should login', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': 'https://app.clickmax.localhost',
      'user-agent': 'Chrome',
    },
    body: {
      email: userPayload.email,
      password: '123456aB!',
    },
  })

  const json = response.json()

  expect(app.spy.redis.get)
    .toBeCalledWith(`{clickmax-accounts}:user:${userPayload.id}`)

  expect(json.ok).toBe(true)
  expect(json.user.email).toBe(userPayload.email)
  expect(response.headers['set-cookie']).toStrictEqual(
    expect.stringMatching('(.+)=(.+); Domain=clickmax.localhost; Path=\/; HttpOnly'),
  )
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    user_id: userPayload.id,
    ip_address: 'https://app.clickmax.localhost',
    login_at: expect.anything(),
    user_agent: 'Chrome',
  })
})

test('should login template user', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: true,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.access = {
    legacy: true,
  }
  app.spy.session.user = userPayload

  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': 'https://app.clickmax.localhost',
      'user-agent': 'Chrome',
    },
    body: {
      email: userPayload.email,
      password: '123456aB!',
    },
  })

  const json = response.json()

  expect(json.ok).toBe(true)
  expect(json.user.email).toBe(userPayload.email)
  expect(response.headers['set-cookie']).toStrictEqual(
    expect.stringMatching('(.+)=(.+); Domain=clickmax.localhost; Path=\/; HttpOnly'),
  )
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    user_id: userPayload.id,
    ip_address: 'https://app.clickmax.localhost',
    login_at: expect.anything(),
    user_agent: 'Chrome',
  })
})

test('should not allow expired user to login', async() => {
  const currentDate = new Date()
  const eightDaysAgo = new Date(currentDate)
  eightDaysAgo.setDate(currentDate.getDate() - 8)

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: '365',
      features: { pages: 80, domains: 5, funnels: 10, webhooks: 5 },
      expireAt: eightDaysAgo,
      legacy: 0,
    },
    keys: [`${randomUUID()}`],
  }))

  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': 'http://localhost',
      'user-agent': 'Chrome',
    },
    body: {
      email: userPayload.email,
      password: '123456aB!',
    },
  })

  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('INVALID_CREDENTIALS')
})

test('should return a cookie with expires', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': 'http://localhost',
      'user-agent': 'Chrome',
    },
    body: {
      email: userPayload.email,
      password: '123456aB!',
      remember: true,
    },
  })

  const json = response.json()

  expect(app.spy.redis.get)
    .toBeCalledWith(`{clickmax-accounts}:user:${userPayload.id}`)

  expect(json.ok).toBe(true)
  expect(json.user.email).toBe(userPayload.email)
  expect(response.headers['set-cookie']).include('Expires=')
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    user_id: userPayload.id,
    ip_address: 'http://localhost',
    login_at: expect.anything(),
    user_agent: 'Chrome',
  })
})

test('should return a cookie without expires', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': '127.0.0.1',
      'user-agent': 'Chrome',
    },
    body: {
      email: userPayload.email,
      password: '123456aB!',
      remember: false,
    },
  })

  const json = response.json()

  expect(app.spy.redis.get)
    .toBeCalledWith(`{clickmax-accounts}:user:${userPayload.id}`)
  expect(json.ok).toBe(true)
  expect(json.user.email).toBe(userPayload.email)
  expect(response.headers['set-cookie']).not.include('Expires=')
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    user_id: userPayload.id,
    ip_address: '127.0.0.1',
    login_at: expect.anything(),
    user_agent: 'Chrome',
  })
})

test('should create a log on login', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': '127.0.0.1',
      'user-agent': 'Chrome',
    },
    body: {
      email: userPayload.email,
      password: '123456aB!',
    },
  })

  expect(app.spy.redis.get)
    .toBeCalledWith(`{clickmax-accounts}:user:${userPayload.id}`)
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    user_id: userPayload.id,
    ip_address: '127.0.0.1',
    login_at: expect.anything(),
    user_agent: 'Chrome',
  })
})

test('should throw an error when email not match', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      email: 'mkp@gmail.com',
      password: '123456aB!',
    },
  })

  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('INVALID_CREDENTIALS')
  expect(json.field).toBeUndefined()
  expect(app.spy.session.destroy).toBeCalled()
})

test('should throw an error when password not match', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()

  const response = await app.inject({
    method: 'POST',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      email: userPayload.email,
      password: 'aB!123456',
    },
  })

  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('INVALID_CREDENTIALS')
  expect(json.field).toBeUndefined()
  expect(app.spy.session.destroy).toBeCalled()
})

test('should return ok when authorized', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const response = await app.inject({
    method: 'GET',
    url: '/test/authorize',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const json = response.json()

  expect(json.ok).toBe(true)
  expect(json.email).toBe(userPayload.email)
})

test('should log out', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const deleteResponse = await app.inject({
    method: 'DELETE',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const deleteJson = deleteResponse.json()

  const response = await app.inject({
    method: 'GET',
    url: '/test/authorize',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const json = response.json()

  expect(app.spy.redis.get)
    .toBeCalledWith(`{clickmax-accounts}:user:${userPayload.id}`)
  expect(deleteJson.ok).toBe(true)
  expect(json.error).toBe(true)
  expect(json.code).toBe('UNAUTHORIZED')
  expect(app.spy.session.destroy).toBeCalled()
})

test('should log out a template user', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: true,
    },
  })
  await app.models.User.query()
    .insert(userPayload)
    .run()
  app.spy.session.user = userPayload

  const deleteResponse = await app.inject({
    method: 'DELETE',
    url: '/api/session',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const deleteJson = deleteResponse.json()

  const response = await app.inject({
    method: 'GET',
    url: '/test/authorize',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const json = response.json()

  expect(deleteJson.ok).toBe(true)
  expect(json.error).toBe(true)
  expect(json.code).toBe('UNAUTHORIZED')
  expect(app.spy.session.destroy).toBeCalled()
})
