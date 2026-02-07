/* eslint-disable dot-notation */
import fp from 'fastify-plugin'

export default fp(async function(scope) {
  /**
   *
   * @param {import('fastify').FastifyRequest} req
  */
  async function updateLastSeen(req) {
    if (req.session?.user?.id) {
      const userId = req.session.user.id
      await req.server.models.User.updateById(userId, { last_seen: new Date() })
    }
  }

  scope.decorate('updateLastSeen', updateLastSeen)
})
