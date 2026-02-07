import fp from 'fastify-plugin'

export default fp(async function(scope) {
  /**
   *
   * @param {import('fastify').FastifyRequest} req
   * @param {import('fastify').FastifyReply} reply
   * @returns
  */
  async function admin(req, reply) {
    if (!req.session.user) {
      return reply.redirect('/projects')
    }

    const [user] = await new scope.Query({ tableName: 'Users' })
      .select('admin')
      .where({
        active: true,
        email: req.session.user.email,
      })
      .fetch()
      .run()

    if (!user) {
      return reply.redirect('/projects')
    }

    if (!user.admin) {
      return reply.redirect('/projects')
    }
  }

  scope.decorate('admin', admin)
})
