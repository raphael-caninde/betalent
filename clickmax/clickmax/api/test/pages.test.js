import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'
import { pagePublishConfig } from '@clickmax/config'
import { randomUUID } from 'node:crypto'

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
    data: {
      password: app.defaultPasswordHash,
      template: false,
    },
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
      features: { pages: 50 },
      expireAt: new Date(new Date().setMonth(new Date().getMonth() + 1)),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all pages', async() => {
  const funnels = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Funnel.query().insertMany(funnels).run()

  const pagePayload = app.factories.Page.createMany({
    length: 6,
    useModel: false,
    data: [
      {
        project_id: project.id,
        domain_id: domain.id,
        funnel_id: funnels[0].id,
      },
      {
        project_id: project.id,
        domain_id: domain.id,
        funnel_id: funnels[1].id,
      },
      {
        project_id: project.id,
        domain_id: domain.id,
        funnel_id: funnels[0].id,
      },
      {
        project_id: project.id,
        domain_id: domain.id,
        funnel_id: funnels[1].id,
      },
      {
        project_id: project.id,
        domain_id: domain.id,
        funnel_id: funnels[0].id,
      },
      {
        project_id: project.id,
        domain_id: domain.id,
        funnel_id: funnels[1].id,
      },
    ],
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const type = 'Presell,Upsell,Captura,Vendas,Downsell,Advertorial,Obrigado,Quiz'
  const perPage = 5

  const filters = `?page=1&perPage=${perPage}&type=${type}&funnelId=${funnels[0].id}`

  await app.clickhouse.insert({
    table: 'PageViews',
    values: {
      owner_id: user.id,
      project_id: project.id,
      domain_id: domain.id,
      page_id: pagePayload[0].id,
      visitor_id: randomUUID(),
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
    },
    format: 'JSON',
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.length).toEqual(3)
  expect(json.data.find(({ id }) => id === pagePayload[0].id).uniqueViews).toBe(1)
})

test('should count all page filters', async() => {
  const pagePayload = app.factories.Page.createMany({
    length: 6,
    useModel: false,
    data: {
      project_id: project.id,
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const funnels = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Funnel.query().insertMany(funnels).run()

  const funnelNodePayload = []
  for (let index = 0; index < pagePayload.length; index++) {
    funnelNodePayload.push(app.factories.FunnelNode.create({
      length: 1,
      useModel: false,
      data: {
        funnel_id: funnels[index % 2].id,
        page_id: pagePayload[index].id,
      },
    }))
  }
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  const type = 'Presell,Upsell,Captura,Vendas,Downsell,Advertorial,Obrigado,Quiz'

  const filters = `?type=${type}&funnelId=${funnels[0].id}`

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/filters${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(type.split(',')).toContain(json.data.type[0].key)
  expect(json.data.funnel[0].count).toBeLessThanOrEqual(3)
  expect(json.data.funnel[0].key).toBe(funnels[0].id)
})

test('should list template user pages without funnel pages', async() => {
  const user = app.factories.User.create({
    useModel: false,
    data: {
      password: app.defaultPasswordHash,
      template: true,
    },
  })
  await app.models.User.query().insert(user).run()

  const project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(project).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const pagePayload = app.factories.Page.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const funnel = app.factories.Funnel.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Funnel.query().insert(funnel).run()

  const funnelNodePayload = []
  for (let index = 0; index < pagePayload.length - 2; index++) {
    funnelNodePayload.push(app.factories.FunnelNode.create({
      length: 1,
      useModel: false,
      data: {
        funnel_id: funnel.id,
        page_id: pagePayload[index].id,
      },
    }))
  }
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages?page=1&perPage=5`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.length).toBe(2)
})

test('should list all template pages', async() => {
  const templateUser = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(templateUser).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: templateUser.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const pagePayload = app.factories.Page.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      template: true,
      type: 'Captura',
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/pages/templates?page=1&perPage=5&type=Captura',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.pages.length).toBeLessThanOrEqual(pagePayload.length)
})

test('should add a page', async() => {
  const pagePayload = app.factories.Page.create({
    data: {
      domain_id: domain.id,
      project_id: project.id,
      configs: {
        formRedirectUrl: 'http://localhost:3000',
      },
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/pages`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: pagePayload,
  })
  const json = response.json()

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PAGE_CREATED',
      body: {
        name: pagePayload.name,
        slug: pagePayload.slug,
        pageUrl: `${domain.name}/${pagePayload.slug}`,
        type: pagePayload.type,
      },
    },
    {
      attempts: 1,
    })

  expect(app.spy.query.insert).toBeCalledWith({
    id: json.page.id,
    name: pagePayload.name,
    type: pagePayload.type,
    slug: pagePayload.slug,
    project_id: project.id,
    domain_id: domain.id,
    original_id: undefined,
    script: undefined,
    seo_description: null,
    seo_name: null,
    description: pagePayload.description,
    template: false,
    configs: JSON.stringify(pagePayload.configs),
    shared_info: {},
    editor_version: 'v2',
  })
})

test('should not add a page because of plan exceeded', async() => {
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { pages: 5 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const pagePayload = app.factories.Page.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const newPagePayload = app.factories.Page.create({
    data: {
      domain_id: domain.id,
      project_id: project.id,
      configs: {
        formRedirectUrl: 'http://localhost:3000',
      },
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/pages`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: newPagePayload,
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('PLAN_EXCEEDED')
  expect(json.reason).toBe('pages')
  expect(json.value).toBe('5')
})

test('should add a page by template', async() => {
  const templatePage = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      template: true,
      body: 'body example',
    },
  })
  const pagePayload = app.factories.Page.create({
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(templatePage).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/pages`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      ...pagePayload,
      templateId: templatePage.id,
    },
  })
  const json = response.json()

  expect(app.spy.query.insert).toBeCalledWith({
    id: json.page.id,
    name: pagePayload.name,
    type: pagePayload.type,
    slug: pagePayload.slug,
    project_id: project.id,
    domain_id: domain.id,
    original_id: templatePage.id,
    script: undefined,
    main_css: null,
    body: templatePage.body,
    section_css: null,
    seo_description: null,
    seo_name: null,
    description: pagePayload.description,
    template: false,
    configs: JSON.stringify({}),
    editor_version: 'v2',
    shared_info: {
      originalOwnerName: `${user.first_name} ${user.last_name}`,
    },
  })
})

test('should return a page by slug', async() => {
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
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: pagePayload,
  })
  const json = response.json()

  expect(json.page.name).toBe(pagePayload.name)
  expect(json.page.id).toBe(pagePayload.id)
  expect(json.page.slug).toBe(pagePayload.slug)
})

