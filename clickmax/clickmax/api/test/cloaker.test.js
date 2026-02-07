import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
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
      features: { cloakers: 'basic' },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all cloakers', async() => {
  const cloakerPayload = app.factories.Cloaker.createMany({
    length: 25,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Cloaker.query().insertMany(cloakerPayload).run()

  const perPage = 10
  const status = true

  const filters = `?page=1&perPage=${perPage}&column=created_at&order=ASC&status=${status}`

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/cloakers${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.length).toBeLessThanOrEqual(perPage)
})

test('should count all cloaker filters', async() => {
  const cloakerPayload = app.factories.Cloaker.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      active: true,
    },
  })
  await app.models.Cloaker.query().insertMany(cloakerPayload).run()

  const status = true

  const filters = `?status=${status}`

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/cloakers/filters${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.status[0].key).toBe(Boolean(status))
})

test('should add a cloaker', async() => {
  const cloakerPayload = app.factories.Cloaker.create({
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })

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
    url: `/api/projects/${project.slug}/cloakers`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: cloakerPayload.name,
      domainId: cloakerPayload.domainId,
      route: cloakerPayload.route,
      filters: cloakerPayload.filters,
      neutralPageType: cloakerPayload.neutralPageType,
      adPageType: cloakerPayload.adPageType,
      options: cloakerPayload.options,
      neutralPageUrl: cloakerPayload.neutralPageUrl,
      neutralPageId: pagePayload.id,
      adPageUrl: cloakerPayload.adPageUrl,
      adPageId: pagePayload.id,
    },
  })
  const json = response.json()

  expect(json.cloaker.id).toBeDefined()
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    name: cloakerPayload.name,
    domain_id: cloakerPayload.domainId,
    project_id: cloakerPayload.projectId,
    route: cloakerPayload.route,
    filters: JSON.stringify(cloakerPayload.filters),
    active: true,
    neutral_page_type: cloakerPayload.neutralPageType,
    ad_page_type: cloakerPayload.adPageType,
    options: JSON.stringify(cloakerPayload.options),
    neutral_page_url: cloakerPayload.neutralPageUrl,
    neutral_page_id: pagePayload.id,
    ad_page_url: cloakerPayload.adPageUrl,
    ad_page_id: pagePayload.id,
  })
})

