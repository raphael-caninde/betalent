import { test, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { getServer } from '../index.js'
import Spy from './helpers/spy.js'
import { randomUUID } from 'node:crypto'

let app
let features

const currentDate = new Date()
const oneHourAgo = new Date(currentDate)
const nextYear = new Date(currentDate)
oneHourAgo.setHours(currentDate.getHours() - 1)
nextYear.setFullYear(currentDate.getFullYear() + 1)

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
  await app.listen()

  features = [{
    id: `feature_id_${randomUUID()}`,
    itens: {
      pages: 80,
      funnels: 10,
      domains: 5,
      webhooks: 5,
    },
  }, {
    id: `feature_id_${randomUUID()}`,
    itens: {
      pages: 8,
      funnels: 1,
      domains: 2,
      webhooks: 5,
      mifge: true,
    },
  }]

  await new app.Query({ tableName: 'Features' })
    .insertMany(features)
    .run()
})

beforeEach(async() => {
  app.spy.restore().mock()
})

afterAll(async() => {
  await app.close()
})

test('should get user access authorization', async() => {
  const currentDate = new Date()
  const oneHourAgo = new Date(currentDate)
  oneHourAgo.setHours(currentDate.getHours() - 1)

  const response = await app.inject(
    {
      method: 'GET',
      url: `/api/owners/${randomUUID()}/access`,
      headers: {
        'cm-account-token': env.CLICKMAX_ACCOUNTS_TOKEN,
      },
    },
  )
  const json = response.json()

  expect(response.statusCode).toBe(200)
  expect(json.access).toBeTruthy()
})
