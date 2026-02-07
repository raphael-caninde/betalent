import fp from 'fastify-plugin'
import { vi } from 'vitest'
import Factories from '@bilhon/factories'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import fetchMock from 'fetch-mock'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default fp(async function(scope) {
  await scope.register(Factories, {
    useModels: true,
    root: join(__dirname, '..', '..'),
  })

  scope.decorate('defaultPasswordHash', await scope.bcrypt.hash('123456aB!'))
  scope.decorate('defaultTemplateEmail', 'template@clickmax.io')
  scope.decorate('defaultUserEmail', 'user@clickmax.io')

  scope.addHook('onRequest', async(req) => {
    if (scope.spy.session.user) {
      const user = new scope.models.User(scope.spy.session.user)
      const { password: passwordHash, token, code, ...userData } = user
      req.session.user = userData
    }
    req.session.destroy = scope.spy.session.destroy
  })

  class Spy {
    dynamo = { prints: { insert: undefined } }

    fetch = {
      mockRestore: fetchMock.restore,
      mockReturnValueOnce: (response) => {
        fetchMock.once('*', response, { overwriteRoutes: false })
        return this.fetch
      },
    }

    log = { info: undefined, debug: undefined }
    redis = { get: undefined, mget: undefined, set: undefined }
    query = {
      run: undefined,
      insert: undefined,
      update: undefined,
      insertMany: undefined,
    }

    invalidatePageServerCache = undefined
    utils = {
      createUniqueSlug: undefined,
      createUniqueFunnelToken: undefined,
      isTokenDuplicated: undefined,
      checkDuplicatedSlugs: undefined,
    }

    queues = {
      add: {
        page: undefined,
        domain: undefined,
        email: undefined,
        scripts: undefined,
        webhook: undefined,
      },
    }

    session = {
      mockReturnValue: (user) => {
        this.session.user = user
      },
      user: undefined,
      destroy: vi.fn().mockImplementation(() => {
        this.session.user = undefined
      }),
    }

    constructor() {
      this.mock()

      return this
    }

    mock({ disableDefaultReturnValue = false } = {}) {
      this.dynamo.prints.insert = vi.spyOn(scope.dynamodb.prints, 'insert')
      this.log.info = vi.spyOn(scope.log, 'info')
      this.log.debug = vi.spyOn(scope.log, 'debug')
      this.redis.get = vi.spyOn(scope.redis, 'get')
      this.redis.mget = vi.spyOn(scope.redis, 'mget')
      this.redis.set = vi.spyOn(scope.redis, 'set')
      this.query.run = vi.spyOn(scope.Query.prototype, 'run')
      this.query.insert = vi.spyOn(scope.Query.prototype, 'insert')
      this.query.update = vi.spyOn(scope.Query.prototype, 'update')
      this.query.insertMany = vi.spyOn(scope.Query.prototype, 'insertMany')
      this.queues.add.page = vi.spyOn(scope.queues.page, 'add')
      this.queues.add.domain = vi.spyOn(scope.queues.domain, 'add')
      this.queues.add.email = vi.spyOn(scope.queues.email, 'add')
      this.queues.add.scripts = vi.spyOn(scope.queues.scripts, 'add')
      this.queues.add.webhook = vi.spyOn(scope.queues.webhook, 'add')
      this.invalidatePageServerCache = vi.spyOn(scope, 'invalidatePageServerCache')
      this.utils.createUniqueSlug = vi.spyOn(scope.utils, 'createUniqueSlug')
      this.utils.createUniqueFunnelToken = vi.spyOn(scope.utils, 'createUniqueFunnelToken')
      this.utils.isTokenDuplicated = vi.spyOn(scope.utils, 'isTokenDuplicated')
      this.utils.checkDuplicatedSlugs = vi.spyOn(scope.utils, 'checkDuplicatedSlugs')

      if (!disableDefaultReturnValue) {
        this.dynamo.prints.insert.mockReturnValue(null)
        this.redis.get.mockReturnValue(null)
        this.redis.mget.mockReturnValue([null])
        this.queues.add.page.mockReturnValue(null)
        this.queues.add.domain.mockReturnValue(null)
        this.queues.add.email.mockReturnValue(null)
        this.queues.add.scripts.mockReturnValue(null)
        this.queues.add.webhook.mockReturnValue(null)
      }

      return this
    }

    restore() {
      this.dynamo.prints.insert.mockRestore()
      this.fetch.mockRestore()
      this.log.info.mockRestore()
      this.log.debug.mockRestore()
      this.redis.get.mockRestore()
      this.redis.mget.mockRestore()
      this.redis.set.mockRestore()
      this.query.run.mockRestore()
      this.query.insert.mockRestore()
      this.query.update.mockRestore()
      this.query.insertMany.mockRestore()
      this.queues.add.page.mockRestore()
      this.queues.add.domain.mockRestore()
      this.queues.add.email.mockRestore()
      this.queues.add.scripts.mockRestore()
      this.queues.add.webhook.mockRestore()
      this.utils.createUniqueSlug.mockRestore()
      this.utils.createUniqueFunnelToken.mockRestore()
      this.utils.isTokenDuplicated.mockRestore()
      this.utils.checkDuplicatedSlugs.mockRestore()
      this.session.user = undefined

      return this
    }
  }

  scope.decorate('spy', new Spy())
})
