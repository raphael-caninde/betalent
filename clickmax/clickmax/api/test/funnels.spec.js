import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import cryptoRandomString from 'crypto-random-string'
import Spy from './helpers/spy.js'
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

  app.spy.restore().mock()

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { funnels: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all funnels', async() => {
  const funnelPayload = app.factories.Funnel.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: true,
    },
  })

  await app.models.Funnel.query().insertMany(funnelPayload).run()

  const funnelNodePayload = app.factories.FunnelNode.createMany({
    length: 3,
    useModel: false,
    data: {
      funnel_id: funnelPayload[0].id,
    },
  })
  await app.models.FunnelNode.query().insertMany(funnelNodePayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: [{
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
      funnel_id: funnelPayload[0].id,
    }, {
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
      funnel_id: funnelPayload[0].id,
    }, {
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
      funnel_id: funnelPayload[1].id,
    }],
  })
  await app.models.Page.query().insertMany(pagePayload).run()

  const perPage = 4
  const status = true

  const filters = `?page=1&perPage=${perPage}&column=PageCount&order=DESC&status=${status}`

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/funnels${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.length).toEqual(perPage)
})

test('should count all funnel filters', async() => {
  const funnelPayload = app.factories.Funnel.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      active: false,
    },
  })
  await app.models.Funnel.query().insertMany(funnelPayload).run()

  const status = false

  const filters = `?status=${status}`

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/funnels/filters${filters}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.status[0].key).toBe(Boolean(status))
})

test('should list all template funnels', async() => {
  const funnelPayload = app.factories.Funnel.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      template: true,
    },
  })
  await app.models.Funnel.query().insertMany(funnelPayload).run()

  const course = app.factories.Course.create({
    useModel: false,
    data: {
      code: `mifge_${randomUUID()}`,
    },
  })
  await app.models.Course.query().insert(course).run()

  const funnelCoursePayload = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      course_id: course.id,
    },
  })

  await app.models.Funnel.query().insertMany(funnelCoursePayload).run()

  const page = 1
  const perPage = 5

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/funnels/templates?page=${page}&perPage=${perPage}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.data.length).toBe(perPage)
})

test('should add a funnel', async() => {
  const funnelPayload = app.factories.Funnel.create({
    data: {
      domain_id: domain.id,
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: funnelPayload,
  })
  const json = response.json()

  expect(app.spy.query.insert).toBeCalledWith({
    id: json.funnel.id,
    name: funnelPayload.name,
    description: '',
    domain_id: funnelPayload.domainId,
    project_id: project.id,
    path: funnelPayload.path,
    active: funnelPayload.active,
    template: false,
    token: null,
    type: funnelPayload.type,
    category: funnelPayload.category,
  })
  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: funnelPayload.name,
        description: '',
        funnelUrl: `${domain.name}/${funnelPayload.path}`,
        path: funnelPayload.path,
        type: funnelPayload.type,
        category: funnelPayload.category,
      },
    },
    {
      attempts: 1,
    })
})

test('should not add a funnel because of plan exceeded', async() => {
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { funnels: 5 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const funnelPayload = app.factories.Funnel.createMany({
    length: 5,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Funnel.query().insertMany(funnelPayload).run()

  const newFunnelPayload = app.factories.Funnel.create({
    data: {
      domain_id: domain.id,
    },
  })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: newFunnelPayload,
  })
  const json = response.json()

  expect(json.error).toBe(true)
  expect(json.code).toBe('PLAN_EXCEEDED')
  expect(json.reason).toBe('funnels')
  expect(json.value).toBe('5')
})

test('should generate a funnel share link', async() => {
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { funnels: 50, funnel_share: true },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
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

  const funnelEdgePayload = []
  for (let index = 1; index < funnelNodePayload.length; index++) {
    funnelEdgePayload.push(app.factories.FunnelEdge.create({
      length: 1,
      useModel: false,
      data: {
        from_node_id: funnelNodePayload[index - 1].id,
        to_node_id: funnelNodePayload[index].id,
        type: 'upsell',
      },
    }))
  }

  await app.models.FunnelEdge.query().insertMany(funnelEdgePayload).run()

  await app.models.Funnel
    .query()
    .where('id', funnelPayload.id)
    .update({
      start_node_id: funnelNodePayload[0].id,
    })
    .run()

  app.spy.session.user = user
  app.spy.utils.createUniqueFunnelToken.mockReturnValueOnce('Gds45sd4')

  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnelPayload.path}/share`,
    headers: {
    },
  })
  const json = response.json()

  expect(app.spy.utils.createUniqueFunnelToken).toBeCalled()
  expect(app.spy.dynamo.prints.insert).toBeCalledWith({
    uuid: expect.anything(),
    pageUrl: expect.anything(),
    uploadUrl: `${project.id}/${funnelPayload.id}/thumbnail.png`,
    createdAt: expect.anything(),
    processStatus: 'pending',
    completedAt: '',
  })

  expect(json.token).toBeDefined()
})

test('should not generate a course funnel share link', async() => {
  const course = app.factories.Course.create({
    useModel: false,
    data: {
      code: `mifge_${randomUUID()}`,
    },
  })
  await app.models.Course.query().insert(course).run()

  const courseFunnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      course_id: course.id,
    },
  })
  await app.models.Funnel.query().insert(courseFunnelPayload).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      original_id: courseFunnelPayload.id,
      shared_at: new Date(),
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnelPayload.path}/share`,
    headers: {
    },
  })
  const json = response.json()

  expect(json.error).toBeDefined()
})

