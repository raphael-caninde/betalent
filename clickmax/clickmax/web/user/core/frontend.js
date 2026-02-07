import fp from 'fastify-plugin'
import FastifyNext from '@fastify/nextjs'

export default fp(async function (scope) {
  const hostname = 'localhost'
  const port = 3000

  await scope.register(FastifyNext, {
    dev: process.argv.includes('dev'),
    hostname,
    port
  })

  scope.addHook('onRequest', async function (req, reply) {
    const url = req.url
    const isMagicLogin = url.includes('/magic-login')

    if (isMagicLogin) {
      const { token } = req.query
      const user = await req.server.redis.get(`{clickmax-accounts}:magic-login:${token}`)

      if (!user) {
        return reply.redirect(`${process.env.NEXT_PUBLIC_CLICKMAX_APP_URL_V2}/magic-info`, 302)
      }

      req.session.user = JSON.parse(user)

      return reply.redirect(`${process.env.NEXT_PUBLIC_CLICKMAX_APP_URL_V2}`, 302)
    }
  })

  scope.addHook('preParsing', async function (request) {
    if (
      ['POST', 'DELETE'].includes(request.method) &&
      request.headers['content-type'] === 'application/json' &&
      request.headers['content-length'] === '0'
    ) {
      delete request.headers['content-type']
    }
  })

  scope.next('/*')
})
