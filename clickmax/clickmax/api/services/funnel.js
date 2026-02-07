import { randomUUID } from 'node:crypto'
import LZUTF8 from 'lzutf8'
import {
  funnelTypes,
  funnelCategories,
  pagePublishConfig,
} from '@clickmax/config'
import { paginateToLimitOffset, paginate } from '@clickmax/base-models'

export default async function(scope) {
  const {
    domainId,
    projectId,
    name,
    description,
    path,
    active,
    uniqueShare,
    sharedName,
  } = scope.models.Funnel.fields
  const { object, number, boolean, string, array, values } = scope.schema

  scope.get('/projects/:projectSlug/funnels', {
    handler: list,
    onRequest: scope.authorize,
    querystring: object(
      {
        page: number(),
        perPage: number(),
      },
      {
        column: string(),
        order: string(),
        status: boolean(),
      },
    ),
  })

  scope.get('/projects/:projectSlug/funnels/filters', {
    handler: filter,
    onRequest: scope.authorize,
    querystring: object(
      {},
      {
        status: boolean(),
      },
    ),
  })

  scope.get('/funnels/templates', {
    handler: templates,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        page: number(),
        perPage: number(),
      },
      {
        category: values(Object.keys(funnelCategories)),
        type: values(Object.keys(funnelTypes)),
      },
      ),
    },
  })

  scope.post('/projects/:projectSlug/funnels', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          domainId,
          name,
          path,
        },
        {
          description,
          active,
          productId: string(),
          category: values(Object.keys(funnelCategories)),
          type: values(Object.keys(funnelTypes)),
          videos: array(),
          steps: number(),
          showVideos: boolean(),
        },
      ),
    },
  })

  scope.post('/projects/:projectSlug/funnels/template', {
    handler: useTemplate,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          templateId: string(),
          domainId,
          name,
          description,
          path,
          active,
        },
        {
          category: values(Object.keys(funnelCategories)),
          type: values(Object.keys(funnelTypes)),
          packId: string(),
        },
      ),
    },
  })

  scope.post('/projects/:projectSlug/funnels/:funnelPath/pack', {
    handler: updatePack,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          packId: string(),
        },
      ),
    },
  })

  scope.get('/projects/:projectSlug/funnels/:funnelPath', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.get('/funnels/:funnelId', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectId/batch-update-domains-on-funnels', {
    handler: batchUpdateDomainsOnFunnels,
    onRequest: scope.authorize,
    schema: {
      body: object({
        domainId,
      }),
    },
  })

  scope.put('/projects/:projectSlug/funnels/:funnelPath', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object({
        domainId,
        name,
        description,
        path,
        active,
        uniqueShare,
        sharedName,
        category: string(),
        type: string(),
        publishTemplate: boolean(),
      }, {
        productId: string(),
        videos: array(),
        steps: number(),
        showVideos: boolean(),
      }),
    },
  })

  scope.post('/projects/:projectSlug/funnels/:funnelPath/share', {
    handler: share,
    onRequest: scope.authorize,
  })

  scope.post('/projects/:projectSlug/funnels/:funnelPath/send', {
    handler: send,
    onRequest: scope.authorize,
    schema: {
      body: object({
        emails: array(),
      }),
    },
  })

  scope.get('/funnels/claim/:token', {
    handler: verify,
  })

  scope.put('/funnels/claim/:token', {
    handler: claim,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          projectId,
        },
        {
          domainId,
        },
      ),
    },
  })

  scope.get('/projects/:projectSlug/funnels/:funnelPath/thumb-image', {
    handler: thumbImage,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          mimetype: string(),
        },
      ),
    },
  })

  scope.get('/projects/:projectSlug/funnels/:funnelPath/video', {
    handler: funnelVideo,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          mimetype: string(),
        },
      ),
    },
  })

  scope.delete('/projects/:projectSlug/funnels/:funnelPath', {
    /**
     *
     * @param {import('fastify').FastifyRequest} req
     * @param {import('fastify').FastifyReply} reply
     * @returns
     */
    handler: async(req, reply) => {
      await scope.db.tx(async(transaction) => {
        await destroy(req, reply, transaction)
      })
    },
    onRequest: scope.authorize,
  })

  scope.get('/funnels', {
    handler: listAllFunnels,
    onRequest: scope.authorize,
  })
}