test('should send a funnel share link', async() => {
  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
      token: cryptoRandomString({ length: 8, type: 'alphanumeric' }),
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const emails = ['teste@mail.com', 'teste2@mail.com']

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnelPayload.path}/send`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      emails,
    },
  })

  for await (const email of emails) {
    expect(app.spy.queues.add.email).toBeCalledWith(
      'sendFunnel', {
        email,
        token: funnelPayload.token,
        name: user.first_name,
        funnelName: funnelPayload.name,
      },
      {
        attempts: 3,
        backoff: 10000,
      })
  }
  expect(response.statusCode).toBe(200)
})

test('should verify a funnel share link', async() => {
  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(user).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/funnels/claim/${funnelPayload.token}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  const json = response.json()

  expect(json.logged).toBeDefined()
  expect(json.funnelName).toBeDefined()
  expect(json.funnelOwner).toBeDefined()
})

test('should duplicate a shared funnel', async() => {
  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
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

  const funnelEdgePayload = []

  for (let index = 1; index < funnelNodePayload.length; index++) {
    funnelEdgePayload.push(app.factories.FunnelEdge.create({
      length: 1,
      useModel: false,
      data: {
        from_node_id: funnelNodePayload[index - 1].id,
        to_node_id: funnelNodePayload[index].id,
        type: 'upsell',
      },
    }))
  }

  await app.models.FunnelEdge.query().insertMany(funnelEdgePayload).run()

  app.spy.session.user = user
  app.spy.utils.createUniqueSlug.mockReturnValueOnce('this-is-a-slug-9181-98189-91239')

  const response = await app.inject({
    method: 'PUT',
    url: `/api/funnels/claim/${funnelPayload.token}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      projectId: project.id,
    },
  })

  const json = response.json()

  for await (const pageData of pagePayload) {
    expect(app.spy.queues.add.webhook).toBeCalledWith(
      'outgoingIngest',
      {
        ownerId: user.id,
        trigger: 'PAGE_CREATED',
        body: {
          name: pageData.name,
          slug: expect.anything(),
          pageUrl: expect.anything(),
          type: pageData.type,
        },
      },
      {
        attempts: 1,
      })
  }

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: expect.anything(),
        description: funnelPayload.description,
        funnelUrl: expect.anything(),
        path: expect.anything(),
        type: funnelPayload.type,
        category: funnelPayload.category,
      },
    },
    {
      attempts: 1,
    })

  expect(app.spy.utils.createUniqueSlug).toBeCalled()
  expect(app.spy.utils.checkDuplicatedSlugs).toHaveReturnedWith({ duplicatedSlugsByProject: 0, duplicatedSlugsByDomain: 0 })
  expect(app.spy.utils.checkDuplicatedSlugs).toReturn(new Error('UNIQUE: : slug'))
  expect(response.statusCode).toBe(200)
  expect(json.funnel.id).toBeDefined()
})

