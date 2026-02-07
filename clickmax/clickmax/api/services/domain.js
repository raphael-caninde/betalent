import { randomUUID } from 'node:crypto'
const ONE_MINUTE = 1000 * 60

export default async function(scope) {
  const { object, string, number } = scope.schema
  const {
    pageId,
    options,
    projectId,
  } = scope.models.Domain.fields

  scope.get('/domains', {
    handler: list,
    onRequest: scope.authorize,
    querystring: object({
      page: number(),
      perPage: number(),
    }, {
      column: string(),
      order: string(),
      projectId: string(),
      origin: string(),
      status: string(),
    }),
  })

  scope.get('/domains/filters', {
    handler: filter,
    onRequest: scope.authorize,
    querystring: object({
    }, {
      projectId: string(),
      origin: string(),
      status: string(),
    }),
  })

  scope.get('/domains/:domainId', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.post('/domains', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object({
        name: string(),
      }, {
        projectSlug: string(),
      }),
    },
  })

  scope.put('/domains/:domainId', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          pageId,
          projectId,
        },
        {
          options,
        },
      ),
    },
  })

  scope.delete('/domains/:domainId', {
    handler: disconnect,
    onRequest: scope.authorize,
  })

  scope.delete('/domains/:domainId/exclude', {
    handler: destroy,
    onRequest: scope.authorize,
  })

  scope.post('/domains/entri', {
    handler: entri,
    onRequest: scope.authorize,
  })

  scope.post('/domains/:domainId/resellerclub', {
    handler: resellerclub,
    onRequest: scope.authorize,
  })

  scope.post('/domains/resellersubdomain', {
    handler: resellerSubdomain,
    onRequest: scope.authorize,
    schema: {
      body: scope.models.Domain.schema(
        'name',
      ),
    },
  })

  scope.post('/domains/:domainId/connect', {
    handler: connectDomain,
    onRequest: scope.authorize,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function list(req, reply) {
  const { id: userId } = req.session.user
  const {
    page = 1,
    perPage = 10,
    column = 'created_at',
    order = 'DESC',
    projectId = null,
    origin = null,
    status = null,
  } = req.query

  const orderBy = await req.server.utils.orderBy(column, order)

  const where = {
    owner_id: userId,
  }

  const conditions = {
    project_id: projectId,
    origin,
    status,
  }

  const countQuery = req.server.models.Domain.query()
    .count()
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)

  const dataQuery = req.server.models.Domain.query()
    .select(
      ...req.server.models.Domain.columns,
      'Projects.name AS projectName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)

  req.server.utils.buildWhereInQuery({
    query: countQuery,
    conditions,
  })

  req.server.utils.buildWhereInQuery({
    query: dataQuery,
    conditions,
  })

  const count = await countQuery
    .fetchAll()
    .run()

  const data = await dataQuery
    .orderBy(orderBy)
    .paginate(page, perPage)
    .run()

  const domains = await req.server.formatters.paginateWithMeta({
    count,
    data,
    perPage,
  })

  return reply.send(domains)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function filter(req, reply) {
  const { id: userId } = req.session.user
  const { projectId = null, origin = null, status = null } = req.query

  const conditions = {
    project_id: projectId,
    origin,
    status,
  }

  const domainsQuery = req.server.models.Domain.query()
    .select('origin', 'status', 'project_id')
    .where({
      owner_id: userId,
    })

  req.server.utils.buildWhereInQuery({
    query: domainsQuery,
    conditions,
  })

  const domains = await domainsQuery.fetchAll().run()

  const projectIds = domains.map(domain => domain.projectId)
  const projects = await req.server.models.Project.findAllIn({ id: projectIds })

  const domainFilters = {}

  domainFilters.origin = req.server.utils.groupAndCountColumn({
    array: domains,
    column: 'origin',
  })

  const projectNames = {}
  projects.forEach((project) => {
    projectNames[project.id] = project.name
  })

  domainFilters.project = req.server.utils.groupAndCountColumn({
    array: domains,
    column: 'projectId',
  })

  domainFilters.project = domainFilters.project.map(projectGroup => ({
    key: projectGroup.key,
    name: projectNames[projectGroup.key] || null,
    count: projectGroup.count,
  }))

  domainFilters.status = req.server.utils.groupAndCountColumn({
    array: domains,
    column: 'status',
  })

  return reply.send({
    data: domainFilters,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { domainId } = req.params
  const { id: userId } = req.session.user

  const [domain] = await req.server.models.Domain.query()
    .select(
      ...req.server.models.Domain.columns,
      'Projects.slug AS projectSlug',
      'Pages.name AS domainName',
      'Pages.id AS pageId',
      'Pages.project_id AS pageProjectId',
      'Pages.name AS pageName',
      'Pages.slug AS pageSlug',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Page, 'id', 'page_id')
    .where({
      id: domainId,
      owner_id: userId,
    })
    .fetch()
    .run()

  const [pageProject] = await req.server.models.Project.query()
    .select('slug')
    .where('id', domain.pageId ?? null)
    .fetch()
    .run()

  return reply.send({
    domain: {
      ...domain,
      projectSlug: domain.projectSlug ?? null,
      page: {
        id: domain.pageId,
        projectId: domain.pageProjectId,
        name: domain.pageName,
        slug: domain.pageSlug,
        imageUrl: await req.server.utils.checkImage({
          url: `${domain.pageProjectId}/${domain.pageId}/thumbnail.png`,
        }),
        projectSlug: pageProject?.slug,
      },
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
  const { name, projectSlug } = req.body
  const { id: userId } = req.session.user

  const [domainIsNotUnique] = await req.server.models.Domain.query()
    .where({
      name,
    })
    .fetch()
    .run()

  if (domainIsNotUnique) {
    throw new Error('UNIQUE: : name')
  }

  const payload = {
    userId,
    name,
    origin: 'external',
  }

  if (projectSlug) {
    const [project] = await req.server.models.Project.query()
      .select('id', 'setup')
      .where({
        slug: projectSlug,
        owner_id: userId,
      })
      .fetch()
      .run()

    payload.projectId = !project.setup.useClickmaxDomain ? project?.id : null
  }

  const [domain] = await req.server.models.Domain.create(payload)

  req.server.queues.domain.add(
    'propagated',
    {
      domainId: domain.id,
      domainName: domain.name,
    },
    {
      attempts: 13,
      backoff: {
        type: 'exponential',
        delay: ONE_MINUTE, // 1 2 4 8 16 32 64 128 256 512 1024 2048 (somando tudo ~68h)
      },
    },
  )

  return reply.send({ domain })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function update(req, reply) {
  const { domainId } = req.params
  const { pageId, projectId, options: newOptions } = req.body
  const { id: userId } = req.session.user

  const [currentDomain] = await req.server.models.Domain.findByIdAndOwner({
    id: domainId,
    ownerId: userId,
  })

  const options = {
    ...currentDomain.options,
    ...newOptions,
  }

  const [domain] = await req.server.models.Domain.updateBy(
    {
      id: domainId,
      userId,
    },
    {
      options: JSON.stringify(options),
      page_id: pageId || undefined,
      project_id: projectId || undefined,
    },
  )

  if (!projectId && currentDomain.projectId) {
    const [
      [domainProject],
      domainFunnels,
      domainPage,
      domainCloaker,
    ] = await Promise.all([
      req.server.models.Domain.query()
        .where({
          project_id: currentDomain.projectId,
          origin: 'clickmax',
        })
        .fetch()
        .run(),
      req.server.models.Funnel.query()
        .where('domain_id', domainId)
        .fetchAll()
        .run(),
      req.server.models.Page.query()
        .where('domain_id', domainId)
        .fetchAll()
        .run(),
      req.server.models.Cloaker.query()
        .where('domain_id', domainId)
        .fetchAll()
        .run(),
    ])

    await req.server.db.tx(async(transaction) => {
      await req.server.utils.unpublishData({
        domains: [domain],
        funnels: domainFunnels,
        pages: domainPage,
        cloakers: domainCloaker,
        transaction,
        deleteData: false,
      })

      await req.server.utils.publishData({
        domain: domainProject,
        funnels: domainFunnels,
        pages: domainPage,
        cloakers: domainCloaker,
        transaction,
      })
    })
  } else if (projectId && !currentDomain.projectId) {
    await req.server.models.Domain.updateBy(
      {
        id: domainId,
        userId,
      },
      {
        status: 'connecting',
      },
    )

    req.server.queues.domain.add(
      'propagated',
      {
        domainId: domain.id,
        domainName: domain.name,
      },
      {
        attempts: 2,
        backoff: 1000,
      },
    )
  } else {
    const pages = await req.server.models.Page.query()
      .select('id')
      .where('domain_id', domainId)
      .fetchAll()
      .run()
    for await (const page of pages) {
      await req.server.invalidatePageServerCache({ pageId: page.id })
    }
  }

  return reply.send({ domain })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function disconnect(req, reply) {
  const { domainId } = req.params
  const { id: userId } = req.session.user

  const [domain] = await req.server.models.Domain.findByIdAndOwner({
    id: domainId,
    ownerId: userId,
  })

  if (!domain) {
    return reply.notFound('domain')
  } else if (domain.origin !== 'external') {
    return reply.forbidden('Cannot delete internal domain')
  }

  const [
    [domainProject],
    domainFunnels,
    domainPage,
    domainCloaker,
  ] = await Promise.all([
    req.server.models.Domain.query()
      .where({
        project_id: domain.projectId,
        origin: 'clickmax',
      })
      .fetch()
      .run(),
    req.server.models.Funnel.query()
      .where('domain_id', domainId)
      .fetchAll()
      .run(),
    req.server.models.Page.query()
      .where('domain_id', domainId)
      .fetchAll()
      .run(),
    req.server.models.Cloaker.query()
      .where('domain_id', domainId)
      .fetchAll()
      .run(),
  ])

  await req.server.db.tx(async(transaction) => {
    await req.server.utils.unpublishData({
      domains: domain,
      funnels: domainFunnels,
      pages: domainPage,
      cloakers: domainCloaker,
      transaction,
      deleteData: false,
    })

    await req.server.utils.publishData({
      domain: domainProject,
      funnels: domainFunnels,
      pages: domainPage,
      cloakers: domainCloaker,
      transaction,
    })
  })

  await req.server.models.Domain.disconnectBy({
    id: domainId,
    userId,
  })

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function entri(req, reply) {
  await req.featureBlock({
    feature: 'domains',
  })

  const entri = new req.server.Entri()

  const entriData = await entri.getRegisterData()

  return reply.send({
    ...entriData,
    userId: JSON.stringify({ u: req.session.user.id, e: env.CLICKMAX_ENV }),
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function resellerSubdomain(req, reply) {
  const { name } = req.body
  const { id: userId } = req.session.user

  await req.featureBlock({
    feature: 'domains',
  })

  const [, subdomain, domainName] = /^([^\.]+)\.(.*)$/.exec(name)

  const [[domain], [duplicatedDomain]] = await Promise.all([
    req.server.models.Domain.query()
      .where({ owner_id: userId })
      .where(builder =>
        builder
          .where({ name: domainName })
          .orWhere({ name: `www.${domainName}` }),
      )
      .fetch()
      .run(),
    req.server.models.Domain.find({
      name,
    }),
  ])

  if (domain && domain.reseller && !duplicatedDomain) {
    const [domain] = await req.server.models.Domain.create({
      id: randomUUID(),
      name,
      userId,
      status: 'connecting',
      origin: 'external',
      reseller: true,
    })
    req.server.queues.domain.add('resellersubdomain', {
      domainId: domain.id,
      domainName,
      host: subdomain,
    })

    return reply.send({ ok: true }).status(201)
  }

  return reply.send({ ok: true }).status(200)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function resellerclub(req, reply) {
  const { domainId } = req.params
  const { id: userId } = req.session.user

  const [domain] = await req.server.models.Domain.query()
    .select('id', 'name')
    .where({
      owner_id: userId,
      id: domainId,
    })
    .fetch()
    .run()

  await req.server.models.Domain.query()
    .where({
      owner_id: userId,
      id: domainId,
    })
    .update({
      status: 'connecting',
      name: `www.${domain.name.replace('www.', '')}`,
    })
    .run()

  req.server.queues.domain.add('resellerclub', {
    domainId,
    domainName: `www.${domain.name.replace('www.', '')}`,
  })

  req.server.queues.domain.add(
    'propagated',
    {
      domainId: domain.id,
      domainName: `www.${domain.name.replace('www.', '')}`,
    },
    {
      attempts: 13,
      backoff: {
        type: 'exponential',
        delay: ONE_MINUTE, // 1 2 4 8 16 32 64 128 256 512 1024 2048 (somando tudo ~68h)
      },
    },
  )

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function connectDomain(req, reply) {
  const { domainId } = req.params
  const { id: userId } = req.session.user

  let [domain] = await req.server.models.Domain.query()
    .select('id', 'name', 'options')
    .where({
      owner_id: userId,
      id: domainId,
    })
    .fetch()
    .run()

  let formattedName = domain.name
  if (domain?.options?.ip && !domain.name.includes('www.')) {
    formattedName = `www.${domain.name}`
  }

  [domain] = await req.server.models.Domain.updateBy(
    {
      id: domain.id,
      userId,
    },
    {
      name: formattedName,
      status: 'connecting',
    },
  )

  req.server.queues.domain.add(
    'propagated',
    {
      domainId: domain.id,
      domainName: domain.name,
    },
    {
      attempts: 2,
      backoff: 1000,
    },
  )
  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function destroy(req, reply) {
  const { domainId } = req.params
  const { id: userId } = req.session.user

  const [domain] = await req.server.models.Domain.query()
    .select('id', 'name')
    .where({
      owner_id: userId,
      id: domainId,
    })
    .fetch()
    .run()

  if (!domain) {
    return reply.notFound('domain')
  }

  await req.server.models.Domain.deleteBy({
    id: domainId,
    userId,
    name: domain.name,
  })

  return reply.send({ ok: true })
}