test('should return a page by id', async() => {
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
    method: 'GET',
    url: `/api/pages/${pagePayload.id}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: pagePayload,
  })
  const json = response.json()

  expect(json.page.name).toBe(pagePayload.name)
  expect(json.page.id).toBe(pagePayload.id)
  expect(json.page.slug).toBe(pagePayload.slug)
})

test('should duplicate a page', async() => {
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  app.spy.session.user = user
  app.spy.utils.createUniqueSlug.mockReturnValueOnce('this-is-a-slug-21325-54-545454-45454-444')

  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}/duplicate`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(app.spy.utils.createUniqueSlug).toBeCalled()

  expect(app.spy.query.insert).toBeCalledWith({
    id: json.pageCopy.id,
    name: expect.anything(),
    type: pagePayload.type,
    slug: expect.anything(),
    project_id: project.id,
    domain_id: domain.id,
    main_css: null,
    body: pagePayload.body,
    section_css: null,
    seo_description: null,
    seo_name: pagePayload.seo_name,
    description: pagePayload.description,
    template: pagePayload.template,
    editor_version: 'v2',
    configs: JSON.stringify({}),
  })
  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PAGE_CREATED',
      body: {
        name: expect.anything(),
        slug: expect.anything(),
        pageUrl: expect.anything(),
        type: pagePayload.type,
      },
    },
    {
      attempts: 1,
    })
})

