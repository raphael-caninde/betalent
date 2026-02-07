export default async function(scope) {
  scope.get('/courses/:code', {
    handler: show,
    onRequest: scope.authorize,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { code } = req.params
  const { id: userId } = req.session.user

  const projects = await req.server.models.Project.query()
    .select('id')
    .where({ owner_id: userId })
    .fetchAll()
    .run()
  const projectIds = projects.map(project => project.id)

  const courseFunnels = await req.server.models.Funnel.query()
    .select(
      'id',
      'UserFunnels.id AS userFunnelId',
      'UserFunnels.path AS userFunnelSlug',
      'Projects.id AS ProjectId',
      'Projects.slug AS ProjectSlug',
    )
    .count('distinct UserFunnels.id', 'userHas')
    .leftJoin(req.server.models.Course, 'id', 'course_id')
    .leftJoin(
      { model: { tableName: 'Funnels' }, alias: 'UserFunnels' },
      'original_id',
      'id',
      builder => builder.whereIn(
        'UserFunnels.project_id', projectIds,
      ))
    .where({
      'Courses.code': code,
    })
    .leftJoin(req.server.models.Project, 'id', 'UserFunnels.project_id')
    .groupBy('id', 'UserFunnels.path', 'Projects.slug', 'UserFunnels.id', 'Projects.id')
    .fetchAll()
    .run()

  return reply.send({ funnels: courseFunnels })
}
