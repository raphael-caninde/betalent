import { test, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest'
import { getServer } from '../standalone.js'
import slugify from 'slugify'
import { randomUUID } from 'node:crypto'
import Spy from './helpers/spy.js'

let app
let user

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

  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { projects: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all projects', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const pages = app.factories.Page.createMany({
    length: 2,
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Page.query().insertMany(pages).run()

  const cloaker = app.factories.Cloaker.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Cloaker.query().insert(cloaker).run()

  const funnel = app.factories.Funnel.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Funnel.query().insert(funnel).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: '/api/projects',
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json).to.have.property('meta')
  expect(json).to.have.property('data')
  expect(json.data).toHaveLength(1)
})

test('should add a project', async() => {
  const projectPayload = app.factories.Project.create({
    data: {
      owner_id: user.id,
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/projects',
    headers: {
      'Content-Type': 'application/json',
    },
    body: projectPayload,
  })
  const json = response.json()

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PROJECT_CREATED',
      body: {
        name: projectPayload.name,
      },
    },
    {
      attempts: 1,
    })

  expect(app.spy.query.insert).toBeCalledWith({
    id: json.project.id,
    owner_id: user.id,
    name: projectPayload.name,
    slug: expect.anything(),
    setup: JSON.stringify({ confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null }),
  })
})

test('should not add a project because of plan exceeded', async() => {
  const projectsPayload = app.factories.Project.createMany({
    length: 2,
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insertMany(projectsPayload).run()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { projects: 2 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const projectPayload = app.factories.Project.create({
    data: {
      owner_id: user.id,
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/projects',
    headers: {
      'Content-Type': 'application/json',
    },
    body: projectPayload,
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('PLAN_EXCEEDED')
  expect(json.reason).toBe('projects')
  expect(json.value).toBe('2')
})

test('should return an error when create a project with same name for the same user', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/projects',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { name: projectPayload.name },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('UNIQUE_CONSTRAINT_FAILED')
  expect(json.field).toBe('name')
})

test('should retry to add a project when slug already exists', async() => {
  const projectPayload = app.factories.Project.create({
    data: {
      owner_id: user.id,
    },
  })

  const projectId = randomUUID()

  const random = Math.random()
  const suffix = Math.floor(1000 + random * 9000)

  await app.models.Project.query()
    .insert({
      id: projectId,
      owner_id: projectPayload.ownerId,
      name: `${projectPayload.name}-1`,
      slug: slugify(`${projectPayload.name}-${suffix}`, { lower: true }),
    })
    .run()

  vi.spyOn(global.Math, 'random').mockReturnValueOnce(random)

  app.spy.session.user = user
  await app.inject({
    method: 'POST',
    url: '/api/projects',
    headers: {
      'Content-Type': 'application/json',
    },
    body: projectPayload,
  })

  vi.spyOn(global.Math, 'random').mockRestore()

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PROJECT_CREATED',
      body: {
        name: projectPayload.name,
      },
    },
    {
      attempts: 1,
    })

  expect(app.spy.query.insert).toBeCalledWith({
    id: expect.anything(),
    owner_id: user.id,
    name: projectPayload.name,
    slug: expect.anything(),
    setup: JSON.stringify({ confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null }),
  })
})

test('should return a project by slug', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${projectPayload.slug}`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.project.name).toBe(projectPayload.name)
  expect(json.project.id).toBe(projectPayload.id)
  expect(json.project.slug).toBe(projectPayload.slug)
})

test('should return project domains list by slug', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  const domainPayload = app.factories.Domain.createMany({
    length: 5,
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Domain.query().insertMany(domainPayload).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: projectPayload.id,
      domain_id: domainPayload[0].id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: projectPayload.id,
      domain_id: domainPayload[0].id,
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const funnelNodePayload = []
  for (let index = 0; index < pagePayload.length; index++) {
    funnelNodePayload.push(app.factories.FunnelNode.create({
      length: 1,
      useModel: false,
      data: {
        funnel_id: funnelPayload.id,
        page_id: pagePayload[index].id,
      },
    }))
  }
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${projectPayload.slug}/domains`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.domains[0].id).toBeDefined()
  expect(json.domains[0].projectId).toBe(projectPayload.id)
  expect(json.domains[0].ownerId).toBe(user.id)
  expect(json.domains.length).toBe(domainPayload.length)
})

test('should update a project by slug', async() => {
  const [originalProject, newProject] = app.factories.Project.createMany({
    length: 2,
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(originalProject).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${originalProject.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: { name: newProject.name },
  })
  const json = response.json()

  expect(json.project.id).toBeDefined()
  expect(app.spy.query.update).toBeCalledWith({
    name: newProject.name,
  })
  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PROJECT_EDITED',
      body: {
        oldFields: {
          name: originalProject.name,
        },
        newFields: {
          name: newProject.name,
        },
      },
    },
    {
      attempts: 1,
    })
})

