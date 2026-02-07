import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'

let app
let user
let project
let domain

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

  domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should not accept duplicated slug', async() => {
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/validate/slug',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      slug: pagePayload.slug,
    },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('UNIQUE_CONSTRAINT_FAILED')
  expect(json.field).toBe('slug')
})

test('should not accept duplicated slug on edition', async() => {
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/validate/slug',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      slug: pagePayload.slug,
      originalSlug: pagePayload.slug,
      originalDomainId: domain.id,
    },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
})
