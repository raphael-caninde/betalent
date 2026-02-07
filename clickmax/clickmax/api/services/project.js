export default async function(scope) {
  const { object, string, boolean, array } = scope.schema

  scope.get('/projects', {
    handler: list,
    onRequest: scope.authorize,
  })

  scope.post('/projects', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object({
        name: string(),
      }),
    },
  })

  scope.post('/projects-affiliates', {
    handler: registerAffiliateProjects,
    onRequest: scope.authorize,
    schema: {
      body: object({
        ownerId: string(),
        sourceProjectId: string(),
        sourcePagesIds: array(string()),
        sourceFunnelsIds: array(string()),
      }),
    },
  })
  scope.post('/projects-affiliates/internal', {
    handler: registerAffiliateProjects,
    onRequest: scope.duplicationAuthorize,
    schema: {
      body: object({
        isInternalDuplication: boolean(),
        affiliateId: string(),
        ownerId: string(),
        sourceProjectId: string(),
        sourcePagesIds: array(string()),
        sourceFunnelsIds: array(string()),
      }),
    },
  })

  scope.get('/projects/:projectSlug', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.get('/projects/:projectSlug/domains', {
    handler: domains,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          name: string(),
        },
        {
          setup: object({
            confirmedWebhook: boolean(),
            checkoutLink: string(true),
            useClickmaxDomain: boolean(),
            funnelId: string(true),
          }),
        },
      ),
    },
  })

  scope.delete('/projects/:projectSlug', {
    handler: destroy,
    onRequest: scope.authorize,
  })

  scope.delete('/projects/destroy-affiliates', {
    handler: destroyAffiliates,
    onRequest: scope.authorize,
    schema: {
      body: array(
        object({
          affiliateId: string(),
          affiliateProjectId: string(),
        }),
      ),
    },
  })

  scope.post('/projects/verify', {
    handler: verify,
    onRequest: scope.authorize,
    schema: {
      body: scope.models.Project.schema('name'),
    },
  })

  scope.put('/projects/:projectSlug/cover-image', {
    handler: coverImage,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.put('/projects/:projectSlug/icon-image', {
    handler: iconImage,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.patch('/projects/:projectSlug/set-default', {
    handler: setDefaultProject,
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
    affiliated = false,
  } = req.query

  const orderBy = await req.server.utils.orderBy(column, order)

  const projects = await req.server.models.Project.query()
    .select('id', 'name', 'owner_id', 'slug', 'image_icon_url', 'created_at')
    .count('distinct Funnels.id', 'FunnelCount')
    .count('distinct Pages.id', 'PageCount')
    .count('distinct Cloakers.id', 'CloakerCount')
    .leftJoin(req.server.models.Funnel, 'project_id', 'id')
    .leftJoin(req.server.models.Page, 'project_id', 'id')
    .leftJoin(req.server.models.Cloaker, 'project_id', 'id')
    .where({ owner_id: userId })
    .where({ is_imported: affiliated })
    .groupBy('id')
    .orderBy(orderBy)
    .paginate(page, perPage)
    .run()

  const countQuery = await req.server.models.Project.query()
    .count()
    .where({ owner_id: userId })
    .where({ is_imported: affiliated })
    .fetchAll()
    .run()

  const result = await req.server.formatters.paginateWithMeta({
    count: countQuery,
    data: projects,
    perPage,
  })

  return reply.send({ meta: result.meta, data: result.data })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function register(req, reply) {
  const { name: projectName } = req.body
  const { id: ownerId } = req.session.user

  await req.featureBlock({ feature: 'projects' })

  return reply.send(
    await req.server.utils.createProject({ projectName, ownerId }),
  )
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 */
async function registerAffiliateProjects(req, reply) {
  let cookie
  let duplicatedProject
  let duplicatedDomain
  let duplicatedPages = []
  let duplicatedFunnels = []
  let duplicatedCloakers = []

  const {
    ownerId,
    affiliateId,
    sourceProjectId,
    sourcePagesIds,
    sourceFunnelsIds,
    sourceCloakersIds,
    isInternalDuplication,
  } = req.body

  if (!isInternalDuplication) {
    cookie = req.headers.cookie
    await req.featureBlock({ feature: 'projects' })
  }

  // Find name and slug from source project
  const [response] = await req.server.models.Project.query()
    .select('name', 'slug')
    .where({ id: sourceProjectId })
    .fetch()
    .run()
  const { name: projectName, slug: projectSlug } = response

  await req.server.db.tx(async(transaction) => {
    // Import source project to affiliate user projects
    const response = await req.server.utils.createProject({
      projectName,
      ownerId,
      affiliateId,
      projectSlug,
      transaction,
    })
    duplicatedProject = response.project
    duplicatedDomain = response.domain

    // Duplicate selected pages
    if (sourcePagesIds.length) {
      duplicatedPages = await req.server.utils.duplicatePagesForAffiliation({
        affiliateId,
        sourcePagesIds,
        duplicatedProjectId: duplicatedProject.id,
        duplicatedDomain,
        transaction,
        cookie,
        isFunnelDuplication: false,
      })
    }

    // Duplicate selected cloakers
    if (sourceCloakersIds.length) {
      duplicatedCloakers =
        await req.server.utils.duplicateCloakersForAffiliation({
          duplicatedProjectId: duplicatedProject.id,
          duplicatedDomain,
          sourceCloakersIds,
          duplicatedPages,
          transaction,
        })
    }

    // Duplicate selected funnels
    if (sourceFunnelsIds.length) {
      duplicatedFunnels = await req.server.utils.duplicateFunnelsForAffiliation(
        {
          affiliateId,
          duplicatedProjectId: duplicatedProject.id,
          sourceFunnelsIds,
          duplicatedDomain,
          cookie,
          transaction,
          ownerId,
        },
      )
    }
  })

  return reply.send({
    duplicatedProject,
    duplicatedDomain,
    duplicatedPages,
    duplicatedFunnels,
    duplicatedCloakers,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function show(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user

  const [project] = await req.server.models.Project.query()
    .select(
      ...req.server.models.Project.columns,
    )
    .count('distinct Funnels.id', 'FunnelCount')
    .count('distinct Pages.id', 'PageCount')
    .count('distinct Cloakers.id', 'CloakerCount')
    .leftJoin(req.server.models.Funnel, 'project_id', 'id')
    .leftJoin(req.server.models.Page, 'project_id', 'id')
    .leftJoin(req.server.models.Cloaker, 'project_id', 'id')
    .where({
      'Projects.slug': projectSlug,
      owner_id: userId,
    })
    .groupBy('id')
    .fetch()
    .run()

  let config = null
  try {
    const affiliatesURL = env.CLICKMAX_AFFILIATES_API_URL
    const response = await fetch(`${affiliatesURL}/configs/${project.id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.cookie,
      },
    })
    config = await response.json()
  } catch (error) {
    console.error('An error occurred:', error)
  }

  return reply.send({ project: { ...project, isConfigActive: config?.isActive ?? false } })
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

  const domains = await req.server.models.Domain.query()
    .select(
      'id',
      'page_id',
      'project_id',
      'owner_id',
      'name',
      'origin',
      'status',
      'created_at',
      'updated_at',
    )
    .count('Funnels.id', 'funnelCount')
    .count('Pages.id', 'pageCount')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Funnel, 'domain_id', 'id')
    .leftJoin(req.server.models.FunnelNode, 'funnel_id', 'Funnels.id')
    .leftJoin(req.server.models.Page, 'id', 'FunnelNodes.page_id')
    .where({
      'Projects.slug': projectSlug,
      owner_id: userId,
    })
    .groupBy('id')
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
async function update(req, reply) {
  const { projectSlug } = req.params
  const { name, setup } = req.body
  const { id: userId } = req.session.user

  const [hasProject] = await req.server.models.Project.verifyIfExists({
    name,
    userId,
  })

  const [currentProject] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  if (hasProject && currentProject.name !== name) {
    throw new Error('UNIQUE: : name')
  }

  const payload = {
    name,
  }

  if (setup) {
    payload.setup = setup

    if (currentProject.setup.checkoutLink !== setup.checkoutLink) {
      const funnelNodes = await req.server.models.FunnelNode.findAll({
        funnel_id: setup.funnelId,
      })

      const pageIds = funnelNodes
        .map(funnelNode => funnelNode.pageId)
        .filter(pageId => pageId !== null)

      await req.server.models.Page.query()
        .whereIn('id', pageIds)
        .updateJsonKey({
          configs: { checkoutLink: setup.checkoutLink },
        })
        .run()

      const pagesToClearCache = []
      pageIds.forEach((id) => {
        pagesToClearCache.push(
          new Promise((resolve, reject) => {
            req.server
              .invalidatePageServerCache({ pageId: id })
              .then(resolve)
              .catch(reject)
          }),
        )
      })

      await Promise.all(pagesToClearCache)
    }
  }

  const [project] = await req.server.models.Project.updateBySlug(
    {
      userId,
      slug: projectSlug,
    },
    payload,
  )

  const oldFields = {
    name: currentProject.name,
  }

  const newFields = {
    name: project.name,
  }

  if (!req.server.lodash.isEqual(oldFields, newFields)) {
    req.server.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId: userId,
        trigger: 'PROJECT_EDITED',
        body: {
          oldFields,
          newFields,
        },
      },
      {
        attempts: 1,
      },
    )
  }

  return reply.send({ project })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function destroy(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const result = await req.server.utils.destroyProject({
    project,
    projectSlug,
    userId,
    cookie: req.headers.cookie,
    isAffiliateDeleteByOwner: false,
  })

  return result.status === 200 ? reply.send({ ok: true }) : reply.status(500).send({ error: reply.error })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function destroyAffiliates(req, reply) {
  const affiliatesProjects = req.body

  const deletePromises = affiliatesProjects.map(async(affiliateProject) => {
    const { affiliateId, affiliateProjectId } = affiliateProject

    const [project] = await req.server.models.Project.findById({
      id: affiliateProjectId,
      ownerId: affiliateId,
    })

    return req.server.utils.destroyProject({
      project,
      projectSlug: project.slug,
      userId: affiliateId,
      cookie: req.headers.cookie,
      isAffiliateDeleteByOwner: true,
    })
  })

  const results = await Promise.all(deletePromises)

  return results.every(result => result.status === 200) ? reply.send({ ok: true }) : reply.status(500).send({ ok: false })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function verify(req, reply) {
  const { name } = req.body
  const { id: userId } = req.session.user

  const [hasProject] = await req.server.models.Project.verifyIfExists({
    name,
    userId,
  })

  if (hasProject) {
    throw new Error('UNIQUE: : name')
  }

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function coverImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug } = req.params
  const { mimetype } = req.body

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })
  const filename = `${userId}/cover/${project.id}`
  const signedUrl = req.server.s3.projects.generateSignedUrl({
    filename,
    mimetype,
  })
  const finalUrl = req.server.s3.projects.getUrl(filename)
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  await req.server.models.Project.updateBySlug(
    {
      userId,
      slug: projectSlug,
    },
    {
      image_cover_url: finalUrl,
    },
  )
  reply.code(200).send({ signedUrl, filename, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function iconImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug } = req.params
  const { mimetype } = req.body

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })
  const filename = `${userId}/icon/${project.id}`
  const signedUrl = req.server.s3.projects.generateSignedUrl({
    filename,
    mimetype,
  })
  const finalUrl = req.server.s3.projects.getUrl(filename)
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  await req.server.models.Project.updateBySlug(
    {
      userId,
      slug: projectSlug,
    },
    {
      image_icon_url: finalUrl,
    },
  )
  reply.code(200).send({ signedUrl, filename, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function setDefaultProject(req, reply) {
  const { projectSlug } = req.params
  const { id: userId } = req.session.user

  try {
    const [project] = await req.server.models.Project.findBySlug({
      slug: projectSlug,
      ownerId: userId,
    })

    if (!project) {
      return reply.status(404).send({ error: 'Project not found.' })
    }

    const updatedProject = await req.server.models.Project.setDefaultProject({
      ownerId: userId,
      project,
    })

    return reply.send({ ok: true, project: updatedProject })
  } catch (error) {
    req.log.error(error)
    return reply.status(500).send({ error: 'Error setting project as default.' })
  }
}
