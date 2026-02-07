export default async function(scope) {
  const { object, string } = scope.schema

  scope.get('/projects/:projectSlug/packs', {
    handler: list,
    onRequest: scope.authorize,
    querystring: object({
    }, {
      name: string(),
    }),
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function list(req, reply) {
  const { projectSlug } = req.params
  const { name = null } = req.query
  const { id: userId } = req.session.user

  const packs = req.server.models.PagePack.query()
    .select('id', 'name', 'hex', 'category')
    .innerJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })

  if (name) {
    packs.where('name', 'like', `${name}%`)
  }

  const pagePacks = await packs.orderBy('created_at', 'desc')
    .fetchAll()
    .run()

  return reply.send({
    meta: {},
    data: pagePacks,
  })
}
