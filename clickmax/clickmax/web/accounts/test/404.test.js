import { test, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { getServer } from '../index.js'
import Spy from './helpers/spy.js'

let app

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
  await app.listen()
})

beforeEach(async() => {
  app.spy.restore().mock()
})

afterAll(async() => {
  await app.close()
})

test('should return not found', async() => {
  const response = await app.inject({
    url: '/slug',
    redirect: 'manual',
    headers: {
      'sec-fetch-dest': 'document',
    },
  })

  expect(response.statusCode).toBe(404)
})
