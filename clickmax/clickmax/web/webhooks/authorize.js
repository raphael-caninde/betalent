import fp from 'fastify-plugin'

export default fp(async function(scope) {
  scope.decorate('authorize', authorize)
})

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function authorize(req, reply) {
  const token = env.CLICKMAX_WEBHOOKS_TOKEN

  if (req.headers['cm-webhook-token'] !== token) {
    return reply.status(401).send()
  }
}