test('should duplicate a cloaker', async() => {
  const cloakerPayload = app.factories.Cloaker.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Cloaker.query().insert(cloakerPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/cloakers/${cloakerPayload.route}/duplicate`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.cloakerCopy.id).toBeDefined()
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    name: cloakerPayload.name,
    domain_id: cloakerPayload.domain_id,
    project_id: cloakerPayload.project_id,
    route: cloakerPayload.route,
    active: cloakerPayload.active,
    filters: cloakerPayload.filters,
    neutral_page_type: cloakerPayload.neutral_page_type,
    ad_page_type: cloakerPayload.ad_page_type,
    options: cloakerPayload.options,
    neutral_page_url: cloakerPayload.neutral_page_url,
    neutral_page_id: cloakerPayload.neutral_page_id,
    ad_page_url: cloakerPayload.ad_page_url,
    ad_page_id: cloakerPayload.ad_page_id,
  })
})

test('should return a cloaker by route', async() => {
  const cloakerPayload = app.factories.Cloaker.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Cloaker.query().insert(cloakerPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/cloakers/${cloakerPayload.route}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: cloakerPayload,
  })
  const json = response.json()

  expect(json.cloaker.id).toBeDefined()
  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    name: cloakerPayload.name,
    domain_id: cloakerPayload.domain_id,
    project_id: cloakerPayload.project_id,
    route: cloakerPayload.route,
    active: cloakerPayload.active,
    filters: cloakerPayload.filters,
    neutral_page_type: cloakerPayload.neutral_page_type,
    ad_page_type: cloakerPayload.ad_page_type,
    options: cloakerPayload.options,
    neutral_page_url: cloakerPayload.neutral_page_url,
    neutral_page_id: cloakerPayload.neutral_page_id,
    ad_page_url: cloakerPayload.ad_page_url,
    ad_page_id: cloakerPayload.ad_page_id,
  })
})

test('should update an active cloaker by route', async() => {
  const neutralPage = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(neutralPage).run()

  const adPage = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(adPage).run()

  const [originalCloaker, newCloaker] = app.factories.Cloaker.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: true,
    },
  })
  await app.models.Cloaker.query().insert(originalCloaker).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${project.slug}/cloakers/${originalCloaker.route}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      name: newCloaker.name,
      route: newCloaker.route,
      active: newCloaker.active,
      filters: JSON.parse(newCloaker.filters),
      neutralPageType: newCloaker.neutral_page_type,
      neutralPageUrl: newCloaker.neutral_page_url,
      neutralPageId: neutralPage.id,
      adPageType: newCloaker.ad_page_type,
      adPageUrl: newCloaker.ad_page_url,
      adPageId: adPage.id,
      options: JSON.parse(newCloaker.options),
    },
  })

  const json = response.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    pagePath: originalCloaker.route,
  })

  expect(app.spy.query.update).toBeCalledWith({
    name: json.cloaker.name,
    domain_id: newCloaker.domain_id,
    route: newCloaker.route,
    active: newCloaker.active,
    filters: newCloaker.filters,
    neutral_page_type: newCloaker.neutral_page_type,
    ad_page_type: newCloaker.ad_page_type,
    options: newCloaker.options,
    neutral_page_url: newCloaker.neutral_page_url,
    neutral_page_id: neutralPage.id,
    ad_page_url: newCloaker.ad_page_url,
    ad_page_id: adPage.id,
  })
})

test('should update an inactive cloaker by route', async() => {
  const neutralPage = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(neutralPage).run()

  const adPage = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(adPage).run()

  const [originalCloaker, newCloaker] = app.factories.Cloaker.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: false,
    },
  })
  await app.models.Cloaker.query().insert(originalCloaker).run()

  app.spy.session.user = user
  await app.inject({
    method: 'PUT',
    url: `/api/projects/${project.slug}/cloakers/${originalCloaker.route}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      name: newCloaker.name,
      route: newCloaker.route,
      active: newCloaker.active,
      filters: JSON.parse(newCloaker.filters),
      neutralPageType: newCloaker.neutral_page_type,
      neutralPageUrl: newCloaker.neutral_page_url,
      neutralPageId: neutralPage.id,
      adPageType: newCloaker.ad_page_type,
      adPageUrl: newCloaker.ad_page_url,
      adPageId: adPage.id,
      options: JSON.parse(newCloaker.options),
    },
  })

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    pagePath: originalCloaker.route,
  })

  expect(app.spy.query.update).toBeCalledWith({
    name: newCloaker.name,
    domain_id: newCloaker.domain_id,
    route: newCloaker.route,
    active: newCloaker.active,
    filters: newCloaker.filters,
    neutral_page_type: newCloaker.neutral_page_type,
    ad_page_type: newCloaker.ad_page_type,
    options: newCloaker.options,
    neutral_page_url: newCloaker.neutral_page_url,
    neutral_page_id: neutralPage.id,
    ad_page_url: newCloaker.ad_page_url,
    ad_page_id: adPage.id,
  })
})

test('should delete a cloaker by route', async() => {
  const cloakerPayload = app.factories.Cloaker.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Cloaker.query().insert(cloakerPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/projects/${project.slug}/cloakers/${cloakerPayload.route}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    pagePath: cloakerPayload.route,
  })

  const [cloaker] = await app.models.Cloaker.query()
    .where('id', cloakerPayload.id)
    .fetch()
    .run()

  expect(json.ok).toBe(true)
  expect(cloaker).toBe(undefined)
})
