import { test, expect, beforeAll, afterAll, vi, beforeEach } from 'vitest'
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
    },
  })
  await app.models.Domain.query().insert(domain).run()

  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { pages: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should return the html from page', async() => {
  const page = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      body: 'body',
      main_css: 'mainCss',
      section_css: 'sectionCss',
    },
  })
  await app.models.Page.query().returning('id').insert(page).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${page.slug}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.html).toBe(page.body)
  expect(json.mainCss).toBe(page.main_css)
  expect(json.sectionCss).toBe(page.section_css)
})

test('should update a page', async() => {
  const page = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      body: 'body',
      main_css: 'mainCss',
      section_css: 'sectionCss',
    },
  })
  await app.models.Page.query().returning('id').insert(page).run()

  const pagePayload = {
    html: 'newBody',
    mainCss: 'newMainCss',
    sectionCss: 'newSectionCss',
  }

  app.spy.session.user = user
  const response = await app.inject({
    method: 'PUT',
    url: `/api/projects/${project.slug}/pages/${page.slug}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: pagePayload,
  })
  const json = response.json()

  expect(app.spy.query.update).toBeCalledWith({
    body: pagePayload.html,
    main_css: pagePayload.mainCss,
    section_css: pagePayload.sectionCss,
  })

  expect(json.html).toBe(pagePayload.html)
  expect(json.mainCss).toBe(pagePayload.mainCss)
  expect(json.sectionCss).toBe(pagePayload.sectionCss)
})

test('should call bull to publish page', async() => {
  const page = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      body: 'body',
      main_css: 'mainCss',
      section_css: 'sectionCss',
    },
  })
  await app.models.Page.query().returning('id').insert(page).run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/pages/${page.slug}/publish`,
    headers: {
    },
    body: {
      html: page.body,
      mainCss: page.main_css,
      sectionCss: page.section_css,
    },
  })

  expect(app.spy.queues.add.page).toBeCalledWith(
    'publish',
    {
      projectId: page.project_id,
      pageId: page.id,
      pageType: page.type,
      title: page.seo_name || page.name,
      description: page.seo_description || page.name,
      body: page.body,
      mainCss: page.main_css,
      sectionCss: page.section_css,
      headScripts: page.configs?.headScripts,
      bodyScripts: page.script,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
    },
    pagePublishConfig,
  )
  expect(response.statusCode).toBe(200)
})

test('should get signed URL for page asset upload', async() => {
  const page = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      body: 'body',
      main_css: 'mainCss',
      section_css: 'sectionCss',
    },
  })
  await app.models.Page.query().returning('id').insert(page).run()

  const mockUUID = 'mocked-uuid'

  const s3MockUrl = 'https://mock.com'
  const filename = `${env.CLICKMAX_LIB_S3_URL_PROJECTS}/${project.id}/${page.id}/uploads/${mockUUID}`

  const lastSlashIndex = filename.lastIndexOf('/')
  const newFilename = filename.substring(0, lastSlashIndex)

  const spy = vi.spyOn(app.s3.projects, 'generateSignedUrl').mockReturnValue(s3MockUrl)

  const mimetype = '?mimetype=image/jpeg'

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/pages/${page.slug}/upload${mimetype}`,
    headers: {
    },
  })
  const json = response.json()

  vi.spyOn(app.s3.avatars, 'generateSignedUrl').mockRestore()

  expect(spy).toBeCalledWith({
    filename: expect.anything(),
    mimetype: 'image/jpeg',
  })

  const lastSlashIndexReturn = json.finalUrl.lastIndexOf('/')
  const newFilenameReturn = json.finalUrl.substring(0, lastSlashIndexReturn)

  expect(response.statusCode).toBe(200)
  expect(json.signedUrl).toBe(s3MockUrl)
  expect(newFilenameReturn).toBe(newFilename)
})