test('should allow duplicate a shared exclusive funnel', async() => {
  const courseName = `mifge_${randomUUID()}`
  const features = { funnels: 5 }
  features[courseName] = true

  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features,
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const course = app.factories.Course.create({
    useModel: false,
    data: {
      code: courseName,
    },
  })
  await app.models.Course.query().insert(course).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
      course_id: course.id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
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

  const funnelEdgePayload = []

  for (let index = 1; index < funnelNodePayload.length; index++) {
    funnelEdgePayload.push(app.factories.FunnelEdge.create({
      length: 1,
      useModel: false,
      data: {
        from_node_id: funnelNodePayload[index - 1].id,
        to_node_id: funnelNodePayload[index].id,
        type: 'upsell',
      },
    }))
  }

  await app.models.FunnelEdge.query().insertMany(funnelEdgePayload).run()

  app.spy.session.user = user
  app.spy.utils.createUniqueSlug.mockReturnValueOnce('this-is-a-slug-9181-98189-91239')

  const response = await app.inject({
    method: 'PUT',
    url: `/api/funnels/claim/${funnelPayload.token}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      projectId: project.id,
    },
  })

  const json = response.json()

  for await (const pageData of pagePayload) {
    expect(app.spy.queues.add.webhook).toBeCalledWith(
      'outgoingIngest',
      {
        ownerId: user.id,
        trigger: 'PAGE_CREATED',
        body: {
          name: pageData.name,
          slug: expect.anything(),
          pageUrl: expect.anything(),
          type: pageData.type,
        },
      },
      {
        attempts: 1,
      })
  }

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: expect.anything(),
        description: funnelPayload.description,
        funnelUrl: expect.anything(),
        path: expect.anything(),
        type: funnelPayload.type,
        category: funnelPayload.category,
      },
    },
    {
      attempts: 1,
    })

  expect(app.spy.utils.createUniqueSlug).toBeCalled()
  expect(app.spy.utils.checkDuplicatedSlugs).toHaveReturnedWith({ duplicatedSlugsByProject: 0, duplicatedSlugsByDomain: 0 })
  expect(app.spy.utils.checkDuplicatedSlugs).toReturn(new Error('UNIQUE: : slug'))
  expect(response.statusCode).toBe(200)
  expect(json.funnel.id).toBeDefined()
})

test('should not allow duplicate a shared exclusive funnel', async() => {
  const courseName = `mifge_${randomUUID()}`

  const course = app.factories.Course.create({
    useModel: false,
    data: {
      code: courseName,
    },
  })
  await app.models.Course.query().insert(course).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
      course_id: course.id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/funnels/claim/${funnelPayload.token}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: domain.id,
      projectId: project.id,
    },
  })

  const json = response.json()

  expect(json.error).toBeDefined()
})

test('should replicate a template funnel', async() => {
  const [funnelPayload, newFunnelPayload] = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      editor_version: 'v2',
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

  const funnelEdgePayload = []

  for (let index = 1; index < funnelNodePayload.length; index++) {
    funnelEdgePayload.push(app.factories.FunnelEdge.create({
      length: 1,
      useModel: false,
      data: {
        from_node_id: funnelNodePayload[index - 1].id,
        to_node_id: funnelNodePayload[index].id,
        type: 'upsell',
      },
    }))
  }

  await app.models.FunnelEdge.query().insertMany(funnelEdgePayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/template`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      ...newFunnelPayload,
      templateId: funnelPayload.id,
      domainId: newFunnelPayload.domain_id,
    },
  })
  const json = response.json()

  for await (const pageData of pagePayload) {
    expect(app.spy.queues.add.webhook).toBeCalledWith(
      'outgoingIngest',
      {
        ownerId: user.id,
        trigger: 'PAGE_CREATED',
        body: {
          name: pageData.name,
          slug: expect.anything(),
          pageUrl: expect.anything(),
          type: pageData.type,
        },
      },
      {
        attempts: 1,
      })
  }

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: expect.anything(),
        description: '',
        funnelUrl: expect.anything(),
        path: expect.anything(),
        type: funnelPayload.type,
        category: funnelPayload.category,
      },
    },
    {
      attempts: 1,
    })

  expect(response.statusCode).toBe(200)
  expect(json.funnel.id).toBeDefined()
  expect(json.funnel.type).toBe(newFunnelPayload.type)
  expect(json.funnel.category).toBe(newFunnelPayload.category)
})

test('should return a funnel by path', async() => {
  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/funnels/${funnelPayload.path}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.funnel.id).toBe(funnelPayload.id)
  expect(json.funnel.name).toBe(funnelPayload.name)
})

