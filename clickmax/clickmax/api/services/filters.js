export default async function(scope) {
  scope.get('/filters/project/:projectSlug/domains', {
    handler: domains,
    onRequest: scope.authorize,
  })

  scope.get('/filters/domains/unused', {
    handler: unusedDomains,
    onRequest: scope.authorize,
  })

  scope.get('/filters/projects/:projectSlug/pages', {
    handler: pages,
    onRequest: scope.authorize,
  })

  scope.get('/filters/projects', {
    handler: filters,
    onRequest: scope.authorize,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function domains(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
    status: 'connected',
  }

  const domains = await req.server.models.Domain.query()
    .select('id', 'name', 'origin', 'page_id')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)
    .fetchAll()
    .run()

  return reply.send({ domains })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function unusedDomains(req, reply) {
  const { id: userId } = req.session.user

  const domains = await req.server.models.Domain.query()
    .select('id', 'name', 'origin', 'status', 'page_id')
    .whereNull('project_id')
    .where('status', 'connected')
    .where('owner_id', userId)
    .fetchAll()
    .run()

  return reply.send({ domains })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function pages(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
  }

  const pages = await req.server.models.Page.query()
    .select('id', 'name')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)
    .fetchAll()
    .run()

  return reply.send({ pages })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function filters(req, reply) {
  const { id: userId } = req.session.user

  const projects = await req.server.models.Project.query()
    .select('active', 'id', 'image_icon_url', 'name', 'slug')
    .where({ owner_id: userId })
    .fetchAll()
    .run()

  return reply.send({ projects })
}
