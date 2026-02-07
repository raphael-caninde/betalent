import { createObjectCsvStringifier } from 'csv-writer'

export default async function(scope) {
  const { object, number, string } = scope.schema

  scope.get('/leads', {
    handler: list,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        page: number(),
        perPage: number(),
      }, {
        column: string(),
        order: string(),
        projectId: string(),
      }),
    },
  })

  scope.get('/leads/filters', {
    handler: filter,
    onRequest: scope.authorize,
    querystring: object({
    }, {
      projectId: string(),
    }),
  })

  scope.get('/leads/csv', {
    handler: csv,
    onRequest: scope.authorize,
    schema: {
      querystring: object({}, {
        page: number(),
        perPage: number(),
        column: string(),
        order: string(),
        projectId: string(),
      }),
    },
  })

  scope.get('/leads/limit', {
    handler: show,
    onRequest: scope.authorize,
  })
}

async function returnLeadsArray({
  models,
  utils,
  leadsLimit,
  userId,
  page,
  perPage,
  column,
  order,
  projectId,
}) {
  const orderBy = await utils.orderBy(column, order)

  const conditions = {
    'Projects.id': projectId,
  }

  const leadsQuery = models.Lead.query()
    .select(
      'id',
      'full_name',
      'email',
      'telephone',
      'page_id',
      'created_at',
      'Projects.name AS projectName',
      'Projects.slug AS projectSlug',
      'Pages.slug AS pageSlug',
    )
    .leftJoin(models.Page, 'id', 'page_id')
    .leftJoin(models.Project, 'id', 'Pages.project_id')
    .orderBy(orderBy)
    .where('owner_id', userId)

  const leadsCountQuery = models.Lead.query()
    .count()
    .leftJoin(models.Page, 'id', 'page_id')
    .leftJoin(models.Project, 'id', 'Pages.project_id')
    .where('owner_id', userId)

  await utils.buildWhereInQuery({
    query: leadsQuery,
    conditions,
  })

  await utils.buildWhereInQuery({
    query: leadsCountQuery,
    conditions,
  })

  if (page !== null && perPage !== null) {
    leadsQuery.paginate(page, perPage)
  } else {
    leadsQuery.fetchAll()
  }

  let leadsCount = 0
  let leads = []

  if (leadsLimit) {
    let subquery
    ;[leadsCount, subquery] = await Promise.all([
      leadsCountQuery.fetchAll().run(),
      models.Lead.query()
        .select('id')
        .orderBy('created_at', 'ASC')
        .where('owner_id', userId)
        .limit(leadsLimit)
        .fetchAll()
        .run(),
    ])

    const limitedLeadsIds = subquery.map(lead => lead.id)

    if (leadsLimit < leadsCount) {
      leadsQuery.whereIn('id', limitedLeadsIds)
      leadsCount = leadsLimit
    }

    leads = await leadsQuery.run()
  } else {
    [leadsCount, leads] = await Promise.all([
      leadsCountQuery.fetchAll().run(),
      leadsQuery.run(),
    ])
  }

  return { leads, leadsCount }
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function list(req, reply) {
  const {
    page,
    perPage,
    column = 'created_at',
    order = 'DESC',
    projectId = null,
  } = req.query
  const { id: userId } = req.session.user

  const leadsLimit = await req.getFeatureCount({
    feature: 'leads',
  })

  const { leads, leadsCount } = await returnLeadsArray({
    models: req.server.models,
    utils: req.server.utils,
    leadsLimit,
    userId,
    page,
    perPage,
    column,
    order,
    projectId,
  })

  return reply.send({
    countPages: Math.ceil(leadsCount / perPage),
    countItens: leadsCount,
    leads,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  await req.featureBlock({
    feature: 'leads',
  })

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function filter(req, reply) {
  const { id: userId } = req.session.user
  const { projectId = null } = req.query

  const conditions = {
    'Projects.id': projectId,
  }

  const leadsQuery = req.server.models.Lead.query()
    .select(
      'id',
      'Projects.id AS projectId',
    )
    .leftJoin(req.server.models.Page, 'id', 'page_id')
    .leftJoin(req.server.models.Project, 'id', 'Pages.project_id')
    .where({
      owner_id: userId,
    })

  await req.server.utils.buildWhereInQuery({
    query: leadsQuery,
    conditions,
  })

  const leads = await leadsQuery.fetchAll().run()

  const projectIds = leads.map(lead => lead.projectId)
  const projects = await req.server.models.Project.findAllIn({ id: projectIds })

  const leadsFilters = {}

  const projectNames = {}
  projects.forEach((project) => {
    projectNames[project.id] = project.name
  })

  leadsFilters.project = await req.server.utils.groupAndCountColumn({
    array: leads,
    column: 'projectId',
  })

  leadsFilters.project = leadsFilters.project.map(projectGroup => ({
    key: projectGroup.key,
    name: projectNames[projectGroup.key] || null,
    count: projectGroup.count,
  }))

  return reply.send({
    data: leadsFilters,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function csv(req, reply) {
  const {
    page = null,
    perPage = null,
    column = 'created_at',
    order = 'DESC',
    projectId = null,
  } = req.query
  const { id: userId } = req.session.user

  const leadsLimit = await req.getFeatureCount({
    feature: 'leads',
  })

  const { leads } = await returnLeadsArray({
    models: req.server.models,
    utils: req.server.utils,
    leadsLimit,
    userId,
    page,
    perPage,
    column,
    order,
    projectId,
  })

  const date = (new Date()).getTime()

  const filename = `leads_${userId.replace(/-/g, '')}_${date}.csv`

  if (leads.length > 0) {
    const csvStringifier = createObjectCsvStringifier({
      path: filename,
      header: [
        { id: 'fullName', title: 'Full Name' },
        { id: 'email', title: 'Email' },
        { id: 'telephone', title: 'Telefone' },
        { id: 'createdAt', title: 'Data' },
        { id: 'projectSlug', title: 'Slug do Projeto' },
        { id: 'pageSlug', title: 'Slug da pagina' },
      ],
    })
    const csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(leads)

    reply.header('Content-Type', 'text/csv')
    reply.header('Content-Disposition', `'attachment; filename=${filename}`)
    return reply.send(csvContent).status(200)
  }
}
