export default async function(scope) {
  scope.post('/newsletter', {
    handler: index,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function index(req, reply) {
  if (req.headers.auth !== env.CLICKMAX_WEBHOOKS_TOKEN) {
    return reply.status(201)
  }
  const email = req.body.email

  if (email) {
    const [user] = await req.server.models.User.query()
      .select('email', 'first_name')
      .where({ email })
      .fetch()
      .run()
    await req.server.queues.email.add('faqMail', {
      email,
      name: user.firstName,
    },
    {
      attempts: 3,
      backoff: 10000,
    })
  } else {
    const users = await req.server.models.User.query()
      .select('email', 'first_name')
      .where({
        active: true,
      })
      .fetchAll()
      .run()
    for await (const user of users) {
      await req.server.queues.email.add('faqMail', {
        email: user.email,
        name: user.firstName,
      },
      {
        attempts: 3,
        backoff: 10000,
      })
    }
  }
  return reply.send({}).status(201)
}