test('should update a project w/ course funnel by slug', async() => {
  const [originalProject, newProject] = app.factories.Project.createMany({
    length: 2,
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null },
    },
  })
  await app.models.Project.query().insert(originalProject).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: originalProject.id,
      active: true,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      project_id: originalProject.id,
      configs: { key: 'value' },
    },
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const funnelNodePayload = []
  for (let index = 0; index < pagePayload.length; index++) {
    funnelNodePayload.push(app.factories.FunnelNode.create({
      length: 1,
      useModel: false,
      data: {
        funnel_id: funnelPayload.id,
        page_id: pagePayload[index].id,
      },
    }))
  }
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  await app.models.Project
    .query()
    .where('id', originalProject.id)
    .update({
      setup: { confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: funnelPayload.id },
    })
    .run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${originalProject.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: newProject.name,
      setup: {
        ...newProject.setup,
        funnelId: funnelPayload.id,
        checkoutLink: 'teste.checkout.com',
      },
    },
  })
  const json = response.json()

  expect(json.project.id).toBeDefined()
  expect(app.spy.query.update).toBeCalledWith({
    name: newProject.name,
    setup: {
      ...newProject.setup,
      funnelId: funnelPayload.id,
      checkoutLink: 'teste.checkout.com',
    },
  })
  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PROJECT_EDITED',
      body: {
        oldFields: {
          name: originalProject.name,
        },
        newFields: {
          name: newProject.name,
        },
      },
    },
    {
      attempts: 1,
    })
})

test('should delete a project by slug', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const pages = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Page.query().insertMany(pages).run()

  const cloaker = app.factories.Cloaker.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Cloaker.query().insert(cloaker).run()

  const funnel = app.factories.Funnel.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: projectPayload.id,
    },
  })
  await app.models.Funnel.query().insert(funnel).run()

  const funnelNode = app.factories.FunnelNode.createMany({
    length: 2,
    useModel: false,
    data: [{
      funnel_id: funnel.id,
      page_id: pages[0].id,
    }, {
      funnel_id: funnel.id,
      page_id: pages[1].id,
    }],
  })
  await app.models.FunnelNode.query().insertMany(funnelNode).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'DELETE',
    url: `/api/projects/${projectPayload.slug}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  const [project] = await app.models.Project.query()
    .where('id', projectPayload.id)
    .fetch()
    .run()

  expect(json.ok).toBe(true)
  expect(project).toBe(undefined)

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_DELETED',
      body: {
        name: funnel.name,
        description: funnel.description,
        path: funnel.path,
        funnelUrl: `${domain.name}/${funnel.path}`,
        type: funnel.type,
      },
    },
    {
      attempts: 1,
    },
  )

  for (const page of pages) {
    expect(app.spy.queues.add.webhook).toBeCalledWith(
      'outgoingIngest',
      {
        ownerId: user.id,
        trigger: 'PAGE_DELETED',
        body: {
          name: page.name,
          slug: page.slug,
          pageUrl: `${domain.name}/${page.slug}`,
          type: page.type,
        },
      },
      {
        attempts: 1,
      },
    )
  }

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'PROJECT_DELETED',
      body: {
        name: projectPayload.name,
      },
    },
    {
      attempts: 1,
    })
})

test.todo('should call bullmq delete subdomain', async() => {
})

test('should verify if project already exists', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/projects/verify',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { name: projectPayload.name },
  })
  const json = response.json()

  expect(json.ok).toBe(true)
})

test('should return an error when verify if project already exists', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: '/api/projects',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { name: projectPayload.name },
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('UNIQUE_CONSTRAINT_FAILED')
  expect(json.field).toBe('name')
})

test('should get signed URL for project cover image upload', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  const s3MockUrl = 'https://mock.com'
  const filename = `${user.id}/cover/${projectPayload.id}`
  const spy = vi.spyOn(app.s3.projects, 'generateSignedUrl').mockReturnValue(s3MockUrl)

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${projectPayload.slug}/cover-image`,
    headers: {
    },
    body: {
      mimetype: 'image/jpeg',
    },
  })
  const json = response.json()

  vi.spyOn(app.s3.projects, 'generateSignedUrl').mockRestore()

  expect(spy).toBeCalledWith({
    filename,
    mimetype: 'image/jpeg',
  })
  expect(response.statusCode).toBe(200)
  expect(json.signedUrl).toBe(s3MockUrl)
  expect(json.filename).toBe(filename)
})

test('should get signed URL for project icon image upload', async() => {
  const projectPayload = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(projectPayload).run()

  const s3MockUrl = 'https://mock.com'
  const filename = `${user.id}/icon/${projectPayload.id}`
  const spy = vi.spyOn(app.s3.projects, 'generateSignedUrl').mockReturnValue(s3MockUrl)

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${projectPayload.slug}/icon-image`,
    headers: {
    },
    body: {
      mimetype: 'image/jpeg',
    },
  })
  const json = response.json()

  vi.spyOn(app.s3.projects, 'generateSignedUrl').mockRestore()

  expect(spy).toBeCalledWith({
    filename,
    mimetype: 'image/jpeg',
  })
  expect(response.statusCode).toBe(200)
  expect(json.signedUrl).toBe(s3MockUrl)
  expect(json.filename).toBe(filename)
})