test('should update a page by slug', async() => {
  const [originalPage, newPage] = app.factories.Page.createMany({
    length: 2,
    useModel: false,
    data: [{
      project_id: project.id,
      domain_id: domain.id,
      configs: {
        formRedirectUrl: 'http://localhost:3000',
      },
      editor_version: 'v1',
    },
    {
      project_id: project.id,
      domain_id: domain.id,
      configs: {
        formRedirectUrl: 'http://localhost:9999',
      },
      editor_version: 'v1',
    }],
  })
  await app.models.Page.query().insert(originalPage).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${project.slug}/pages/${originalPage.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      name: newPage.name,
      type: newPage.type,
      description: newPage.description,
      body: newPage.body,
      slug: newPage.slug,
      script: newPage.script,
      seoName: newPage.seo_name,
      seoDescription: newPage.seo_description,
      configs: newPage.configs,
    },
  })
  const json = response.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    pageId: originalPage.id,
  })

  expect(app.spy.queues.add.page).toBeCalledWith(
    'publish', {
      projectId: project.id,
      pageId: json.page.id,
      pageType: newPage.type,
      title: newPage.seo_name,
      description: newPage.name,
      body: null,
      mainCss: null,
      sectionCss: null,
      headScripts: newPage.configs?.headScripts,
      bodyScripts: newPage.script,
      scriptPixel: newPage.configs?.scriptPixel,
      scriptGTM: newPage.configs?.scriptGTM,
    },
    pagePublishConfig,
  )
  expect(json.page.id).toBeDefined()
  expect(app.spy.query.update).toBeCalledWith({
    domain_id: domain.id,
    name: newPage.name,
    type: newPage.type,
    description: newPage.description,
    slug: newPage.slug,
    script: newPage.script,
    seo_name: newPage.seo_name,
    seo_description: newPage.seo_description,
    configs: JSON.stringify(newPage.configs),
    template: false,
  })
  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PAGE_EDITED',
      body: {
        oldFields: {
          name: originalPage.name,
          slug: originalPage.slug,
          pageUrl: `${domain.name}/${originalPage.slug}`,
          type: originalPage.type,
        },
        newFields: {
          name: newPage.name,
          slug: newPage.slug,
          pageUrl: `${domain.name}/${newPage.slug}`,
          type: newPage.type,
        },
      },
    },
    {
      attempts: 1,
    })
})

