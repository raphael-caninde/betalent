import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { getServer } from '../index.js'

let app
let port
let base
let spyQuery

beforeAll(async() => {
  app = await getServer()
  await app.listen()
  port = app.server.address().port
  base = path => `http://localhost:${port}/api${path}`
})

beforeEach(async() => {
  spyQuery?.mockRestore()

  spyQuery = vi.spyOn(app.Query.prototype, 'run')
})

afterAll(async() => {
  await app.close()
  spyQuery.mockRestore()
})

test('should return 401', async() => {
  const response = await fetch(base('/owners/owner_id/webhooks'), {
    headers: {
      'Content-Type': 'application/json',
    },
  })

  expect(response.status).toBe(401)
})

test('should list all webhooks', async() => {
  spyQuery
    .mockReturnValue([])
    .mockReturnValueOnce([
      { active: true, count: 1 },
      { active: false, count: 1 },
    ])
    .mockReturnValueOnce([
      {
        id: '67e171f7-f155-462f-8cbc-455b16209a90',
        name: 'name',
        type: 'in',
        platform: 'hotmart',
        active: false,
        created_at: new Date(),
        totalOut: 0,
        totalIn: 0,
      },
      {
        id: '864444e3-439d-4935-a7b2-5016256fac08',
        name: 'name',
        type: 'in',
        platform: 'hotmart',
        active: true,
        created_at: new Date(),
        totalOut: 0,
        totalIn: 0,
      },
      {
        id: '864444e3-439d-4935-a7b2-5016256fac08',
        name: 'name',
        type: 'in',
        platform: 'ticto',
        active: true,
        created_at: new Date(),
        totalOut: 0,
        totalIn: 0,
      },
      {
        id: '67e171f7-f155-462f-8cbc-455b16209a91',
        name: 'name',
        type: 'out',
        platform: 'hotmart',
        active: false,
        created_at: new Date(),
        totalOut: 0,
        totalIn: 0,
      },
    ])

  const perPage = 100

  const filters = `?page=1&perPage=${perPage}&
      column=created_at&order=DESC&
      type=in&platform=hotmart&status=true`

  const response = await fetch(base(`/owners/owner_id/webhooks${filters}`), {
    headers: {
      'Content-Type': 'application/json',
      'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
    },
  })

  const json = await response.json()

  expect(response.status).toBe(200)
  expect(json.meta.countPages).toBe(1)
  expect(json.meta.countItens).toBe(2)
  expect(json.data.totalWebhooks).toBe(2)
  expect(json.data.activeWebhooks).toBe(1)
  expect(json.data.inactiveWebhooks).toBe(1)
  expect(json.data.webhooks).toHaveLength(4)
})