async function replicateFunnel({
  models,
  utils,
  queues,
  sharedFunnel,
  sharedOwner,
  sharedName,
  path,
  transaction,
  projectId,
  domain,
  type,
  category,
  ownerId,
  packId,
  cookie,
  isOriginalOwner,
}) {
  const funnelId = randomUUID()

  const funnelsURL = env.CLICKMAX_FUNNELS_API_URL
  const funnelV2 = await fetch(`${funnelsURL}/funnels/${sharedFunnel.id}`, {
    method: 'GET',
    headers: {
      Cookie: cookie,
    },
  })

  let funnelNodes = []
  let funnelEdges = []

  const isFunnelV2 = funnelV2.ok

  if (isFunnelV2) {
    const nodes = await fetch(
      `${funnelsURL}/funnels/nodes/${sharedFunnel.id}`,
      {
        method: 'GET',
        headers: {
          Cookie: cookie,
        },
      },
    )

    const edges = await fetch(
      `${funnelsURL}/funnels/edges/${sharedFunnel.id}`,
      {
        method: 'GET',
        headers: {
          Cookie: cookie,
        },
      },
    )

    funnelNodes = await nodes.json()
    funnelEdges = await edges.json()
  } else {
    funnelNodes = await models.FunnelNode.findAll({
      funnel_id: sharedFunnel.id,
    })
    const funnelNodeIDs = funnelNodes.map(node => node.id)
    if (funnelNodeIDs.length) {
      funnelEdges = await models.FunnelEdge.findAllIn({
        from_node_id: funnelNodeIDs,
      })
    }
  }

  const nodeIds = {}
  for await (const node of funnelNodes) {
    nodeIds[node.id] = randomUUID()
  }

  const [funnel] = await models.Funnel.query(transaction)
    .returning('id', 'name', 'path', 'created_at', 'updated_at')
    .insert({
      id: funnelId,
      project_id: projectId,
      domain_id: domain.id,
      original_id: sharedFunnel.id,
      name: sharedName,
      path,
      test_mode: sharedFunnel.testMode,
      active: true,
      shared_info: {
        originalOwnerName: sharedOwner,
      },
      steps: sharedFunnel.steps,
      videos: sharedFunnel.videos,
      show_videos: sharedFunnel.showVideos,
      product_ids: sharedFunnel.productIds,
      type: type || null,
      category: category || null,
    })
    .run()

  const uniqueSlugs = []
  const pageDuplicatePromise = []
  const nodeDuplicateData = []
  const edgeDuplicateData = []
  const pageDataToPublish = []

  let upsellCount = 0
  let downsellCount = 0
  for await (const page of await models.Page.findAllIn({
    id: funnelNodes
      .map(funnelNode => funnelNode.pageId)
      .filter(pageId => pageId !== null),
  })) {
    let slug = await utils.createUniqueSlug({
      name: page.name,
      projectId,
      domainId: domain.id,
    })

    while (uniqueSlugs.includes(slug)) {
      slug = await utils.createUniqueSlug({
        name: page.name,
        projectId,
        domainId: domain.id,
        startWithSuffix: true,
      })
    }
    uniqueSlugs.push(slug)
    const newPageId = randomUUID()

    const newPageHtml = await utils.migrateHTMLS3Links({
      body: page.body,
      projectId,
      pageId: page.id,
    })
    const nodeResponse = await fetch(`${env.CLICKMAX_FUNNELS_API_URL}/funnels/nodes/page/${page.id}`, {
      method: 'GET',
      headers: {
        Cookie: cookie,
      },
    })
    const nodes = await nodeResponse.json()

    pageDataToPublish.push({
      domainName: domain.name,
      pageSlug: slug,
      projectId,
      pageId: newPageId,
      pageType: page.type,
      title: page.name,
      description: page.name,
      body: newPageHtml,
      mainCss: page.mainCss,
      sectionCss: page.sectionCss,
      headScripts: page.configs?.scriptHead,
      bodyScripts: page.script,
      editorVersion: page.editorVersion,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
      templateId: page.id,
      templateProjectId: page.projectId,
      templateNode: isOriginalOwner ? { ...nodes, pageId: newPageId } : null,
    })

    pageDuplicatePromise.push(
      new Promise((resolve, reject) => {
        models.Page.query(transaction)
          .insert({
            id: newPageId,
            project_id: projectId,
            domain_id: domain.id,
            funnel_id: funnelId,
            name: page.name,
            slug,
            type: page.type,
            body: newPageHtml,
            description: page.description,
            main_css: page.mainCss,
            section_css: page.sectionCss,
            seo_name: page.seoName,
            seo_description: page.seoDescription,
            configs: page.configs,
            editor_version: page.editorVersion,
            script: page.script,
          })
          .run()
          .then(resolve)
          .catch(reject)
      }),
    )

    const node = funnelNodes.find(
      funnelNode => funnelNode.pageId === page.id,
    )

    if (isFunnelV2) {
      nodeDuplicateData.push({
        id: nodeIds[node.id],
        funnelId,
        type: node.type,
        pageId: newPageId,
        parentNodeId: node.parentNodeId ? nodeIds[node.parentNodeId] : null,
        conditionIds: node.conditionIds ? node.conditionIds.map(conditionId => nodeIds[conditionId]) : [],
        offerId: isOriginalOwner ? node.offerId : null,
        tagIds: node.tagIds,
        handle: node.handle,
        position: node.position,
        start: node.start,
        isMainStartOffer: node.isMainStartOffer,
        isStartOffer: node.isStartOffer,
        isMainStartTraffic: node.isMainStartTraffic,
        isStartTraffic: node.isStartTraffic,
      })
    } else {
      const parentNode = funnelEdges.find(edge => edge.toNodeId === node.id)
      const handle =
        funnelEdges.find(edge => edge.toNodeId === node.id)?.type || 'upsell'
      nodeDuplicateData.push({
        id: nodeIds[node.id],
        funnelId,
        type: 'traffic',
        pageId: newPageId,
        parentNodeId: parentNode ? nodeIds[parentNode.fromNodeId] : null,
        conditionIds: [],
        offerId: null,
        tagIds: [],
        handle,
        position: {
          x: upsellCount * 560,
          y: upsellCount + 100 + downsellCount * 380,
        },
        start: node.id === sharedFunnel.startNodeId,
      })
      if (handle === 'upsell') {
        upsellCount += 1
        downsellCount = 0
      } else if (handle === 'downsell') {
        downsellCount += 1
      }
    }
  }

  for await (const edge of funnelEdges) {
    let configs = edge.configs
    if (!isFunnelV2) {
      if (edge.type === 'upsell') {
        configs = {
          sourceHandle: 'right',
          targetHandle: 'left',
        }
      } else {
        const handle =
          funnelEdges.find(
            edge =>
              edge.toNodeId ===
              funnelNodes.find(node => node.id === edge.toNodeId).id,
          )?.type || 'upsell'
        configs =
          handle === 'upsell'
            ? {
                sourceHandle: 'right',
                targetHandle: 'left',
              }
            : {
                sourceHandle: 'bottom',
                targetHandle: 'top',
              }
      }
    }
    edgeDuplicateData.push({
      id: randomUUID(),
      type: isFunnelV2 ? edge.type : 'traffic',
      configs,
      fromNodeId: nodeIds[edge.fromNodeId],
      toNodeId: nodeIds[edge.toNodeId],
      direction: isFunnelV2 ? edge.direction : edge.type,
    })
  }

  await Promise.all(pageDuplicatePromise)

  if (nodeDuplicateData.length) {
    const response = await fetch(`${funnelsURL}/funnels/duplicate`, {
      method: 'POST',
      body: JSON.stringify({
        funnel: {
          id: funnelId,
          projectId,
        },
        nodes: nodeDuplicateData,
        edges: edgeDuplicateData,
      }),
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
    })
    if (!response.ok) {
      try {
        const json = await response.json()
        console.log(json)
      } catch (error) {
        console.log(error)
      }
      throw new Error('BadRequestError')
    }
  }

  let packPages = []
  if (packId) {
    packPages = await models.PagePack.query()
      .select(
        'Pages.id AS templateId',
        'Pages.type AS pageType',
        'Projects.id AS templateProjectId',
      )
      .innerJoin(models.Page, 'pack_id', 'id')
      .innerJoin(models.Project, 'id', 'project_id')
      .where({
        id: packId,
      })
      .fetchAll()
      .run()
  }

  for await (const pageData of pageDataToPublish) {
    const template = packPages.find(packPage => packPage.pageType === pageData.pageType) || pageData
    if (pageData.editorVersion === 'v2') {
      const url = env.CLICKMAX_EDITOR_API_URL
      await fetch(`${url}/pages/${pageData.pageId}/duplicate`, {
        method: 'POST',
        body: JSON.stringify({
          templateId: template.templateId,
          templateProjectId: template.templateProjectId,
          templateType: template.pageType,
          isOriginalOwner,
          templateNode: pageData.templateNode,
        }),
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookie,
        },
      })
    } else {
      await queues.page.add('publish', pageData, pagePublishConfig)
    }
    queues.webhook.add(
      'outgoingIngest',
      {
        ownerId,
        trigger: 'PAGE_CREATED',
        body: {
          name: pageData.title,
          slug: pageData.pageSlug,
          pageUrl: `${pageData.domainName}/${pageData.pageSlug}`,
          type: pageData.pageType,
        },
      },
      {
        attempts: 1,
      },
    )
  }

  return funnel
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

  const columnArray = column.split(',')
  const orderArray = order.split(',')

  const orderBy = columnArray.map((col, idx) => {
    let column = col.trim()
    if (column === 'PageCount') {
      column = "'PageCount'"
    }
    return {
      column,
      direction: orderArray[idx] ? orderArray[idx].trim() : 'ASC',
    }
  })

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
  }

  if (status !== null) {
    where.active = status
  }

  const count = await req.server.models.Funnel.query()
    .count()
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)
    .fetchAll()
    .run()

  const data = await req.server.models.Funnel.query()
    .select(
      ...req.server.models.Funnel.columns,
      'Projects.slug AS projectSlug',
      'Projects.name AS projectName',
      'Domains.id AS domainId',
      'Domains.name AS domainName',
    )
    .count('Pages.id', 'PageCount')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .leftJoin(req.server.models.Page, 'funnel_id', 'id')
    .where(where)
    .orderBy(orderBy)
    .groupBy('id', 'Projects.id', 'Domains.id')
    .paginate(page, perPage)
    .run()

  const funnelPages = await req.server.models.Page.query()
    .whereIn(
      'funnel_id',
      data.map(funnel => funnel.id),
    )
    .select('id', 'funnel_id')
    .fetchAll()
    .run()

  const funnels = await req.server.formatters.paginateWithMeta({
    count,
    data,
    perPage,
  })

  const funnelFormatted = []

  let analyticsData = []
  if (funnelPages.length) {
    const analyticsResponse = await req.server.clickhouse.query({
      query: `SELECT page_id AS pageId, COUNT(DISTINCT visitor_id) AS uniqueViews, COUNT() AS totalViews FROM PageViews
  WHERE page_id in (${funnelPages.map(({ id }) => `'${id}'`).join(',')})
  GROUP BY page_id`,
      format: 'JSONEachRow',
    })
    analyticsData = await analyticsResponse.json()
  }

  for await (const funnel of funnels.data) {
    const pageIds = funnelPages
      .filter(d => d.funnelId === funnel.id)
      .map(page => page.id) || []
    const analytics = analyticsData.filter(d => pageIds.includes(d.pageId))
    const pageViewCount = analytics.reduce(
      (acc, curr) => acc + Number(curr.totalViews),
      0,
    )
    const uniquePageViewCount = analytics.reduce(
      (acc, curr) => acc + Number(curr.uniqueViews),
      0,
    )

    const url = funnel.domainName
      ? `${funnel.domainName}/${funnel.path}`
      : null

    const imageUrl = await req.server.utils.checkImage({
      url: `${funnel.projectId}/${funnel.id}/thumbnail.png`,
      isFunnel: true,
    })

    funnelFormatted.push({
      ...funnel,
      pageViewCount,
      uniquePageViewCount,
      url,
      imageUrl,
    })
  }

  return reply.send({
    meta: funnels.meta,
    data: funnelFormatted,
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

  const funnelQuery = req.server.models.Funnel.query()
    .select('active')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })

  req.server.utils.buildWhereInQuery({
    query: funnelQuery,
    conditions,
  })

  const funnels = await funnelQuery.fetchAll().run()

  const funnelFilters = {}

  funnelFilters.status = req.server.utils.groupAndCountColumn({
    array: funnels,
    column: 'active',
  })

  return reply.send({
    data: funnelFilters,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function templates(req, reply) {
  const { page = 1, perPage = 10, category, type } = req.query
  const { limit, offset } = paginateToLimitOffset({ page, perPage })

  const productIds = req.access?.productId ? [req.access?.productId, ...req.access?.secondaryPlansIds] : []

  const funnelsQuery = await req.server.apiDb
    .selectFrom('Funnels')
    .select(({ fn }) => [
      ...req.server.models.Funnel.columnsWithTable,
      'Projects.slug as projectSlug',
      'Projects.name as projectName',
      'Domains.id as domainId',
      'Domains.name as domainName',
      'Users.first_name as ownerName',
      fn.countAll().over().as('total'),
    ])
    .leftJoin('Projects', 'Funnels.project_id', 'Projects.id')
    .leftJoin('Users', 'Projects.owner_id', 'Users.id')
    .leftJoin('Domains', 'Funnels.domain_id', 'Domains.id')
    .where('Funnels.template', '=', true)
    .where('Funnels.course_id', 'is', null)
    .$if(!!category, query => query.where('Funnels.category', '=', category))
    .$if(!!type, query => query.where('Funnels.type', '=', type))
    .where(eb =>
      productIds.length > 0
        ? eb.or([
          eb('Funnels.product_ids', '&&', eb.val(productIds)),
          eb('Funnels.product_ids', '=', eb.val([])),
          eb('Funnels.product_ids', 'is', null),
        ])
        : eb.or([
          eb('Funnels.product_ids', '=', eb.val([])),
          eb('Funnels.product_ids', 'is', null),
        ]),
    )
    .groupBy(['Funnels.id', 'Projects.id', 'Users.id', 'Domains.id'])
    .limit(limit)
    .offset(offset)
    .execute()

  const funnelPromises = funnelsQuery.map(async(funnel) => {
    const url = funnel.domainName
      ? `${funnel.domainName}/${funnel.path}`
      : null

    const imageUrl = await req.server.utils.checkImage({
      url: `${funnel.projectId}/${funnel.id}/thumbnail.png`,
      isFunnel: true,
    })

    const pageViewCount = 0

    const uniquePageViewCount = 0

    return {
      ...funnel,
      pageViewCount,
      uniquePageViewCount,
      url,
      imageUrl,
    }
  })

  const funnels = await Promise.all(funnelPromises)

  return reply.send(
    paginate(
      funnels,
      funnels?.[0]?.total || 0,
      perPage,
    ),
  )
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
    name,
    description = '',
    domainId,
    path: rawPath,
    active = false,
    type,
    category,
    productId = null,
    videos,
    steps,
    showVideos,
  } = req.body

  await req.featureBlock({
    feature: 'funnels',
  })

  const [[project], [domain]] = await Promise.all([
    req.server.models.Project.findBySlug({
      slug: projectSlug,
      ownerId: userId,
    }),
    req.server.models.Domain.findByIdAndOwner({
      id: domainId,
      ownerId: userId,
    }),
  ])

  const path = await req.server.utils.createUniqueSlug({
    name: rawPath,
    projectId: project.id,
    domainId,
  })

  const [funnel] = await req.server.models.Funnel.create({
    projectId: project.id,
    domainId,
    name,
    description,
    path,
    active,
    template: false,
    type: type || null,
    category: category || null,
    productIds: productId ? [productId] : null,
    videos,
    steps,
    showVideos: showVideos || false,
  })

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: funnel.name,
        description: funnel.description,
        path: funnel.path,
        funnelUrl: `${domain.name}/${funnel.path}`,
        type: funnel.type,
        category: funnel.category,
      },
    },
    {
      attempts: 1,
    },
  )

  return reply.send({ funnel })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function useTemplate(req, reply) {
  const { projectSlug } = req.params
  const {
    templateId,
    domainId,
    name,
    description,
    path: rawPath,
    active,
    type,
    category,
    packId,
  } = req.body
  const { id: userId } = req.session.user

  await req.featureBlock({
    feature: 'funnels',
  })

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const [domain] = await req.server.models.Domain.find({
    id: domainId,
  })

  const path = await req.server.utils.createUniqueSlug({
    name: rawPath,
    projectId: project.id,
    domainId,
  })

  const [sharedFunnel] = await req.server.models.Funnel.query()
    .select(
      ...req.server.models.Funnel.columns,
      'Users.first_name AS originalOwnerFirstName',
      'Users.id as originalOwnerId',
      'Users.last_name AS originalOwnerLastName',
      'Courses.code AS course',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.User, 'id', 'Projects.owner_id')
    .leftJoin(req.server.models.Course, 'id', 'course_id')
    .where({
      id: templateId,
    })
    .fetch()
    .run()

  if (sharedFunnel.course) {
    await req.featureBlock({
      feature: sharedFunnel.course,
    })
  }

  let funnelName = name
  if (name === sharedFunnel.name) {
    const funnels = await req.server.models.Funnel.query()
      .where('name', 'like', `${sharedFunnel.name}%`)
      .where('project_id', sharedFunnel.projectId)
      .fetchAll()
      .run()
    let duplicatedVersionNumber = 2
    for (const funnel of funnels) {
      const numberMatch = funnel.name
        .replace(sharedFunnel.name, '')
        .match(/^ \((?<number>\d+)\)/)
      if (numberMatch?.groups?.number) {
        const number = parseInt(numberMatch.groups.number)
        if (number >= duplicatedVersionNumber) {
          duplicatedVersionNumber = number + 1
        }
      }
    }
    funnelName = `${sharedFunnel.name} (${duplicatedVersionNumber})`
  }

  const originalOwnerName = `${sharedFunnel.originalOwnerFirstName} ${sharedFunnel.originalOwnerLastName}`
  let funnel
  await req.server.db.tx(async(transaction) => {
    funnel = await replicateFunnel({
      models: req.server.models,
      utils: req.server.utils,
      queues: req.server.queues,
      sharedFunnel,
      sharedOwner: originalOwnerName,
      sharedName: funnelName,
      path,
      transaction,
      projectId: project.id,
      domain,
      type,
      category,
      ownerId: userId,
      packId,
      cookie: req.headers.cookie,
      isOriginalOwner: sharedFunnel.originalOwnerId === userId,
    });

    [funnel] = await req.server.models.Funnel.query(transaction)
      .returning(
        'id',
        'project_id',
        'domain_id',
        'name',
        'description',
        'path',
        'active',
        'type',
      )
      .where({ id: funnel.id })
      .update({
        description,
        active,
      })
      .run()
  })

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: funnel.name,
        description: funnel.description,
        funnelUrl: `${domain.name}/${funnel.path}`,
        path: funnel.path,
        type: funnel.type,
        category: funnel.category,
      },
    },
    {
      attempts: 1,
    },
  )

  return reply.send({ funnel })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function share(req, reply) {
  const { projectSlug, funnelPath } = req.params
  const { id: userId, template } = req.session.user

  await req.featureBlock({
    feature: 'funnel_share',
  })

  const [funnel] = await req.server.models.Funnel.query()
    .select(...req.server.models.Funnel.columns)
    .count('distinct CourseFunnel.id', 'exclusiveFunnel')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(
      { model: { tableName: 'Funnels' }, alias: 'CourseFunnel' },
      'id',
      'original_id',
      builder => builder.whereNotNull('CourseFunnel.course_id'),
    )
    .where({
      path: funnelPath,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .groupBy('id', 'CourseFunnel.id')
    .fetch()
    .run()

  if (!template && !!funnel.exclusiveFunnel) {
    return reply.unauthorized('Cannot share exclusive funnels.')
  }

  const token = await req.server.utils.createUniqueFunnelToken()

  const funnelsURL = env.CLICKMAX_FUNNELS_API_URL
  const funnelV2 = await fetch(`${funnelsURL}/funnels/${funnel.id}`, {
    method: 'GET',
    headers: {
      Cookie: req.headers.cookie,
    },
  })

  let funnelNodes = []
  let funnelEdges = []
  let firstNodeId = null

  const isFunnelV2 = funnelV2.ok

  if (isFunnelV2) {
    const nodes = await fetch(`${funnelsURL}/funnels/nodes/${funnel.id}`, {
      method: 'GET',
      headers: {
        Cookie: req.headers.cookie,
      },
    })

    const edges = await fetch(`${funnelsURL}/funnels/edges/${funnel.id}`, {
      method: 'GET',
      headers: {
        Cookie: req.headers.cookie,
      },
    })

    funnelNodes = await nodes.json()
    funnelEdges = await edges.json()

    firstNodeId = funnelNodes.find(
      node =>
        node.start === true && ['product', 'traffic'].includes(node.type),
    ).id
  } else {
    funnelNodes = await req.server.models.FunnelNode.findAll({
      funnel_id: funnel.id,
    })
    const funnelNodeIDs = funnelNodes.map(node => node.id)
    if (funnelNodeIDs.length) {
      funnelEdges = await req.server.models.FunnelEdge.findAllIn({
        from_node_id: funnelNodeIDs,
      })
    }
    firstNodeId = funnel.startNodeId
  }

  const { nodes, edges } = await new req.server.utils.FunnelSchema({
    minify: true,
    firstNodeId,
    rawNodes: funnelNodes,
    rawEdges: funnelEdges,
  })
    .assemble()
    .format()

  await req.server.utils.getFunnelNodesData({ nodes, minify: true })

  const encode = 'Base64'
  const output = LZUTF8.compress(
    JSON.stringify({
      nodes,
      edges,
    }),
    { outputEncoding: encode },
  ).replace(/\//g, '_')

  const imageUrl = `${funnel.projectId}/${funnel.id}/thumbnail.png`

  try {
    await req.server.dynamodb.prints.insert({
      uuid: randomUUID(),
      pageUrl: `${env.CLICKMAX_API_APP_URL}/funnel-preview/${output}`,
      uploadUrl: imageUrl,
      createdAt: new Date().getTime().toString(),
      processStatus: 'pending',
      completedAt: '',
    })
  } catch (error) {
    req.log.error(error, 'Could not insert funnel image to dynamo')
  }

  await req.server.models.Funnel.query()
    .where({
      path: funnelPath,
      project_id: funnel.projectId,
    })
    .whereNull('deleted_at')
    .update({
      token,
      shared_name: funnel.name,
      shared_at: new Date(),
      image_url: req.server.s3.projects.getUrl(imageUrl),
    })
    .run()

  return reply.send({ token })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function send(req, reply) {
  const { projectSlug, funnelPath } = req.params
  const { id: userId, firstName } = req.session.user
  const { emails } = req.body

  const [funnel] = await req.server.models.Funnel.query()
    .select(...req.server.models.Funnel.columns)
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      path: funnelPath,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  if (emails.length && funnel.token) {
    for await (const email of emails) {
      await req.server.queues.email.add(
        'sendFunnel',
        {
          email,
          token: funnel.token,
          name: firstName,
          funnelName: funnel.name,
        },
        {
          attempts: 3,
          backoff: 10000,
        },
      )
    }
  } else {
    return reply.forbidden('funnel not shared')
  }
  reply.status(200)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function verify(req, reply) {
  const { token } = req.params
  const logged = !!req.session.user

  const [funnel] = await req.server.models.Funnel.query()
    .select(
      ...req.server.models.Funnel.columns,
      'Users.id AS userId',
      'Users.first_name AS userFirstName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.User, 'id', 'Projects.owner_id')
    .where({
      token,
    })
    .fetch()
    .run()

  // DOC: comments do disable funnel share expiration

  // const thirtyDaysAgo = new Date()
  // thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  if (!funnel) {
    return reply.unauthorized('link expired')
  // } else if (funnel.sharedAt < thirtyDaysAgo) {
  //   await req.server.models.Funnel.query()
  //     .where({ id: funnel.id })
  //     .update(
  //       {
  //         token: null,
  //         shared_name: null,
  //         shared_at: null,
  //       },
  //     )
  //     .run()
  //   return reply.unauthorized('link expired')
  }

  return reply.send({
    logged,
    funnelName: funnel.sharedName || funnel.name,
    funnelOwner: funnel.userFirstName,
    imageUrl: funnel.imageUrl,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function claim(req, reply) {
  const { id: userId } = req.session.user
  let { token } = req.params
  const { projectId, domainId } = req.body

  await req.featureBlock({
    feature: 'funnels',
  })

  let domain
  if (!domainId) {
    [domain] = await req.server.models.Domain.find({
      project_id: projectId,
    })
  } else {
    [domain] = await req.server.models.Domain.find({
      id: domainId,
    })
  }

  const [sharedFunnel] = await req.server.models.Funnel.query()
    .select(
      ...req.server.models.Funnel.columns,
      'Users.first_name AS originalOwnerFirstName',
      'Users.id as originalOwnerId',
      'Users.last_name AS originalOwnerLastName',
      'Courses.code AS course',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.User, 'id', 'Projects.owner_id')
    .leftJoin(req.server.models.Course, 'id', 'course_id')
    .where({
      token,
    })
    .fetch()
    .run()

  if (sharedFunnel.course) {
    await req.featureBlock({
      feature: sharedFunnel.course,
    })
  }

  const originalOwnerName = `${sharedFunnel.originalOwnerFirstName} ${sharedFunnel.originalOwnerLastName}`

  let sharedName = sharedFunnel.sharedName || sharedFunnel.name

  const path = await req.server.utils.createUniqueSlug({
    name: sharedName,
    projectId,
    domainId: domain.id,
  })

  let funnel

  await req.server.db.tx(async(transaction) => {
    funnel = await replicateFunnel({
      models: req.server.models,
      utils: req.server.utils,
      queues: req.server.queues,
      sharedFunnel,
      sharedOwner: originalOwnerName,
      sharedName,
      path,
      transaction,
      projectId,
      domain,
      type: sharedFunnel.type,
      category: sharedFunnel.category,
      ownerId: userId,
      cookie: req.headers.cookie,
      isOriginalOwner: sharedFunnel.originalOwnerId === userId,
    })

    let sharedAt = sharedFunnel.sharedAt
    if (sharedFunnel.uniqueShare) {
      token = null
      sharedName = null
      sharedAt = null
    }

    await req.server.models.Funnel.query(transaction)
      .where({ id: sharedFunnel.id })
      .update({
        token,
        shared_name: sharedName,
        shared_at: sharedAt,
        times_shared: sharedFunnel.timesShared + 1,
      })
      .run()
  })

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'FUNNEL_CREATED',
      body: {
        name: funnel.name,
        description: funnel.description,
        funnelUrl: `${domain.name}/${funnel.path}`,
        path: funnel.path,
        type: funnel.type,
        category: funnel.category,
      },
    },
    {
      attempts: 1,
    },
  )

  return reply.send({ funnel })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function show(req, reply) {
  const { projectSlug, funnelPath, funnelId } = req.params
  const { id: userId } = req.session.user

  const funnelPayload = {
    ...(funnelId && { id: funnelId }),
    ...(funnelPath && { path: funnelPath }),
    ...(projectSlug && { 'Projects.slug': projectSlug }),
    ...(projectSlug && { 'Projects.owner_id': userId }),
  }

  const [funnel] = await req.server.models.Funnel.query()
    .select(
      ...req.server.models.Funnel.columns,
      'Projects.name AS projectName',
      'Projects.slug AS projectSlug',
      'Domains.name AS domainName',
    )
    .count('FunnelNodes.id', 'PageCount')
    .leftJoin(req.server.models.FunnelNode, 'funnel_id', 'id')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where(funnelPayload)
    .groupBy('id', 'Projects.id', 'Domains.id')
    .fetch()
    .run()

  const pageViewCount = 0

  const uniquePageViewCount = 0

  const imageUrl = await req.server.utils.checkImage({
    url: `${funnel.projectId}/${funnel.id}/thumbnail.png`,
    isFunnel: true,
  })

  const funnelFormatted = {
    ...funnel,
    pageViewCount,
    uniquePageViewCount,
    imageUrl,
  }

  return reply.send({ funnel: funnelFormatted })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function update(req, reply) {
  const { projectSlug, funnelPath } = req.params
  const { id: userId, template } = req.session.user
  const {
    name,
    description,
    domainId,
    path: rawPath,
    active,
    uniqueShare,
    sharedName,
    publishTemplate,
    type,
    category,
    productId,
    videos,
    steps,
    showVideos,
  } = req.body

  const [currentFunnel] = await req.server.models.Funnel.query()
    .select(
      'id',
      'name',
      'type',
      'category',
      'description',
      'path',
      'project_id',
      'steps',
      'show_videos',
      'product_ids AS productIds',
      'Domains.name AS domainName',
      'Domains.id AS domainId',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      path: funnelPath,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const path = await req.server.utils.createUniqueSlug({
    name: rawPath,
    projectId: currentFunnel.projectId,
    domainId,
    currentSlug: funnelPath,
    currentDomainId: currentFunnel.domainId,
  })

  const productIds = productId ? [productId] : currentFunnel.productIds
  const newCategory = category || currentFunnel.category

  const [funnel] = await req.server.models.Funnel.updateById(
    {
      id: currentFunnel.id,
    },
    {
      domain_id: domainId,
      name,
      description,
      path,
      active,
      template: !!(template && publishTemplate),
      type: type || currentFunnel.type,
      category: newCategory,
      unique_share: !!uniqueShare,
      shared_name: sharedName,
      videos: videos.length ? videos : currentFunnel.videos,
      steps: steps || currentFunnel.steps,
      product_ids: newCategory === 'special' ? productIds : null,
      show_videos: typeof showVideos === 'boolean' ? showVideos : currentFunnel.showVideos,
    },
  )

  const pages = await req.server.models.Page.query()
    .returning('id')
    .where({
      funnel_id: funnel.id,
    })
    .whereNull('deleted_at')
    .update({
      domain_id: domainId,
    })
    .run()

  for await (const page of pages) {
    await req.server.invalidatePageServerCache({ pageId: page.id })
  }

  const [domain] = await req.server.models.Domain.find({
    id: funnel.domainId,
  })

  await req.server.invalidatePageServerCache({
    domainName: currentFunnel.domainName,
    funnelPath,
  })

  const oldFields = {
    name: currentFunnel.name,
    description: currentFunnel.description,
    path: currentFunnel.path,
    funnelUrl: `${currentFunnel.domainName}/${currentFunnel.path}`,
    type: currentFunnel.type,
    category: currentFunnel.category,
  }

  const newFields = {
    name: funnel.name,
    description: funnel.description,
    path,
    funnelUrl: `${domain.name}/${path}`,
    type: funnel.type,
    category: funnel.category,
  }

  if (!req.server.lodash.isEqual(oldFields, newFields)) {
    req.server.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId: userId,
        trigger: 'FUNNEL_EDITED',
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
  return reply.send({ funnel })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function batchUpdateDomainsOnFunnels(req, reply) {
  const report = {
    totalOfFunnels: 0,
    totalOfPages: 0,
  }

  const { projectId } = req.params
  const { id: ownerId } = req.session.user
  const { domainId } = req.body

  const [funnels, pages] = await Promise.all([
    req.server.apiDb
      .selectFrom('Funnels')
      .innerJoin('Projects', 'Funnels.project_id', 'Projects.id')
      .where('project_id', '=', projectId)
      .where('Projects.owner_id', '=', ownerId)
      .select(['Funnels.id'])
      .execute(),
    req.server.apiDb
      .selectFrom('Pages')
      .innerJoin('Projects', 'Pages.project_id', 'Projects.id')
      .where('project_id', '=', projectId)
      .where('Projects.owner_id', '=', ownerId)
      .select(['Pages.id'])
      .execute(),
  ])

  await Promise.all([
    req.server.apiDb
      .updateTable('Funnels')
      .set({ domain_id: domainId })
      .where('id', 'in', funnels.map(f => f.id))
      .execute(),
    req.server.apiDb
      .updateTable('Pages')
      .set({ domain_id: domainId })
      .where('id', 'in', pages.map(p => p.id))
      .execute(),
  ])

  report.totalOfFunnels = funnels.length
  report.totalOfPages = pages.length

  for (const page of pages) {
    await req.server.invalidatePageServerCache({ pageId: page.id })
  }

  return reply.send({ report })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function updatePack(req, reply) {
  const { projectSlug, funnelPath } = req.params
  const { packId } = req.body
  const { id: userId } = req.session.user

  const [pages, templatePages] = await Promise.all([
    req.server.models.Page.query()
      .select(
        'Pages.slug',
        'Pages.name',
        'Pages.description',
        'Pages.type',
        'Projects.id AS projectId',
        'Projects.slug AS projectSlug',
      )
      .innerJoin(req.server.models.Funnel, 'id', 'funnel_id')
      .innerJoin(req.server.models.Project, 'Funnel.project_id', 'id')
      .where({
        'Funnels.path': funnelPath,
        'Projects.slug': projectSlug,
        'Projects.owner_id': userId,
      })
      .fetch()
      .run(),
    req.server.models.PagePack.query()
      .select(
        'Pages.id',
        'Pages.type',
        'Projects.id AS projectId',
      )
      .innerJoin(req.server.models.Page, 'pack_id', 'id')
      .innerJoin(req.server.models.Project, 'id', 'project_id')
      .where({
        id: packId,
      })
      .fetchAll()
      .run(),
  ])

  for await (const page of pages) {
    const template = templatePages.find(packPage => packPage.type === page.type)

    if (!template) {
      continue
    }

    await fetch(
      `${env.CLICKMAX_API_APP_URL}/api/projects/${page.projectSlug}/pages/${page.slug}/template`,
      {
        method: 'POST',
        body: JSON.stringify({
          templateId: template.templateId,
          name: page.name,
          description: page.description,
          slug: page.slug,
        }),
        headers: {
          'Content-Type': 'application/json',
          Cookie: req.headers.cookie,
        },
      },
    )
  }

  return reply.send({ ok: true })
}

async function destroy(req, reply, transaction) {
  const { projectSlug, funnelPath } = req.params
  const { id: userId } = req.session.user

  const [funnel] = await req.server.models.Funnel.query()
    .select(...req.server.models.Funnel.columns, 'Domains.name AS domainName')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      path: funnelPath,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  await req.server.invalidatePageServerCache({
    domainName: funnel.domainName,
    funnelPath,
  })

  await req.server.models.FunnelNode.query(transaction)
    .where({
      funnel_id: funnel.id,
    })
    .update({
      deleted_at: new Date(),
    })
    .run()

  await req.server.models.Page.query(transaction)
    .where({
      funnel_id: funnel.id,
    })
    .update({
      funnel_id: null,
    })
    .run()

  await req.server.models.Funnel.query(transaction)
    .where({
      id: funnel.id,
    })
    .update({ deleted_at: new Date() })
    .run()

  const funnelsURL = env.CLICKMAX_FUNNELS_API_URL
  await fetch(`${funnelsURL}/funnels/${funnel.id}`, {
    method: 'DELETE',
    headers: {
      Cookie: req.headers.cookie,
    },
  })

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'FUNNEL_DELETED',
      body: {
        name: funnel.name,
        description: funnel.description,
        path: funnel.path,
        funnelUrl: `${funnel.domainName}/${funnel.path}`,
        type: funnel.type,
        category: funnel.category,
      },
    },
    {
      attempts: 1,
    },
  )

  return reply.send({ ok: true })
}

async function thumbImage(req, reply) {
  const { projectSlug, funnelPath } = req.params
  const { mimetype = 'image/png' } = req.query
  const { id: userId } = req.session.user

  const [funnel] = await req.server.models.Funnel.query()
    .select('id', 'project_id')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      path: funnelPath,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const filename = `${funnel.projectId}/${funnel.id}/thumbnail.png`

  const signedUrl = req.server.s3.projects.generateSignedUrl({
    filename,
    mimetype,
  })
  const finalUrl = req.server.s3.projects.getUrl(filename)
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  return reply.send({ signedUrl, finalUrl })
}

async function funnelVideo(req, reply) {
  const { projectSlug, funnelPath } = req.params
  const { mimetype = 'video/mp4' } = req.query
  const { id: userId } = req.session.user

  const [funnel] = await req.server.models.Funnel.query()
    .select('id', 'project_id')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      path: funnelPath,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const filename = `${funnel.projectId}/${funnel.id}/video-${randomUUID()}.mp4`

  const signedUrl = req.server.s3.projects.generateSignedUrl({
    filename,
    mimetype,
  })
  const finalUrl = req.server.s3.projects.getUrl(filename)
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  return reply.send({ signedUrl, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function listAllFunnels(req, reply) {
  const { id: userId } = req.session.user

  const data = await req.server.models.Funnel.query()
    .select('Funnels.id', 'Funnels.name')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      'Projects.owner_id': userId,
    })
    .whereNull('deleted_at')
    .fetchAll()
    .run()

  return reply.send({ data }).status(200)
}
