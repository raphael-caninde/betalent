import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { getServer } from '../index.js'

let app
let port
let base
let spyQuery
let spyQueryInsert
let spyQueryUpdate

beforeAll(async() => {
  app = await getServer()
  await app.listen()
  port = app.server.address().port
  base = path => `http://localhost:${port}/api${path}`
})

beforeEach(async() => {
  spyQuery?.mockRestore()
  spyQueryInsert?.mockRestore()
  spyQueryUpdate?.mockRestore()

  spyQuery = vi.spyOn(app.Query.prototype, 'run')
  spyQueryInsert = vi.spyOn(app.Query.prototype, 'insert')
  spyQueryUpdate = vi.spyOn(app.Query.prototype, 'update')
})

afterAll(async() => {
  await app.close()
  spyQuery.mockRestore()
  spyQueryInsert.mockRestore()
  spyQueryUpdate.mockRestore()
})

test('should create an incoming', async() => {
  spyQuery.mockReturnValue([])

  const payload = {
    ownerId: 'owner_id',
    name: 'name',
    platform: 'hotmart',
    active: true,
    token: '123',
  }

  const response = await fetch(base(`/owners/${payload.ownerId}/incomings`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
    },
    body: JSON.stringify(payload),
  })

  expect(response.status).toBe(201)
  expect(spyQueryInsert).toBeCalledWith({
    id: expect.anything(),
    api_tokens: expect.anything(),
    owner_id: payload.ownerId,
    name: payload.name,
    slug: expect.anything(),
    platform: payload.platform,
    active: payload.active,
    token: payload.token,
  })
})

test('should return an incoming', async() => {
  spyQuery
    .mockReturnValue([])
    .mockReturnValueOnce([{ name: 'name' }])
    .mockReturnValueOnce([
      { status: 'COMPLETED', count: 1 },
      { status: 'PROCESSING', count: 1 },
    ])
    .mockReturnValueOnce([
      {
        id: 'id1',
        date: new Date(),
        status: 'COMPLETED',
        body: { a: 1 },
        headers: { b: 2 },
      },
      {
        id: 'id2',
        date: new Date(),
        status: 'PROCESSING',
        body: { a: 1 },
        headers: { b: 2 },
      },
    ])

  const response = await fetch(base('/owners/owner_id/incomings/incomingId'), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
    },
  })

  const json = await response.json()

  expect(response.status).toBe(200)
  expect(json).toStrictEqual({
    meta: { countItens: 2, countPages: 1, perPage: 10 },
    data: {
      name: 'name',
      records: [
        {
          id: 'id1',
          date: expect.anything(),
          status: 'COMPLETED',
          body: { a: 1 },
          headers: { b: 2 },
        },
        {
          id: 'id2',
          date: expect.anything(),
          status: 'PROCESSING',
          body: { a: 1 },
          headers: { b: 2 },
        },
      ],
      all: 2,
      completed: 1,
      processing: 1,
      failed: 0,
      delayed: 0,
    },
  })
})

test('should update an incoming', async() => {
  spyQuery.mockReturnValue([])

  const payload = {
    ownerId: 'owner_id',
    active: true,
  }

  const response = await fetch(base(`/owners/${payload.ownerId}/incomings/incomingId`), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
    },
    body: JSON.stringify(payload),
  })

  expect(response.status).toBe(201)
  expect(spyQueryUpdate).toBeCalledWith({
    active: payload.active,
  })
})

test('should delete an incoming', async() => {
  spyQuery.mockReturnValue([])

  const payload = {
    ownerId: 'owner_id',
  }

  const response = await fetch(base(`/owners/${payload.ownerId}/incomings/incomingId`), {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
    },
    body: JSON.stringify(payload),
  })

  expect(response.status).toBe(201)
  expect(spyQueryUpdate).toBeCalledWith({
    deleted_at: expect.anything(),
  })
})
