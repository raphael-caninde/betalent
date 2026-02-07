import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import Spy from './helpers/spy.js'
import {
  adConversionPlatforms,
} from '@clickmax/config'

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

test('should return a initial onboarding', async() => {
  const project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(project).run()
  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/onboarding`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.cards).toBeDefined()
})

test('should return a finalized onboarding choosing internal domain', async() => {
  const project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: true, checkoutLink: 'payment.ticto.app', useClickmaxDomain: true, funnelId: null },
    },
  })
  await app.models.Project.query().insert(project).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'clickmax',
      status: 'connected',
      options: JSON.stringify({
        ...adConversionPlatforms,
        script: 'teste',
        metaFacebook: 'pixel',
      }),
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: true,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  await app.models.Project.query()
    .where({ id: project.id })
    .update({
      setup: {
        confirmedWebhook: true,
        checkoutLink: 'payment.ticto.app',
        useClickmaxDomain: true,
        funnelId: funnelPayload.id,
      },
    })
    .run()

  app.spy.fetch
    .mockReturnValueOnce({
      data: {
        webhooks: ['webhook'],
        totalWebhooks: 1,
        activeWebhooks: 0,
        inactiveWebhooks: 0,
      },
    })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/onboarding`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.cards).toBeDefined()
  expect(Object.values(json.cards).every(value => value === true)).toBe(true)
})

test('should return a finalized onboarding using internal domain if external is disconnected', async() => {
  const project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: true, checkoutLink: 'payment.ticto.app', useClickmaxDomain: false, funnelId: null },
    },
  })
  await app.models.Project.query().insert(project).run()

  const externalDomain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'external',
      status: 'disconnected',
      options: JSON.stringify({
        ...adConversionPlatforms,
        script: 'teste',
        metaFacebook: 'pixel',
      }),
    },
  })
  await app.models.Domain.query().insert(externalDomain).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'clickmax',
      status: 'connected',
      options: JSON.stringify({
        ...adConversionPlatforms,
        script: 'teste',
        metaFacebook: 'pixel',
      }),
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      active: true,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  await app.models.Project.query()
    .where({ id: project.id })
    .update({
      setup: {
        confirmedWebhook: true,
        checkoutLink: 'payment.ticto.app',
        useClickmaxDomain: false,
        funnelId: funnelPayload.id,
      },
    })
    .run()

  app.spy.fetch
    .mockReturnValueOnce({
      data: {
        webhooks: ['webhook'],
        totalWebhooks: 1,
        activeWebhooks: 0,
        inactiveWebhooks: 0,
      },
    })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/onboarding`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.cards).toBeDefined()
  expect(Object.values(json.cards).every(value => value === true)).toBe(true)
})

test('should return a finalized onboarding using external domain', async() => {
  const project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
      setup: { confirmedWebhook: true, checkoutLink: 'payment.ticto.app', useClickmaxDomain: false, funnelId: null },
    },
  })
  await app.models.Project.query().insert(project).run()

  const domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
      project_id: project.id,
      origin: 'external',
      status: 'connected',
      options: JSON.stringify({
        ...adConversionPlatforms,
        script: 'teste',
        metaFacebook: 'pixel',
      }),
    },
  })
  await app.models.Domain.query().insert(domain).run()

  const funnelPayload = app.factories.Funnel.create({
    useModel: false,
    data: {
      project_id: project.id,
      domain_id: domain.id,
      active: true,
    },
  })
  await app.models.Funnel.query().insert(funnelPayload).run()

  const pagePayload = app.factories.Page.create({
    useModel: false,
    data: {
      project_id: project.id,
    },
  })
  await app.models.Page.query().insert(pagePayload).run()

  await app.models.Project.query()
    .where({ id: project.id })
    .update({
      setup: {
        confirmedWebhook: true,
        checkoutLink: 'payment.ticto.app',
        useClickmaxDomain: false,
        funnelId: funnelPayload.id,
      },
    })
    .run()

  app.spy.fetch
    .mockReturnValueOnce({
      data: {
        webhooks: ['webhook'],
        totalWebhooks: 1,
        activeWebhooks: 0,
        inactiveWebhooks: 0,
      },
    })

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/onboarding`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.cards).toBeDefined()
  expect(Object.values(json.cards).every(value => value === true)).toBe(true)
})
