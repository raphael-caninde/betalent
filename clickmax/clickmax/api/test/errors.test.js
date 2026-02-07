import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'

let app

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)

  const { object, string, number } = app.schema

  app.post('/test/unique', {
    handler: async(req, reply) => {
      await app.models.User.query().insert(req.body).run()
      reply.send({ ok: true })
    },
  })

  app.post('/test/column-not-found', {
    handler: async(req, reply) => {
      await app.models.Project.query().insert(req.body).run()
      reply.send({ ok: true })
    },
  })

  app.post('/test/not-null', {
    handler: async(req, reply) => {
      await app.models.Project.query().insert(req.body).run()
      reply.send({ ok: true })
    },
  })

  app.post('/test/schema/string', {
    handler: async({ body }) => body,
    schema: {
      body: object({
        string: string(),
      }),
    },
  })

  app.post('/test/schema/number', {
    handler: async({ body }) => body,
    schema: {
      body: object({
        number: number(),
      }),
    },
  })

  app.post('/test/schema/format', {
    handler: async({ body }) => body,
    schema: {
      body: object({
        format: string(false, { format: 'email' }),
      }),
    },
  })

  app.post('/test/schema/pattern', {
    handler: async({ body }) => body,
    schema: {
      body: object({
        pattern: string(false, {
          // Pelo menos 8 e até 32 caracteres
          // Pelo menos 1 caractere maiusculo, 1 minusculo, 1 especial e 1 número
          pattern: '^(?=.*\\d)(?=.*[a-zA-Z])(?=.*[A-Z])(?=.*[-#$.%&*@!])(?=.*[a-zA-Z]).{8,32}$',
        }),
      }),
    },
  })

  app.post('/test/not-found', {
    handler: async(req, reply) => {
      reply.notFound('Test')
    },
  })

  app.post('/test/bad-request', {
    handler: async(req, reply) => {
      reply.badRequest('Test')
    },
  })

  app.post('/test/forbidden', {
    handler: async(req, reply) => {
      reply.forbidden('Test')
    },
  })

  app.post('/test/unauthorized', {
    handler: async(req, reply) => {
      reply.unauthorized('Test')
    },
  })

  app.post('/test/invalid-credentials', {
    handler: async(req, reply) => {
      reply.badRequest('INVALID_CREDENTIALS')
    },
  })

  app.post('/test/duplicated', {
    handler: async(req, reply) => {
      reply.badRequest('DUPLICATED')
    },
  })
})

beforeEach(async() => {
  app.spy.restore().mock()
})

afterAll(async() => {
  await app.close()
})

test('should throw an UNIQUE_CONSTRAINT_FAILED error', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(userPayload).run()

  const response = await app.inject({
    method: 'POST',
    url: '/test/unique',
    headers: {
      'Content-Type': 'application/json',
    },
    body: userPayload,
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe('Bad Request')
})

test('should throw a COLUMN_NOT_FOUND error', async() => {
  const userPayload = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(userPayload).run()
  const projectPayload = app.factories.Project.create(
    { data: { owner_id: userPayload.id } },
  )

  const response = await app.inject({
    method: 'POST',
    url: '/test/column-not-found',
    headers: {
      'Content-Type': 'application/json',
    },
    body: projectPayload,
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe('Bad Request')
})

test('should throw a NOT_NULL error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/not-null',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { id: '123' },
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe('Bad Request')
})

test('should throw a REQUIRED error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/schema/string',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe(true)
  expect(json?.code).toBe('REQUIRED')
  expect(json?.field).toBe('string')
})

test('should throw a TYPE error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/schema/string',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { string: {} },
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe(true)
  expect(json?.code).toBe('TYPE')
  expect(json?.field).toBe('string')
})

test('should throw a FORMAT error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/schema/format',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { format: 'a' },
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe(true)
  expect(json?.code).toBe('FORMAT')
  expect(json?.field).toBe('format')
})

test('should throw a PATTERN error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/schema/pattern',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { pattern: 'a' },
  })
  const json = response.json()

  expect(response.statusCode).toBe(400)
  expect(json?.error).toBe(true)
  expect(json?.code).toBe('PATTERN')
  expect(json?.field).toBe('pattern')
})

test('should throw a NOT_FOUND error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/not-found',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('NOT_FOUND')
  expect(json.field).toBe('Test')
})

test('should throw a BAD_REQUEST error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/bad-request',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('BAD_REQUEST')
  expect(json.field).toBe('Test')
})

test('should throw a FORBIDDEN error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/forbidden',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('FORBIDDEN')
  expect(json.field).toBe('Test')
})

test('should throw an UNAUTHORIZED error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/unauthorized',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('UNAUTHORIZED')
  expect(json.field).toBe('Test')
})

test('should throw an INVALID_CREDENTIALS error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/invalid-credentials',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('INVALID_CREDENTIALS')
})

test('should throw a DUPLICATED error', async() => {
  const response = await app.inject({
    method: 'POST',
    url: '/test/duplicated',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {},
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('DUPLICATED')
})
