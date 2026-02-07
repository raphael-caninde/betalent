import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'
import { randomUUID } from 'node:crypto'

let app
let user

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  user = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
  })
  await app.models.User.query().insert(user).run()

  app.spy.restore().mock()
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all packs', async() => {
  const packPayload = app.factories.Pack.createMany({
    length: 4,
    useModel: false,
    data: [
      {
        name: 'Pack 1',
        pages: [randomUUID(), randomUUID()],
        funnels: [randomUUID(), randomUUID()],
        cloakers: [randomUUID(), randomUUID()],
        assets: [randomUUID(), randomUUID()],
        flows: [randomUUID(), randomUUID()],
      },
      {
        name: 'Pack 2',
        pages: [randomUUID(), randomUUID()],
        funnels: [randomUUID(), randomUUID()],
        cloakers: [randomUUID(), randomUUID()],
        assets: [randomUUID(), randomUUID()],
        flows: [randomUUID(), randomUUID()],
      },
      {
        name: 'Pack 3',
        pages: [randomUUID(), randomUUID()],
        funnels: [randomUUID(), randomUUID()],
        cloakers: [randomUUID(), randomUUID()],
        assets: [randomUUID(), randomUUID()],
        flows: [randomUUID(), randomUUID()],
      },
      {
        name: 'Pack 4',
        pages: [randomUUID(), randomUUID()],
        funnels: [randomUUID(), randomUUID()],
        cloakers: [randomUUID(), randomUUID()],
        assets: [randomUUID(), randomUUID()],
        flows: [randomUUID(), randomUUID()],
      },
    ],
  })

  await app.models.Pack.query().insertMany(packPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/packs/?page=1&perPage=10',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.length).toEqual(4)
})
