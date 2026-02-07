export default async function(scope) {
  const { object, number, string, boolean } = scope.schema
  const {
    domainId,
    name,
    route,
    filters,
    active,
    neutralPageType,
    neutralPageUrl,
    neutralPageId,
    adPageType,
    adPageUrl,
    adPageId,
    options,
  } = scope.models.Cloaker.fields
  scope.get('/projects/:projectSlug/cloakers', {
    handler: list,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        page: number(),
        perPage: number(),
      }, {
        column: string(),
        order: string(),
        status: boolean(),
      }),
    },
  })

  scope.get('/projects/:projectSlug/cloakers/filters', {
    handler: filter,
    onRequest: scope.authorize,
    querystring: object({
    }, {
      status: boolean(),
    }),
  })

  scope.get('/projects/:projectSlug/cloakers/:cloakerRoute/duplicate', {
    handler: duplicate,
    onRequest: scope.authorize,
  })

  scope.post('/projects/:projectSlug/cloakers', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          active,
          domainId,
          name,
          route,
          filters,
          neutralPageType,
          adPageType,
          options,
        },
        {
          neutralPageUrl,
          neutralPageId,
          adPageUrl,
          adPageId,
        },
      ),
    },
  })

  scope.get('/projects/:projectSlug/cloakers/:cloakerRoute', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug/cloakers/:cloakerRoute', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          domainId,
          name,
          route,
          filters,
          active,
          neutralPageType,
          adPageType,
          options,
        },
        {
          neutralPageUrl,
          neutralPageId,
          adPageUrl,
          adPageId,
        },
      ),
    },
  })

  scope.delete('/projects/:projectSlug/cloakers/:cloakerRoute', {
    handler: destroy,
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
  const { projectSlug } = req.params
  const { id: userId } = req.session.user
  const {
    page = 1,
    perPage = 10,
    column = 'created_at',
    order = 'DESC',
    status = null,
  } = req.query

  const orderBy = await req.server.utils.orderBy(column, order)

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
  }

  if (status !== null) {
    where.active = status
  }

  const count = await req.server.models.Cloaker.query()
    .count()
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)
    .fetchAll()
    .run()

  const data = await req.server.models.Cloaker.query()
    .select(
      ...req.server.models.Cloaker.columns,
      'Projects.slug AS projectSlug',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where(where)
    .orderBy(orderBy)
    .paginate(page, perPage)
    .run()

  const cloakers = await req.server.formatters.paginateWithMeta({
    count,
    data,
    perPage,
  })

  let analyticsData = []
  if (data.length) {
    const analyticsResponse = await req.server.clickhouse.query({
      query: `SELECT
cloaker_id AS cloakerId,
countIfDistinct(visitor_id, allowed = TRUE) AS cloakersAllowed,
countIfDistinct(visitor_id, allowed = FALSE) AS cloakersBlocked
FROM CloakerAccess
WHERE cloaker_id in (${cloakers.data.map(({ id }) => `'${id}'`).join(',')})
GROUP BY cloaker_id`,
      format: 'JSONEachRow',
    })
    analyticsData = await analyticsResponse.json()
  }

  return reply.send({
    meta: cloakers.meta,
    data: cloakers.data.map((cloaker) => {
      const url = cloaker.domainName ? `${cloaker.domainName}/${cloaker.route}` : null
      const cloakerAnalytics = analyticsData.find(({ cloakerId }) => cloakerId === cloaker.id)
      const cloakersAllowed = cloakerAnalytics ? Number(cloakerAnalytics.cloakersAllowed) : 0
      const cloakersBlocked = cloakerAnalytics ? Number(cloakerAnalytics.cloakersBlocked) : 0
      const totalCloakersCount = cloakersAllowed + cloakersBlocked

      return { ...cloaker, totalCloakersCount, cloakersAllowed, cloakersBlocked, url }
    }),
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function filter(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user
  const { status = null } = req.query

  const conditions = {
    active: status,
  }

  const cloakerQuery = req.server.models.Cloaker.query()
    .select('active')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })

  req.server.utils.buildWhereInQuery({
    query: cloakerQuery,
    conditions,
  })

  const cloakers = await cloakerQuery.fetchAll().run()

  const cloakerFilters = {}

  cloakerFilters.status = req.server.utils.groupAndCountColumn({
    array: cloakers,
    column: 'active',
  })

  return reply.send({
    data: cloakerFilters,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function duplicate(req, reply) {
  const { projectSlug, cloakerRoute } = req.params
  const { id: userId } = req.session.user

  const [cloaker] = await req.server.models.Cloaker.query()
    .select(
      ...req.server.models.Cloaker.columns,
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      route: cloakerRoute,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const cloakers = await req.server.models.Cloaker.query()
    .where('name', 'like', `${cloaker.name}%`)
    .fetchAll()
    .run()

  let maxNumber = 2

  for (const item of cloakers) {
    const name = item.name.replace(cloaker.name, '')
    const numberMatch = name.match(/\d+$/)
    if (numberMatch) {
      const number = parseInt(numberMatch[0])
      if (number > maxNumber) {
        maxNumber = number + 1
      }
    }
  }

  const [cloakerCopy] = await req.server.models.Cloaker.create({
    domainId: cloaker.domainId,
    projectId: cloaker.projectId,
    name: `${cloaker.name} ${maxNumber}`,
    route: `${cloaker.route}${maxNumber}`,
    active: cloaker.active,
    filters: JSON.stringify(cloaker.filters),
    neutralPageType: cloaker.neutralPageType,
    neutralPageUrl: cloaker.neutralPageUrl,
    neutralPageId: cloaker.neutralPageId,
    adPageType: cloaker.adPageType,
    adPageUrl: cloaker.adPageUrl,
    adPageId: cloaker.adPageId,
    options: JSON.stringify(cloaker.options),
  })

  return reply.send({ cloakerCopy })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function register(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user
  const {
    active = true,
    domainId,
    name,
    route: rawRoute,
    filters,
    neutralPageType,
    neutralPageUrl,
    neutralPageId,
    adPageType,
    adPageUrl,
    adPageId,
    options,
  } = req.body

  await req.featureBlock({
    feature: 'cloakers',
  })

  validateRequiredFields(neutralPageType, neutralPageUrl, neutralPageId, 'Neutral Page')
  validateRequiredFields(adPageType, adPageUrl, adPageId, 'Ad Page')

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const route = await req.server.utils.createUniqueSlug({
    name: rawRoute,
    projectId: project.id,
    domainId,
  })

  const [cloaker] = await req.server.models.Cloaker.create({
    domainId,
    projectId: project.id,
    name,
    route,
    active,
    filters,
    neutralPageType,
    neutralPageUrl,
    neutralPageId,
    adPageType,
    adPageUrl,
    adPageId,
    options,
  })

  return reply.send({ cloaker })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { projectSlug, cloakerRoute } = req.params
  const { id: userId } = req.session.user

  const [cloaker] = await req.server.models.Cloaker.query()
    .select(
      ...req.server.models.Cloaker.columns,
      'Projects.name AS projectName',
      'Projects.slug AS projectSlug',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      route: cloakerRoute,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const isAdPageSet = isPageSet(cloaker.adPageType, cloaker.adPageId, cloaker.adPageUrl)
  const isNeutralPageSet = isPageSet(cloaker.neutralPageType, cloaker.neutralPageId, cloaker.neutralPageUrl)

  const canBeActivated = isAdPageSet && isNeutralPageSet

  const url = cloaker.domainName ? `${cloaker.domainName}/${cloaker.route}` : null

  return reply.send({
    cloaker: {
      ...cloaker,
      url,
      domainName: cloaker.domainName,
      projectName: cloaker.projectName,
      projectSlug,
      canBeActivated,
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function update(req, reply) {
  const { projectSlug, cloakerRoute } = req.params
  const { id: userId } = req.session.user

  const {
    domainId,
    name,
    route: rawRoute,
    filters,
    active,
    neutralPageType,
    neutralPageUrl,
    neutralPageId,
    adPageType,
    adPageUrl,
    adPageId,
    options,
  } = req.body

  await req.featureBlock({
    feature: 'cloakers',
  })

  validateRequiredFields(neutralPageType, neutralPageUrl, neutralPageId, 'Neutral Page')
  validateRequiredFields(adPageType, adPageUrl, adPageId, 'Ad Page')

  const [currentCloaker] = await req.server.models.Cloaker.query()
    .select(
      'id',
      'project_id',
      'Domains.name AS domainName',
      'Domains.id AS domainId',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      route: cloakerRoute,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const route = await req.server.utils.createUniqueSlug({
    name: rawRoute,
    projectId: currentCloaker.projectId,
    domainId,
    currentSlug: cloakerRoute,
    currentDomainId: currentCloaker.domainId,
  })

  const [cloaker] = await req.server.models.Cloaker.updateById(
    {
      id: currentCloaker.id,
    },
    {
      domain_id: domainId,
      name,
      route,
      active,
      filters: JSON.stringify(filters),
      neutral_page_type: neutralPageType,
      neutral_page_url: neutralPageUrl,
      neutral_page_id: neutralPageId,
      ad_page_type: adPageType,
      ad_page_url: adPageUrl,
      ad_page_id: adPageId,
      options: JSON.stringify(options),
    })

  await req.server.invalidatePageServerCache({ domainName: currentCloaker.domainName, pagePath: cloakerRoute })

  return reply.send({ cloaker })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function destroy(req, reply) {
  const { projectSlug, cloakerRoute } = req.params
  const { id: userId } = req.session.user

  const [cloaker] = await req.server.models.Cloaker.query()
    .select(
      'route',
      'project_id',
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      route: cloakerRoute,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  await req.server.invalidatePageServerCache({ domainName: cloaker.domainName, pagePath: cloakerRoute })

  await req.server.models.Cloaker.deleteByRoute({
    route: cloakerRoute,
    projectId: cloaker.projectId,
  })

  return reply.send({ ok: true })
}

function isPageSet(pageType, pageId, pageUrl) {
  switch (pageType) {
    case 'page':
      return pageId !== null
    case 'embed':
    case 'redirect':
      return pageUrl !== null
    default:
      return false
  }
}

const validateRequiredFields = (type, url, id, fieldType) => {
  switch (type) {
    case 'page':
      if (!id) {
        throw new Error(`${fieldType} ID needed`)
      }
      break
    case 'embed':
    case 'redirect':
      if (!url) {
        throw new Error(`${fieldType} URL needed`)
      }
      break
  }
}
