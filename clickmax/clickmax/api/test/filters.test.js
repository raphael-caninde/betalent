import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'

let app
let user
let project

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(user).run()

  project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(project).run()

  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list domains filter', async() => {
  const domainPayload = app.factories.Domain.createMany({
    length: 5,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      status: 'connected',
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/filters/project/${project.slug}/domains`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.domains.length).toBe(domainPayload.length)
  expect(json.domains[0].id).toBeDefined()
  expect(json.domains[0].name).toBeDefined()
  expect(json.domains[0].createdAt).toBeUndefined()
})

test('should list unused domains filter', async() => {
  const domainPayload = app.factories.Domain.createMany({
    length: 5,
    useModel: false,
    data: {
      owner_id: user.id,
      status: 'connected',
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/filters/domains/unused',
    headers: {
    },
  })
  const json = response.json()

  expect(json.domains.length).toBe(domainPayload.length)
  expect(json.domains[0].id).toBeDefined()
  expect(json.domains[0].name).toBeDefined()
  expect(json.domains[0].createdAt).toBeUndefined()
})

test('should list pages filter', async() => {
  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(project).run()

  const pagePayload = app.factories.Page.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/filters/projects/${project.slug}/pages`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.pages.length).toBe(pagePayload.length)
})
