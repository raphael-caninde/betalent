import { randomUUID } from 'node:crypto'

export default async function(scope) {
  scope.post('/externals/leads/:pageId', {
    handler: register,
    schema: {
      body: scope.models.Lead.schema(
        'fullName',
        'email',
        'telephone',
      ),
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function register(req, reply) {
  const { pageId } = req.params
  const body = req.body
  const queryStrings = req.query

  const [page] = await req.server.models.Page.query()
    .select(
      'slug',
      'configs',
      'project_id',
      'Projects.owner_id AS ownerId',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({ id: pageId })
    .fetch()
    .run()

  const [project] = await req.server.models.Project.query()
    .where({
      id: page.projectId,
    })
    .fetch()
    .run()

  await req.server.models.Lead.query()
    .insert({
      id: randomUUID(),
      page_id: pageId,
      owner_id: project.ownerId,
      full_name: body.fullName || body.name,
      email: body.email,
      telephone: body.phone || body.telephone,
      configs: JSON.stringify({
        queryStrings,
        _cm: req._cm,
      }),
    })
    .run()

  await req.server.dispatcher.dispatch(
    'crm.lead.create.v1',
    {
      visitorId: req._cm,
      ownerId: project.ownerId,
      projectId: project.id,
      pageId,
      fullName: body.fullName || body.name,
      email: body.email,
      telephone: body.phone || body.telephone,
    })

  // legacy compatibility
  if (queryStrings?.redirect_link) {
    return reply.redirect(queryStrings.redirect_link)
  }

  return reply.redirect(page.configs.formRedirectUrl)
}