test('should update a page by template', async() => {
  const templatePage = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      template: true,
      body: 'body example',
      main_css: 'main css example',
      section_css: 'section css example',
      editor_version: 'v2',
    },
  })
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })

  await app.models.Page.query().insert(templatePage).run()
  await app.models.Page.query().insert(pagePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}/template`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: templatePage.name,
      description: templatePage.description,
      templateId: templatePage.id,
      slug: pagePayload.slug,
    },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
  expect(app.spy.query.update).toBeCalledWith({
    name: templatePage.name || pagePayload.name,
    slug: pagePayload.slug,
    main_css: templatePage.main_css,
    body: templatePage.body,
    section_css: templatePage.section_css,
    description: templatePage.description || pagePayload.description,
    editor_version: templatePage.editor_version || null,
  })
})

test('should delete a page by slug', async() => {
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
    method: 'DELETE',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    pageId: pagePayload.id,
  })

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PAGE_DELETED',
      body: {
        name: pagePayload.name,
        slug: pagePayload.slug,
        pageUrl: `${domain.name}/${pagePayload.slug}`,
        type: pagePayload.type,
      },
    },
    {
      attempts: 1,
    },
  )

  const [page] = await app.models.Page.query()
    .where('id', pagePayload.id)
    .fetch()
    .run()

  expect(json.ok).toBe(true)
  expect(page).toBe(undefined)
})

test('should verify if can delete a page', async() => {
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  const cloaker = app.factories.Cloaker.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
      neutral_page_id: pagePayload.id,
    },
  })
  await app.models.Cloaker.query().insert(cloaker).run()

  const funnel = app.factories.Funnel.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Funnel.query().insert(funnel).run()

  const funnelNode = app.factories.FunnelNode.create({
    useModel: false,
    data: {
      funnel_id: funnel.id,
      page_id: pagePayload.id,
    },
  })
  await app.models.FunnelNode.query().insert(funnelNode).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: pagePayload,
  })
  const json = response.json()

  expect(json.page.canDelete).toBe(false)
})

test('should not delete a not empty page', async() => {
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const nodePayload = app.factories.FunnelNode.create({
    useModel: false,
    data: {
      funnel_id: funnelPayload.id,
      page_id: pagePayload.id,
    },
  })
  await app.models.FunnelNode.query().insert(nodePayload).run()

  const cloakerPayload = app.factories.Cloaker.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      ad_page_id: pagePayload.id,
      neutral_page_id: pagePayload.id,
    },
  })
  await app.models.Cloaker.query().insert(cloakerPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('FORBIDDEN')

  await app.models.Funnel.query()
    .where({ id: funnelPayload.id })
    .update({ deleted_at: new Date() })
    .run()

  await app.models.Cloaker.query()
    .where({ id: cloakerPayload.id })
    .update({ deleted_at: new Date() })
    .run()

  const successResponse = await app.inject({
    method: 'DELETE',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const successJson = successResponse.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    pageId: pagePayload.id,
  })

  const [page] = await app.models.Page.query()
    .where('id', pagePayload.id)
    .fetch()
    .run()

  expect(successJson.ok).toBe(true)
  expect(page).toBe(undefined)
})

test('should delete a page fav icon by slug', async() => {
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
    method: 'DELETE',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}/fav-image`,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    pageId: pagePayload.id,
  })

  expect(response.statusCode).toBe(200)
})

test('should delete a page social image by slug', async() => {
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
    method: 'DELETE',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}/seo-image`,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  expect(response.statusCode).toBe(200)
})

test('should throw error when slug already in use and false when slug is not being used', async() => {
  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  app.spy.session.user = user
  app.spy.utils.checkDuplicatedSlugs.mockReturnValue({ duplicatedSlugsByProject: 0, duplicatedSlugsByDomain: 0 }).mockRejectedValueOnce(new Error('UNIQUE: : slug'))

  await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${pagePayload.slug}/duplicate`,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  expect(app.spy.utils.createUniqueSlug).toHaveLastReturnedWith(expect.any(String))
  expect(app.spy.utils.checkDuplicatedSlugs).toHaveReturnedWith({ duplicatedSlugsByProject: 0, duplicatedSlugsByDomain: 0 })
  expect(app.spy.utils.checkDuplicatedSlugs).toReturn(new Error('UNIQUE: : slug'))
})

test('should list all pages with funnel', async() => {
  const pages = app.factories.Page.createMany({
    length: 6,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insertMany(pages).run()

  const funnels = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Funnel.query().insertMany(funnels).run()

  const funnelNodePayload = []
  for (let index = 0; index < 4; index++) {
    funnelNodePayload.push(app.factories.FunnelNode.create({
      length: 1,
      useModel: false,
      data: {
        funnel_id: funnels[index % 2].id,
        page_id: pages[index].id,
      },
    }))
  }
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${pages[0].slug}/editorV2`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.pages).toHaveLength(2)
  expect(json.name).toBe(funnels[0].name)
  expect(json.isFunnel).toBe(true)
})

test('should list all pages without funnel', async() => {
  const pages = app.factories.Page.createMany({
    length: 6,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Page.query().insertMany(pages).run()

  const funnel = app.factories.Funnel.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Funnel.query().insert(funnel).run()

  const funnelNodePayload = []
  for (let index = 0; index < pages.length - 3; index++) {
    funnelNodePayload.push(app.factories.FunnelNode.create({
      length: 1,
      useModel: false,
      data: {
        funnel_id: funnel.id,
        page_id: pages[index].id,
      },
    }))
  }
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${pages[3].slug}/editorV2`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.pages).toHaveLength(3)
  expect(json.name).toBeUndefined()
  expect(json.isFunnel).toBe(false)
})
