import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'
import { pagePublishConfig } from '@clickmax/config'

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
      origin: 'clickmax',
    },
  })
  await app.models.Domain.query().insert(domain).run()

  app.spy.restore().mock()
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all domains', async() => {
  const domainPayload = app.factories.Domain.createMany({
    length: 25,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  const perPage = 5

  const filters = `?page=1&perPage=${perPage}&column=name,created_at&order=ASC&projectId=${project.id}&origin=clickmax&status=connected,disconnected`

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/domains${filters}`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.data.length).toBeLessThanOrEqual(perPage)
})

test('should count all domain filters', async() => {
  const domainPayload = app.factories.Domain.createMany({
    length: 25,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  const origin = 'clickmax'
  const status = 'connected'

  const filters = `?projectId=${project.id}&origin=${origin}&status=${status}`

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/domains/filters${filters}`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.data.origin[0].key).toBe(origin)
  expect(json.data.project[0].key).toBe(project.id)
  expect(json.data.status[0].key).toBe(status)
})

test('should add a domain', async() => {
  const domainPayload = app.factories.Domain.create({
    data: {
      owner_id: user.id,
    },
  })

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/domains',
    headers: {
      'Content-Type': 'application/json',
    },
    body: domainPayload,
  })
  const json = response.json()

  expect(json.domain.id).toBeDefined()

  expect(app.spy.queues.add.domain).toBeCalledWith(
    'propagated', {
      domainId: json.domain.id,
      domainName: domainPayload.name,
    }, {
      attempts: 13,
      backoff: {
        type: 'exponential',
        delay: 60000,
      },
    })

  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    name: domainPayload.name,
    options: JSON.stringify({
      hasMetaFacebook: false,
      hasMetaGoogleAnalytics: false,
      hasMetaGoogleAds: false,
      hasMetaPinterest: false,
      hasMetaTaboola: false,
      hasMetaTiktok: false,
      hasMetaTwitter: false,
    }),
    origin: 'external',
    owner_id: domainPayload.ownerId,
    project_id: domainPayload.projectId,
    page_id: undefined,
    status: 'connecting',
  })
})

test('should add a domain for first access', async() => {
  const domainPayload = app.factories.Domain.create({
    data: {
      owner_id: user.id,
    },
  })

  const firstProject = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null },
    },
  })
  await app.models.Project.query().insert(firstProject).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = { ...user, firstProject: firstProject.id }
  const response = await app.inject({
    method: 'POST',
    url: '/api/domains',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: domainPayload.name,
      setup: true,
      projectSlug: firstProject.slug,
    },
  })
  const json = response.json()

  expect(json.domain.id).toBeDefined()

  expect(app.spy.queues.add.domain).toBeCalledWith(
    'propagated', {
      domainId: json.domain.id,
      domainName: domainPayload.name,
    }, {
      attempts: 13,
      backoff: {
        type: 'exponential',
        delay: 60000,
      },
    })

  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    name: domainPayload.name,
    options: JSON.stringify({
      hasMetaFacebook: false,
      hasMetaGoogleAnalytics: false,
      hasMetaGoogleAds: false,
      hasMetaPinterest: false,
      hasMetaTaboola: false,
      hasMetaTiktok: false,
      hasMetaTwitter: false,
    }),
    origin: 'external',
    owner_id: domainPayload.ownerId,
    project_id: firstProject.id,
    page_id: undefined,
    status: 'connecting',
  })
})

test('should add a domain and not use for first access', async() => {
  const domainPayload = app.factories.Domain.create({
    data: {
      owner_id: user.id,
    },
  })

  const firstProject = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: true, funnelId: null },
    },
  })
  await app.models.Project.query().insert(firstProject).run()

  const firstDomainPayload = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: firstProject.id,
      status: 'connected',
      origin: 'external',
    },
  })
  await app.models.Domain.query().insert(firstDomainPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = { ...user, firstProject: firstProject.id }
  const response = await app.inject({
    method: 'POST',
    url: '/api/domains',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: domainPayload.name,
      setup: true,
      projectSlug: firstProject.slug,
    },
  })
  const json = response.json()

  expect(json.domain.id).toBeDefined()

  expect(app.spy.queues.add.domain).toBeCalledWith(
    'propagated', {
      domainId: json.domain.id,
      domainName: domainPayload.name,
    }, {
      attempts: 13,
      backoff: {
        type: 'exponential',
        delay: 60000,
      },
    })

  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    name: domainPayload.name,
    options: JSON.stringify({
      hasMetaFacebook: false,
      hasMetaGoogleAnalytics: false,
      hasMetaGoogleAds: false,
      hasMetaPinterest: false,
      hasMetaTaboola: false,
      hasMetaTiktok: false,
      hasMetaTwitter: false,
    }),
    origin: 'external',
    owner_id: domainPayload.ownerId,
    project_id: null,
    page_id: undefined,
    status: 'connecting',
  })
})

