import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'
import { randomUUID } from 'node:crypto'

let app
let user
let courseProject
let courseDomain

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  const projectUser = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(projectUser).run()

  courseProject = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: projectUser.id,
    },
  })
  await app.models.Project.query().insert(courseProject).run()

  courseDomain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: projectUser.id,
      project_id: courseProject.id,
    },
  })
  await app.models.Domain.query().insert(courseDomain).run()

  user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(user).run()

  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { mifge: true },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list mifge funnels', async() => {
  const projects = app.factories.Project.createMany({
    length: 3,
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null },
    },
  })
  await app.models.Project.query().insertMany(projects).run()

  const course = app.factories.Course.create({
    useModel: false,
    data: {
      code: `mifge_${randomUUID()}`,
    },
  })
  await app.models.Course.query().insert(course).run()

  const funnelPayload = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: courseProject.id,
      domain_id: courseDomain.id,
      course_id: course.id,
    },
  })

  await app.models.Funnel.query().insertMany(funnelPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/courses/${course.code}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.funnels).toBeDefined()
  expect(json.funnels[0].id).toBeDefined()
  expect(json.funnels[1].id).toBeDefined()
  expect(json.funnels[0].userHas).toBe(0)
  expect(json.funnels[1].userHas).toBe(0)
  expect(response.statusCode).toBe(200)
})

test('should list mifge funnels with one imported', async() => {
  const projects = app.factories.Project.createMany({
    length: 3,
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null },
    },
  })
  await app.models.Project.query().insertMany(projects).run()

  const course = app.factories.Course.create({
    useModel: false,
    data: {
      code: `mifge_${randomUUID()}`,
    },
  })
  await app.models.Course.query().insert(course).run()

  const funnelPayload = app.factories.Funnel.createMany({
    length: 2,
    useModel: false,
    data: {
      project_id: courseProject.id,
      domain_id: courseDomain.id,
      course_id: course.id,
    },
  })

  await app.models.Funnel.query().insertMany(funnelPayload).run()

  const userFunnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: projects[0].id,
      original_id: funnelPayload[0].id,
    },
  })

  await app.models.Funnel.query().insert(userFunnelPayload).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/courses/${course.code}`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.funnels).toBeDefined()
  expect(json.funnels[0].id).toBeDefined()
  expect(json.funnels[1].id).toBeDefined()
  expect(json.funnels[0].userHas || json.funnels[1].userHas).toBe(1)
  expect(json.funnels[0].userFunnelSlug || json.funnels[1].userFunnelSlug).toBe(userFunnelPayload.path)
  expect(json.funnels[0].userFunnelId || json.funnels[1].userFunnelId).toBe(userFunnelPayload.id)
  expect(json.funnels[0].projectSlug || json.funnels[1].projectSlug).toBe(projects[0].slug)
  expect(json.funnels[0].projectId || json.funnels[1].projectId).toBe(projects[0].id)
  expect(response.statusCode).toBe(200)
})
