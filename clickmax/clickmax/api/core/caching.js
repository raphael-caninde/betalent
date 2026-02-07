import fp from 'fastify-plugin'
import { createCache } from 'async-cache-dedupe'

export default fp(async function(scope, options) {
  scope.decorate('cache', createCache({
    ttl: options.ttl,
    storage: {
      type: 'redis',
      options: {
        invalidation: true,
        client: scope.redis,
        log: scope.log,
      },
    },
  }))
})