test('should not add a subdomain because of plan exceeded', async() => {
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 5 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const domainPayload = app.factories.Domain.createMany({
    length: 5,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'external',
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  const newDomainPayload = app.factories.Domain.create({
    data: {
      owner_id: user.id,
      origin: 'external',
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/domains/resellersubdomain',
    headers: {
      'Content-Type': 'application/json',
    },
    body: newDomainPayload,
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('PLAN_EXCEEDED')
  expect(json.reason).toBe('domains')
  expect(json.value).toBe('5')
})

test('should not add a entri domain because of plan exceeded', async() => {
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 5 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const domainPayload = app.factories.Domain.createMany({
    length: 5,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'external',
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  const newDomainPayload = app.factories.Domain.create({
    data: {
      owner_id: user.id,
      origin: 'external',
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/domains/entri',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      subdomain: newDomainPayload.name,
    },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('PLAN_EXCEEDED')
  expect(json.reason).toBe('domains')
  expect(json.value).toBe('5')
})

test('should return a domain by id', async() => {
  const domainPayload = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
    },
  })
  await app.models.Domain.query().insert(domainPayload).run()

  const page = app.factories.Page.create({
    useModel: false,
    data: {
      domain_id: domainPayload.id,
      project_id: project.id,
    },
  })
  await app.models.Page.query().insert(page).run()

  await app.models.Domain.query()
    .where({ id: domainPayload.id })
    .update({ page_id: page.id })
    .run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/domains/${domainPayload.id}`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.domain.name).toBe(domainPayload.name)
  expect(json.domain.id).toBe(domainPayload.id)
  expect(json.domain.status).toBe(domainPayload.status)
  expect(json.domain.origin).toBe(domainPayload.origin)
})

test('should update a domain by id', async() => {
  const [originalDomain, newDomain] = app.factories.Domain.createMany({
    length: 2,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
    },
  })
  await app.models.Domain.query().insert(originalDomain).run()
  await app.models.Domain.query().insert(newDomain).run()

  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: originalDomain.id,
      editor_version: 'v1',
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/domains/${originalDomain.id}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      options: JSON.parse(newDomain.options),
      pageId: pagePayload.id,
      projectId: null,
    },
  })
  const json = response.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    pageId: pagePayload.id,
  })

  expect(app.spy.queues.add.page).toBeCalledWith(
    'publish', {
      projectId: project.id,
      pageId: pagePayload.id,
      pageType: pagePayload.type,
      title: pagePayload.name,
      description: pagePayload.name,
      body: pagePayload.body,
      mainCss: null,
      sectionCss: null,
      headScripts: pagePayload.configs?.headScripts,
      bodyScripts: pagePayload.script,
      editorVersion: 'v1',
      scriptPixel: pagePayload.configs?.scriptPixel,
      scriptGTM: pagePayload.configs?.scriptGTM,
    },
    pagePublishConfig,
  )

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PAGE_EDITED',
      body: {
        oldFields: {
          name: pagePayload.name,
          slug: pagePayload.slug,
          pageUrl: `${originalDomain.name}/${pagePayload.slug}`,
          type: pagePayload.type,
        },
        newFields: {
          name: pagePayload.name,
          slug: pagePayload.slug,
          pageUrl: `${domain.name}/${pagePayload.slug}`,
          type: pagePayload.type,
        },
      },
    },
    {
      attempts: 1,
    })

  expect(json.domain.id).toBeDefined()
  expect(app.spy.query.update).toBeCalledWith({
    options: expect.anything(),
    project_id: undefined,
    page_id: pagePayload.id,
  })
})

test('should disconnect a domain by id', async() => {
  const domainClickmaxPayload = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'clickmax',
    },
  })
  await app.models.Domain.query().insert(domainClickmaxPayload).run()

  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domainClickmaxPayload.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  const cloakerPayload = app.factories.Cloaker.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domainClickmaxPayload.id,
    },
  })
  await app.models.Cloaker.query().insert(cloakerPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/domains/${domainClickmaxPayload.id}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('FORBIDDEN')
})

test('should disconnect a external domain by id', async() => {
  const domainExternalPayload = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'external',
    },
  })
  await app.models.Domain.query().insert(domainExternalPayload).run()

  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domainExternalPayload.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  const cloakerPayload = app.factories.Cloaker.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domainExternalPayload.id,
    },
  })
  await app.models.Cloaker.query().insert(cloakerPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/domains/${domainExternalPayload.id}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  const [domain] = await app.models.Domain.query()
    .where('id', domainExternalPayload.id)
    .fetch()
    .run()

  expect(json.ok).toBe(true)
  expect(domain.status).toBe('disconnected')
})

test('should connect a domain', async() => {
  const domainPayload = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      status: 'disconnected',
    },
  })
  await app.models.Domain.query().insert(domainPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/domains/${domainPayload.id}/connect`,
    headers: {
    },
  })
  const json = response.json()

  const [domain] = await app.models.Domain.query()
    .where('id', domainPayload.id)
    .fetch()
    .run()

  expect(app.spy.queues.add.domain).toBeCalledWith(
    'propagated',
    {
      domainId: domain.id,
      domainName: domain.name,
    },
    {
      attempts: 2,
      backoff: 1000,
    })

  expect(json.ok).toBe(true)
  expect(domain.name).toBe(domainPayload.name)
  expect(domain.id).toBeDefined()
  expect(domain.status).toBe('connecting')
  expect(domain.origin).toBeDefined()
})

test('should delete a domain by id', async() => {
  const domainPayload = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      status: 'disconnected',
    },
  })
  await app.models.Domain.query().insert(domainPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { domains: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  app.spy.session.user = user
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/domains/${domainPayload.id}/exclude`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  const [domain] = await app.models.Domain.query()
    .where('id', domainPayload.id)
    .fetch()
    .run()

  expect(json.ok).toBe(true)
  expect(domain).toBe(undefined)
})
