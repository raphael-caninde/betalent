import fp from 'fastify-plugin'
import { expect, vi } from 'vitest'
import fetchMock from 'fetch-mock'
import jtd from 'jsontypedef'
import lodash from 'lodash'
import { dirname, resolve, join } from 'node:path'
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import makeBaseModel from '@bilhon/database/model.js'
import Factories from '@bilhon/factories'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default fp(async function(scope) {
  const root = dirname(resolve(__dirname, '..', '..', '..'))
  const modelsRoot = join(root, 'api', 'models')
  const files = readdirSync(modelsRoot)
  const models = {}
  const Model = makeBaseModel({ ...scope, ...jtd.schema, lodash })
  const injections = { Model }
  for (const modelFile of files) {
    const { default: injector } = await import(join(modelsRoot, modelFile))
    const model = injector(injections)
    models[model.name] = model
  }
  scope.decorate('models', models)
  await scope.register(Factories, {
    useModels: true,
    root: join(root, 'api'),
  })

  scope.decorate('defaultPasswordHash', '$2b$10$BJ5mHdDZdBAAQZV2DpT.5.rBpe/qflmfL9Fp/Nkco8xzl6hBCfjBi')

  class Spy {
    log = { info: undefined, debug: undefined }
    redis = { set: undefined }
    redisAnalytics = { call: undefined }
    s3 = { projects: { get: undefined } }
    query = { insert: undefined }
    fetch = {
      mockRestore: fetchMock.restore,
      mockReturnValue: (response) => {
        fetchMock
          .post('*', { status: 202 }, { overwriteRoutes: true })
          .get('*', { body: response }, { overwriteRoutes: true })
      },
      metrics: undefined,
    }

    queues = {
      add: {
        webhook: undefined,
      },
    }

    dispatcher = {
      dispatch: undefined,
    }

    constructor() {
      this.mock()

      return this
    }

    mock({ disableDefaultReturnValue = false } = {}) {
      this.log.info = vi.spyOn(scope.log, 'info')
      this.log.debug = vi.spyOn(scope.log, 'debug')
      this.redis.set = vi.spyOn(scope.redis, 'set')
      this.redisAnalytics.call = vi.spyOn(scope.redis.analytics, 'call')
      this.s3.projects.get = vi.spyOn(scope.s3.projects, 'get')
      this.query.insert = vi.spyOn(scope.Query.prototype, 'insert')
      this.fetch.metrics = fetchMock.post('*', { status: 202 }, { overwriteRoutes: true })
      this.queues.add.webhook = vi.spyOn(scope.queues.webhook, 'add')
      this.dispatcher.dispatch = vi.spyOn(scope.dispatcher, 'dispatch')

      if (!disableDefaultReturnValue) {
        this.redisAnalytics.call.mockReturnValue(null)
        this.queues.add.webhook.mockReturnValue(null)
      }

      return this
    }

    restore() {
      scope.redis.flushdb()
      this.log.info.mockRestore()
      this.log.debug.mockRestore()
      this.redis.set.mockRestore()
      this.redisAnalytics.call.mockRestore()
      this.s3.projects.get.mockRestore()
      this.query.insert.mockRestore()
      this.fetch.mockRestore()
      this.fetch.metrics.restore()
      this.queues.add.webhook.mockRestore()
      this.dispatcher.dispatch.mockRestore()

      return this
    }
  }

  class Mocks {
    ipData(ip) {
      return {
        ip,
        type: 'ipv4',
        continent_code: 'SA',
        continent_name: 'South America',
        country_code: 'BR',
        country_name: 'Brazil',
        region_code: 'RS',
        region_name: 'Rio Grande do Sul',
        city: 'Porto Alegre',
        zip: '90010-000',
        latitude: -30.039119720458984,
        longitude: -51.23284912109375,
        location: {
          geoname_id: 3452925,
          capital: 'Brasília',
          languages: [
            {
              code: 'pt',
              name: 'Portuguese',
              native: 'Português',
            },
          ],
          country_flag: 'https://assets.ipstack.com/flags/br.svg',
          country_flag_emoji: '🇧🇷',
          country_flag_emoji_unicode: 'U+1F1E7 U+1F1F7',
          calling_code: '55',
          is_eu: false,
        },
        time_zone: {
          id: 'America/Sao_Paulo',
          current_time: '2023-07-24T15:40:14-03:00',
          gmt_offset: -10800,
          code: '-03',
          is_daylight_saving: false,
        },
        currency: {
          code: 'BRL',
          name: 'Brazilian Real',
          plural: 'Brazilian reals',
          symbol: 'R$',
          symbol_native: 'R$',
        },
        connection: {
          asn: 100000,
          isp: 'Provedor De Internet Ltda',
        },
      }
    }
  }

  class PageServer {
    #inserts = undefined
    #promisesToResolve = undefined
    #debug = false
    #route
    #domain
    #headers
    #body
    #method = 'GET'

    constructor() {
      this.#inserts = []
      this.#promisesToResolve = []
    }

    createUser(data) {
      this.user = scope.factories.User.create({
        useModel: false,
        data: {
          password: scope.defaultPasswordHash,
          ...data,
        },
      })
      this.#inserts.push([scope.models.User, this.user])

      return this
    }

    createProject(data) {
      this.project = scope.factories.Project.create({
        useModel: false,
        data: {
          owner_id: this.user.id,
          ...data,
        },
      })
      this.#inserts.push([scope.models.Project, this.project])

      return this
    }

    createDomain(data) {
      this.domain = scope.factories.Domain.create({
        useModel: false,
        data: {
          owner_id: this.user.id,
          project_id: this.project.id,
          name: `www.domain-${randomUUID()}.com`,
          status: 'connected',
          origin: 'external',
          options: {},
          ...data,
        },
      })
      this.#inserts.push([scope.models.Domain, this.domain])

      return this
    }

    createBase({ user = {}, project = {}, domain = {} } = {}) {
      this.createUser(user)
      this.createProject(project)
      this.createDomain(domain)

      return this
    }

    createPage(data) {
      this.page = scope.factories.Page.create({
        useModel: false,
        data: {
          domain_id: this.domain.id,
          project_id: this.project.id,
          slug: `page_${randomUUID()}`,
          editor_version: 'v2',
          ...data,
        },
      })
      this.#inserts.push([scope.models.Page, this.page])

      return this
    }

    createFunnel(data) {
      this.funnel = scope.factories.Funnel.create({
        useModel: false,
        data: {
          domain_id: this.domain.id,
          project_id: this.project.id,
          path: `funnel-${randomUUID()}`,
          active: true,
          ...typeof data === 'function' ? data(this) : data,
        },
      })
      this.#inserts.push([scope.models.Funnel, this.funnel])

      return this
    }

    #cloakerConfig({ filters = {}, options = {}, ...rest }) {
      return {
        filters: {
          blockedCountries: [],
          blockedOS: [],
          blockedIPs: [],
          blockedBrowsers: [],
          blockedPlatforms: [],
          ...filters,
        },
        options: {
          blockWithoutUTM: false,
          disableBackButton: false,
          disableRightClick: false,
          replaceBackButtonUrl: '',
          disableBackButtonOriginal: false,
          clicksToForceNeutralPageUpTo: 0,
          fixDestinationLinkForRepeatedHits: false,
          ...options,
        },
        neutral_page_type: 'redirect',
        neutral_page_url: 'http://clickmax.site/neutral',
        ad_page_type: 'redirect',
        ad_page_url: 'http://clickmax.site/ad',
        ...rest,
      }
    }

    createCloaker(data) {
      this.cloaker = scope.factories.Cloaker.create({
        useModel: false,
        data: this.#cloakerConfig({
          domain_id: this.domain.id,
          project_id: this.project.id,
          route: `cloaker_${randomUUID()}`,
          active: true,
          ...typeof data === 'function' ? data(this) : data,
        }),
      })
      this.#inserts.push([scope.models.Cloaker, this.cloaker])

      return this
    }

    createFunnelNode(data) {
      this.funnelNode = scope.factories.FunnelNode.createMany({
        useModel: false,
        data: {
          funnel_id: this.funnel.id,
          page_id: this.page.id,
          ...data,
        },
      })
      this.#inserts.push([scope.models.FunnelNode, this.funnelNode])

      return this
    }

    setRootDomain({ where, update } = {}) {
      this.#promisesToResolve.push(() => scope.models.Domain.query()
        .where({ id: this.domain.id, ...where })
        .update({ page_id: this.page.id, ...update })
        .run(),
      )

      return this
    }

    setRootFunnel({ where, update } = {}) {
      this.#promisesToResolve.push(() => scope.models.Funnel
        .query()
        .where({ id: this.funnel.id, ...where })
        .update({ start_node_id: this.funnelNode.id, ...update })
        .run(),
      )

      return this
    }

    setPageCache({ body = '', css = '' }) {
      this.#promisesToResolve.push(
        () => scope.redis.set(`{clickmax-site}:v2:${this.page.id}:body`, `<body>${body}</body>`),
        () => scope.redis.set(`{clickmax-site}:v2:${this.page.id}:css`, css),
      )

      return this
    }

    access(data) {
      const { domain, route } = typeof data === 'function' ? data(this) : data

      this.#route = route
      this.#domain = domain

      return this
    }

    post(data) {
      this.#method = 'POST'
      this.#body = data

      return this
    }

    addHeader(name, value) {
      if (!this.#headers) {
        this.#headers = {}
      }

      this.#headers[name] = value

      return this
    }

    #matchBody(match) {
      expect(this.response.statusCode).toBe(200)
      expect(this.response.body).toMatch(match)
    }

    #matchJson(match) {
      expect(this.response.statusCode).toBe(200)
      expect(this.response.json()).toStrictEqual(match)
    }

    #redirect(match) {
      expect(this.response.statusCode).toBe(302)
      expect(this.response.headers.location).toBe(match)
    }

    /** @param { 'config' | 'headers' | 'logger' } type  */
    debug(type) {
      this.#debug = type || true

      return this
    }

    async #request() {
      const response = await scope.inject({
        method: this.#method,
        url: `${this.#route}${this.#debug ? `?_cm_debug=${this.#debug}` : ''}`,
        redirect: 'manual',
        body: this.#body,
        headers: {
          'sec-fetch-dest': 'document',
          'x-forwarded-for': '100.100.100.1',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
          'x-forwarded-host': this.#domain,
          ...this.#headers,
        },
      })

      this.response = response

      if (this.#debug) {
        try {
          console.log(this.response.json())
        } catch (error) {
          console.log(this.response.body)
        }
      }
    }

    async #resolvePromises() {
      for await (const [model, payload] of this.#inserts) {
        await model.query().insert(payload).run()
      }

      for await (const promise of this.#promisesToResolve) {
        await promise()
      }
    }

    async assertBody(data) {
      await this.#resolvePromises()
      await this.#request()

      this.#matchBody(typeof data === 'function' ? data(this) : data)

      return this
    }

    async assertJson(data) {
      await this.#resolvePromises()
      await this.#request()

      this.#matchJson(typeof data === 'function' ? data(this) : data)

      return this
    }

    async assertRedirect(data) {
      await this.#resolvePromises()
      await this.#request()

      this.#redirect(typeof data === 'function' ? data(this) : data)

      return this
    }
  }

  scope.decorate('spy', new Spy())
  scope.decorate('mocks', new Mocks())
  scope.decorate('PageServer', PageServer)
})
