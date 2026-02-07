/* eslint-disable dot-notation */
import fp from 'fastify-plugin'

export default fp(async(scope) => {
  /**
   *
   * @param {import('fastify').FastifyRequest} req
   * @param {import('fastify').FastifyReply} reply
   * @returns
  */
  async function authorize(req, reply) {
    const firstAccessWhitelist = [
      '/api/reset-password',
    ]

    const authorizationHeader = req.headers.authorization

    if (authorizationHeader?.startsWith('Bearer ')) {
      const token = authorizationHeader.split('Bearer ')[1]

      try {
        const sessionData = JSON.parse(await scope.redis.get(`{clickmax}:session:${token}`))

        if (sessionData?.user && typeof sessionData.user === 'object' && sessionData.user !== null) {
          req.session.user = sessionData.user
        } else {
          req.log.error('Invalid user data in sessionData')
        }
      } catch (error) {
        req.log.error('Error parsing session data:', error)
      }
    }

    if (!req.session.user) {
      await req.session.destroy()
      return reply.unauthorized()
    }

    if (!firstAccessWhitelist.includes(req.url)) {
      await reply.allowAccessOrReturn()
    }
  }

  async function duplicationAuthorize(req, _reply) {
    if (
      req.headers[env.CLICKMAX_INTERNAL_HEADER] !== env.CLICKMAX_INTERNAL_SECRET
    ) {
      await req.session.destroy()
      throw new Error('UNAUTHORIZED')
    }
  }

  scope.decorate('authorize', authorize)
  scope.decorate('duplicationAuthorize', duplicationAuthorize)
})