test('should update a active funnel by path', async() => {
  const [originalFunnel, newFunnel] = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: true,
    },
  })
  await app.models.Funnel.query().insert(originalFunnel).run()

  app.spy.session.user = user
  await app.inject({
    method: 'PUT',
    url: `/api/projects/${project.slug}/funnels/${originalFunnel.path}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: newFunnel.domain_id,
      name: newFunnel.name,
      description: newFunnel.description,
      path: newFunnel.path,
      active: newFunnel.active,
      uniqueShare: newFunnel.unique_share,
      sharedName: newFunnel.shared_name,
      publishTemplate: false,
      type: newFunnel.type,
      category: newFunnel.category,
    },
  })

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    funnelPath: originalFunnel.path,
  })

  expect(app.spy.query.update).toBeCalledWith({
    name: newFunnel.name,
    description: '',
    domain_id: newFunnel.domain_id,
    path: newFunnel.path,
    active: newFunnel.active,
    template: false,
    type: newFunnel.type,
    category: newFunnel.category,
    unique_share: newFunnel.unique_share,
    shared_name: newFunnel.shared_name,
  })

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_EDITED',
      body: {
        oldFields: {
          name: originalFunnel.name,
          description: originalFunnel.description,
          path: originalFunnel.path,
          funnelUrl: `${domain.name}/${originalFunnel.path}`,
          type: originalFunnel.type,
          category: originalFunnel.category,
        },
        newFields: {
          name: newFunnel.name,
          description: '',
          path: newFunnel.path,
          funnelUrl: `${domain.name}/${newFunnel.path}`,
          type: newFunnel.type,
          category: newFunnel.category,
        },
      },
    },
    {
      attempts: 1,
    })
})

test('should update a inactive funnel by path', async() => {
  const [originalFunnel, newFunnel] = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: false,
    },
  })
  await app.models.Funnel.query().insert(originalFunnel).run()

  app.spy.session.user = user
  await app.inject({
    method: 'PUT',
    url: `/api/projects/${project.slug}/funnels/${originalFunnel.path}`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      domainId: newFunnel.domain_id,
      name: newFunnel.name,
      description: newFunnel.description,
      path: newFunnel.path,
      active: newFunnel.active,
      uniqueShare: newFunnel.unique_share,
      sharedName: newFunnel.shared_name,
      publishTemplate: false,
      type: newFunnel.type,
      category: newFunnel.category,
    },
  })

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    funnelPath: originalFunnel.path,
  })

  expect(app.spy.query.update).toBeCalledWith({
    name: newFunnel.name,
    description: '',
    domain_id: newFunnel.domain_id,
    path: newFunnel.path,
    active: newFunnel.active,
    template: false,
    type: newFunnel.type,
    category: newFunnel.category,
    unique_share: newFunnel.unique_share,
    shared_name: newFunnel.shared_name,
  })

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_EDITED',
      body: {
        oldFields: {
          name: originalFunnel.name,
          description: originalFunnel.description,
          path: originalFunnel.path,
          funnelUrl: `${domain.name}/${originalFunnel.path}`,
          type: originalFunnel.type,
          category: originalFunnel.category,
        },
        newFields: {
          name: newFunnel.name,
          description: '',
          path: newFunnel.path,
          funnelUrl: `${domain.name}/${newFunnel.path}`,
          type: newFunnel.type,
          category: newFunnel.category,
        },
      },
    },
    {
      attempts: 1,
    })
})

test('should delete a funnel by path', async() => {
  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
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
    method: 'DELETE',
    url: `/api/projects/${project.slug}/funnels/${funnelPayload.path}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  // wait transition be completed
  await new Promise(resolve => setTimeout(resolve, 500))

  expect(app.spy.queues.add.webhook).toBeCalledWith(
    'outgoingIngest',
    {
      ownerId: user.id,
      trigger: 'FUNNEL_DELETED',
      body: {
        name: funnelPayload.name,
        description: funnelPayload.description,
        path: funnelPayload.path,
        funnelUrl: `${domain.name}/${funnelPayload.path}`,
        type: funnelPayload.type,
        category: funnelPayload.category,
      },
    },
    {
      attempts: 1,
    },
  )

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    funnelPath: funnelPayload.path,
  })

  const [funnel] = await app.models.Funnel.query()
    .where('id', funnelPayload.id)
    .fetch()
    .run()

  const [funnelNode] = await app.models.FunnelNode.query()
    .where('id', funnelNodePayload[0].id)
    .fetch()
    .run()

  expect(json.ok).toBe(true)
  expect(funnel).toBe(undefined)
  expect(funnelNode).toBe(undefined)
})

test('should throw error when token already in use and false when token is not being used', async() => {
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { funnels: 50, funnel_share: true },
      expireAt: new Date(),
      legacy: 0,
    },
  }))

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      shared_at: new Date(),
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.createMany({
    length: 3,
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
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

  const funnelEdgePayload = []
  for (let index = 1; index < funnelNodePayload.length; index++) {
    funnelEdgePayload.push(app.factories.FunnelEdge.create({
      length: 1,
      useModel: false,
      data: {
        from_node_id: funnelNodePayload[index - 1].id,
        to_node_id: funnelNodePayload[index].id,
        type: 'upsell',
      },
    }))
  }

  await app.models.FunnelEdge.query().insertMany(funnelEdgePayload).run()

  await app.models.Funnel
    .query()
    .where('id', funnelPayload.id)
    .update({
      start_node_id: funnelNodePayload[0].id,
    })
    .run()

  app.spy.session.user = user
  app.spy.utils.isTokenDuplicated.mockReturnValue(false).mockRejectedValueOnce(new Error('token already in use'))

  await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnelPayload.path}/share`,
    headers: {
    },
  })

  expect(app.spy.utils.createUniqueFunnelToken).toHaveLastReturnedWith(expect.any(String))
  expect(app.spy.utils.isTokenDuplicated).toHaveReturnedWith(false)
  expect(app.spy.utils.isTokenDuplicated).toReturn(new Error('token already in use'))
})
