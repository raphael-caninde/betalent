import fp from 'fastify-plugin'
import { vi } from 'vitest'
import fetchMock from 'fetch-mock'

export default fp(async function(scope) {
  class Spy {
    fetch = {
      mockRestore: fetchMock.restore,
      mockReturnValueOnce: (response) => {
        fetchMock.once('*', response, { overwriteRoutes: false })
        return this.fetch
      },
    }

    log = { info: undefined, debug: undefined }
    redis = { get: undefined, mget: undefined, set: undefined }
    queues = {
      add: {
        checkout: undefined,
        service: undefined,
      },
    }

    constructor() {
      this.mock()

      return this
    }

    mock({ disableDefaultReturnValue = false } = {}) {
      this.log.info = vi.spyOn(scope.log, 'info')
      this.log.debug = vi.spyOn(scope.log, 'debug')
      this.redis.get = vi.spyOn(scope.redis, 'get')
      this.redis.mget = vi.spyOn(scope.redis, 'mget')
      this.redis.set = vi.spyOn(scope.redis, 'set')
      this.queues.add.checkout = vi.spyOn(scope.queues.checkout, 'add')
      this.queues.add.service = vi.spyOn(scope.queues.service, 'add')

      if (!disableDefaultReturnValue) {
        this.redis.get.mockReturnValue(null)
        this.redis.mget.mockReturnValue([null])
        this.queues.add.checkout.mockReturnValue(null)
        this.queues.add.service.mockReturnValue(null)
      }

      return this
    }

    restore() {
      this.fetch.mockRestore()
      this.log.info.mockRestore()
      this.log.debug.mockRestore()
      this.redis.get.mockRestore()
      this.redis.mget.mockRestore()
      this.redis.set.mockRestore()
      this.queues.add.checkout.mockRestore()
      this.queues.add.service.mockRestore()

      return this
    }
  }

  scope.decorate('spy', new Spy())
})
