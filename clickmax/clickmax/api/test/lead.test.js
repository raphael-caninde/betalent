import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import querystring from 'node:querystring'
import Spy from './helpers/spy.js'

let app
let user
let project
let domain
let page

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash, template: false },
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

  page = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      configs: JSON.stringify({
        formRedirectUrl: 'http://',
      }),
    },
  })
  await app.models.Page.query().insert(page).run()

  app.spy.restore().mock()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all leads', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 5,
    useModel: false,
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/leads?page=1&perPage=5',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.leads[0]).toBeDefined()
  expect(json.leads[1]).toBeDefined()
  expect(json.leads[2]).toBeDefined()
  expect(json.leads[3]).toBeDefined()
  expect(json.leads[4]).toBeDefined()
})

test('should limit list of leads', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 10,
    useModel: false,
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 5 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/leads?page=1&perPage=5',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.leads[5]).toBeUndefined()
})

test('should inform limit of leads reached', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 10,
    useModel: false,
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 5 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/leads/limit',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('PLAN_EXCEEDED')
  expect(json.reason).toBe('leads')
  expect(json.value).toBe('5')
})

test('should list all leads w/ filter and order', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 5,
    useModel: false,
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  const filters = `?projectId=${project.id}&page=1&perPage=20&column=email,created_at`

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/leads${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.leads[0]).toBeDefined()
  expect(json.leads[1]).toBeDefined()
  expect(json.leads[2]).toBeDefined()
  expect(json.leads[3]).toBeDefined()
  expect(json.leads[4]).toBeDefined()
})

test('should count all lead filters', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 5,
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/leads/filters',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.project[0].key).toBeNull()
})

test('should count all lead filters w/ projectId', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 5,
    useModel: false,
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  const filters = `?projectId=${project.id}`

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/leads/filters${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.project[0].key).toBe(project.id)
})

test('should return leads csv', async() => {
  const leadPayload = app.factories.Lead.createMany({
    length: 5,
    useModel: false,
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })
  await app.models.Lead.query().insertMany(leadPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/leads/csv',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  expect(response.statusCode).toBe(200)
})

test('should not return leads csv if no leads', async() => {
  app.spy.session.user = user

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { leads: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const response = await app.inject({
    method: 'GET',
    url: '/api/leads/csv',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  expect(response.statusCode).toBe(200)
})

test('should add a lead', async() => {
  const leadPayload = app.factories.Lead.create({
    data: {
      page_id: page.id,
      owner_id: user.id,
    },
  })

  const formData = querystring.stringify(leadPayload)

  const response = await app.inject({
    method: 'POST',
    url: `/api/externals/leads/${page.id}?keyTest=1&key-test=test123`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  })

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: project.ownerId,
      trigger: 'LEAD_CREATED',
      body: {
        pageId: page.id,
        pageUrl: `${domain.name}/${page.slug}`,
        fullname: leadPayload.fullName || leadPayload.name,
        email: leadPayload.email,
        telephone: leadPayload.phone || leadPayload.telephone,
      },
    },
    {
      attempts: 1,
    })
  expect(response.statusCode).toBe(302)
})
