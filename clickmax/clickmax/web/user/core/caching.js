import fp from 'fastify-plugin'
import FastifyRedis from '@fastify/redis'

function spyOnEnd (chunk) {
  this.redis.set(this.req.url, chunk, 'ex', 60)
  this.end.call(this.reply.raw, chunk)
}

export default fp(async function (scope) {
  await scope.register(FastifyRedis, {
    url: env.CLICKMAX_WEB_REDIS_URL
  })

  scope.addHook('onRequest', async (req, reply) => {
    if (req.url !== '/') {
      return
    }
    if (!req.headers['user-agent'].match(/google/i)) {
      reply.raw.clientOnly = true
      return
    }
    const cached = await scope.redis.get(req.url)
    if (cached) {
      reply.type('text/html')
      reply.send(cached)
    } else {
      reply.raw.end = spyOnEnd.bind({
        req,
        reply,
        redis: scope.redis,
        end: reply.raw.end
      })
    }
  })
})
