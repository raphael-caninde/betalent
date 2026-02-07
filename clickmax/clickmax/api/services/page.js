import { randomUUID } from 'node:crypto'
import { pagePublishConfig, pageCategories, pageTypes } from '@clickmax/config'
import { httpErrors } from '@fastify/sensible'
import { sql } from 'kysely'
import {
  paginate,
  paginateToLimitOffset,
} from '@clickmax/base-models'

export default async function(scope) {
  const { object, string, number, boolean, array, values } = scope.schema
  const {
    domainId,
    name,
    slug,
    type,
    description,
    seoName,
    seoDescription,
    configs,
    script,
    seoKeyWords,
    isSearchEnginesEnabled,
    socialMediaShareCompanyName,
    socialMediaShareTitle,
    socialMediaShareDescription,
  } = scope.models.Page.fields

  scope.get('/projects/:projectSlug/pages', {
    handler: list,
    onRequest: scope.authorize,
    querystring: object({
      page: number(),
      perPage: number(),
    }, {
      packName: string(),
      column: string(),
      order: string(),
      funnelId: string(),
      type: string(),
      category: string(),
      tags: string(),
    }),
  })

  scope.get('/projects/:projectSlug/pages/filters', {
    handler: filter,
    onRequest: scope.authorize,
    querystring: object({
    }, {
      funnelId: string(),
      includeTemplate: boolean(),
      onlyTemplates: boolean(),
      type: string(),
      category: string(),
      tags: string(),
    }),
  })

  scope.get('/pages/templates', {
    handler: templates,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        page: number(),
        perPage: number(),
      }, {
        search: string(),
        column: string(),
        order: string(),
        packName: string(),
        isMainPackPage: boolean(),
        type: string(),
        category: string(),
        tags: string(),
        isTemplate: boolean(),
        projectId: string(),
      }),
    },
  })

  scope.post('/projects/:projectSlug/pages', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          domainId,
          name,
          slug,
          type: values([...Object.keys(pageTypes), 'Bloco']),
        },
        {
          funnelId: string(),
          productId: string(),
          description,
          templateId: string(true),
          packName: string(),
          tags: array(),
          hex: string(),
          isMainPackPage: boolean(),
          category: values(Object.keys(pageCategories)),
          configs,
          publishTemplate: boolean(),
          node: object({
            offer: object({
              id: string(),
              hash: string(),
            }),
          }),
          hasPriority: boolean(),
        },
      ),
    },
  })

  scope.get('/projects/:projectSlug/pages/:pageSlug/duplicate', {
    handler: duplicate,
    onRequest: scope.authorize,
  })

  scope.post('/projects/:projectSlug/pages/:pageSlug/migrate', {
    handler: migrate,
    onRequest: scope.authorize,
    schema: {
      body: object({}, {
        templateId: string(),
      }),
    },
  })

  scope.post('/projects/:projectSlug/pages/:pageSlug/template', {
    handler: updateUsingTemplate,
    onRequest: scope.authorize,
    schema: {
      body: object({
        templateId: string(),
        name: string(),
        description: string(),
        slug: string(),
      }, {
        node: object({
          pageId: string(),
          offer: object({
            id: string(),
            hash: string(),
          }),
        }),
      }),
    },
  })

  scope.get('/projects/:projectSlug/pages/:pageSlug', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.get('/pages/:pageId', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug/pages/:pageSlug', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          domainId,
          name,
          description,
          type,
          slug,
          seoName,
          seoDescription,
        },
        {
          seoKeyWords,
          isSearchEnginesEnabled,
          socialMediaShareCompanyName,
          socialMediaShareTitle,
          socialMediaShareDescription,
          script,
          configs,
          publishTemplate: boolean(),
          packName: string(),
          tags: array(),
          hex: string(),
          isMainPackPage: boolean(),
          category: string(),
          productId: string(),
          hasPriority: boolean(),
        },
      ),
    },
  })

  scope.get('/projects/:projectSlug/pages/:pageSlug/editorV2', {
    handler: editorV2,
    onRequest: scope.authorize,
  })

  scope.put('/pages/:pageId', {
    handler: updateV2,
    onRequest: scope.authorize,
    schema: {
      body: object({
        sectionCss: string(),
      }),
    },
  })

  scope.put('/projects/:projectSlug/pages/:pageSlug/fav-image', {
    handler: favImage,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.delete('/projects/:projectSlug/pages/:pageSlug/fav-image', {
    handler: removeFavImage,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug/pages/:pageSlug/seo-image', {
    handler: socialImage,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.delete('/projects/:projectSlug/pages/:pageSlug/seo-image', {
    handler: removeSocialImage,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug/pages/:pageSlug/pack-image', {
    handler: packImage,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.delete('/projects/:projectSlug/pages/:pageSlug/pack-image', {
    handler: removePackImage,
    onRequest: scope.authorize,
  })

  scope.put('/projects/:projectSlug/pages/:pageSlug/thumbnail', {
    handler: thumbImage,
    onRequest: scope.authorize,
    schema: {
      body: object({
        mimetype: string(),
      }),
    },
  })

  scope.delete('/projects/:projectSlug/pages/:pageSlug/thumbnail', {
    handler: removeThumbImage,
    onRequest: scope.authorize,
  })

  scope.post('/projects/:projectSlug/pages/:pageSlug/unpublish', {
    handler: unpublish,
    onRequest: scope.authorize,
  })

  scope.delete('/projects/:projectSlug/pages/:pageSlug', {
    handler: destroy,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
      }, {
        fromFunnel: boolean(),
      }),
    },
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
  const { id: userId, template } = req.session.user
  const {
    page = 1,
    perPage = 10,
    column = 'created_at',
    order = 'DESC',
    type = null,
    funnelId = null,
    packName = null,
    category = null,
    tags = null,
  } = req.query

  const columnsToSelect = [
    'id',
    'domain_id',
    'type',
    'editor_version',
    'name',
    'description',
    'slug',
    'hex',
    'category',
  ]

  const orderBy = await req.server.utils.orderBy(column, order)

  const where = {
    'Projects.slug': projectSlug,
    'Projects.owner_id': userId,
  }

  const conditions = {
    'Pages.funnel_id': funnelId,
    type,
    category,
  }

  const countQuery = req.server.models.Page.query()
    .count()
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where(where)

  const dataQuery = req.server.models.Page.query()
    .select(
      ...columnsToSelect,
      'Projects.id AS projectId',
      'Projects.slug AS projectSlug',
      'Domains.name AS domainName',
      'Funnels.name AS funnelName',
      'PagePacks.name AS packName',
    )
    .leftJoin(req.server.models.PagePack, 'id', 'pack_id')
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

  let funnelJoin

  if (template) {
    funnelJoin = req.server.models.Funnel
    countQuery.whereNull('Pages.funnel_id')
    dataQuery.whereNull('Pages.funnel_id')
  } else {
    funnelJoin = req.server.models.Funnel
  }

  if (tags) {
    dataQuery.where('Pages.tags', '&&', tags.split(','))
    countQuery.where('Pages.tags', '&&', tags.split(','))
  }

  if (packName) {
    dataQuery.where('PagePacks.name', packName)
    countQuery.innerJoin(req.server.models.PagePack, 'id', 'pack_id')
    countQuery.where('PagePacks.name', packName)
  }

  const count = await countQuery
    .leftJoin(funnelJoin, 'id', 'Pages.funnel_id')
    .fetchAll()
    .run()

  const data = await dataQuery
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .leftJoin(funnelJoin, 'id', 'Pages.funnel_id')
    .orderBy(orderBy)
    .paginate(page, perPage)
    .run()

  const projectPages = await req.server.formatters.paginateWithMeta({
    count,
    data,
    perPage,
  })

  let analyticsData = []
  if (data.length) {
    const analyticsResponse = await req.server.clickhouse.query({
      query: `SELECT page_id AS pageId, COUNT(DISTINCT visitor_id) AS uniqueViews, COUNT(*) AS totalViews FROM PageViews
WHERE page_id in (${data.map(({ id }) => `'${id}'`).join(',')})
GROUP BY page_id`,
      format: 'JSONEachRow',
    })
    analyticsData = await analyticsResponse.json()
  }

  const pagePromises = projectPages.data.map(async(page) => {
    const url = page.domainName ? `${page.domainName}/${page.slug}` : null
    const imageUrl = await req.server.utils.checkImage({
      url: `${page.projectId}/${page.id}/thumbnail.png`,
    })
    const packImage = await req.server.utils.checkImage({
      url: `${page.projectId}/${page.id}/pack_image.png`,
    })

    const pageAnalytics = analyticsData.find(({ pageId }) => pageId === page.id)
    const uniqueViews = pageAnalytics ? Number(pageAnalytics.uniqueViews) : 0
    const totalViews = pageAnalytics ? Number(pageAnalytics.totalViews) : 0

    return { ...page, uniqueViews, totalViews, url, imageUrl, packImage }
  })

  const pages = await Promise.all(pagePromises)

  return reply.send({
    meta: projectPages.meta,
    data: pages,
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
  const {
    funnelId = null,
    type = null,
    category = null,
    tags = null,
    includeTemplate = false,
    onlyTemplates = false,
  } = req.query

  const pages = await req.server.apiDb
    .selectFrom('Pages')
    .select(['Pages.type', 'Pages.funnel_id', 'Funnels.name as funnelName'])
    .innerJoin('Projects', 'Projects.id', 'Pages.project_id')
    .leftJoin('Funnels', 'Funnels.id', 'Pages.funnel_id')
    .where('Pages.deleted_at', 'is', null)
    .$if(!!includeTemplate, query =>
      query.where(eb =>
        eb.or([
          eb.and([eb('Projects.slug', '=', projectSlug), eb('Projects.owner_id', '=', userId)]),
          eb('Pages.template', 'is', true),
        ]),
      ),
    )
    .$if(!includeTemplate && !onlyTemplates, query => query.where('Projects.slug', '=', projectSlug))
    .$if(!includeTemplate && !onlyTemplates, query => query.where('Projects.owner_id', '=', userId))
    .$if(!!tags, query => query.where('Pages.tags', '&&', `{"${tags.split(',')}"}`))
    .$if(!!funnelId, query => query.where('Pages.funnel_id', 'in', funnelId.split(',')))
    .$if(!!type, query => query.where('Pages.type', 'in', type.split(',')))
    .$if(!!category, query => query.where('Pages.category', 'in', category.split(',')))
    .$if(!!onlyTemplates, query => query.where('Pages.template', '=', onlyTemplates))
    .execute()

  const pageFilters = {}

  pageFilters.type = req.server.utils.groupAndCountColumn({
    array: pages,
    column: 'type',
  })

  const funnelNames = {}
  for (const page of pages) {
    funnelNames[page.funnelId] = page.funnelName
  }

  pageFilters.funnel = req.server.utils.groupAndCountColumn({
    array: pages,
    column: 'funnelId',
  })

  pageFilters.funnel = pageFilters.funnel.map(funnelGroup => ({
    key: funnelGroup.key,
    name: funnelNames[funnelGroup.key] || null,
    count: funnelGroup.count,
  }))

  return reply.send({
    data: pageFilters,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function templates(req, reply) {
  const {
    page = 1,
    perPage = 10,
    search = null,
    column = null,
    order = 'DESC',
    type = null,
    category = null,
    tags = null,
    isMainPackPage = false,
    packName = null,
    isTemplate = null,
    projectId = null,
  } = req.query
  const { id: userId } = req.session.user
  const { limit, offset } = paginateToLimitOffset({ page, perPage })

  const projects = await req.server.apiDb
    .selectFrom('Projects')
    .select('id')
    .where('owner_id', '=', userId)
    .$if(!!projectId, query => query.where('id', '=', projectId))
    .execute()

  const columnsToSelect = [
    'Pages.id',
    'Pages.domain_id',
    'Pages.project_id',
    'Pages.type',
    'Pages.editor_version',
    'Pages.name',
    'Pages.description',
    'Pages.slug',
    'Pages.hex',
    'Pages.category',
    'Pages.template',
    'Pages.tags',
    'Pages.has_priority',
    'Pages.is_main_pack_page',
    'Pages.product_ids',
    'Domains.name as domainName',
    'Projects.slug as projectSlug',
    'PagePacks.name as packName',
    'PagePacks.id as packId',
  ]

  const columnsToGroupBy = [
    'Pages.id',
    'Projects.slug',
    'Domains.name',
    'PagePacks.name',
    'PagePacks.id',
  ]

  let columnToOrder = column || 'created_at'

  if (!['popular', 'recent'].includes(columnToOrder)) {
    columnToOrder = `Pages.${columnToOrder}`
  }

  const templates = await req.server.apiDb
    .selectFrom('Pages')
    .select(({ fn }) => [
      ...columnsToSelect,
      fn.count('imported.id').as('popular'),
      fn.max('imported.created_at').as('recent'),
      fn.countAll().over().as('total'),
    ])
    .innerJoin('Projects', 'Projects.id', 'Pages.project_id')
    .leftJoin('Domains', 'Domains.id', 'Pages.domain_id')
    .leftJoin('Pages as imported', 'imported.original_id', 'Pages.id')
    .$if(!!packName, query => query.innerJoin('PagePacks', 'PagePacks.id', 'Pages.pack_id'))
    .$if(!packName, query => query.leftJoin('PagePacks', 'PagePacks.id', 'Pages.pack_id'))
    .where(eb =>
      eb.or([
        eb('Pages.project_id', 'in', projects.map(({ id }) => id)),
        eb('Pages.template', 'is', true),
      ]),
    )
    .where('Pages.deleted_at', 'is', null)
    .$if(!!search, query => query.where('Pages.name', 'ilike', `%${search}%`))
    .$if(!!tags, query => query.where('Pages.tags', '&&', `{"${tags.split(',')}"}`))
    .$if(!!type, query => query.where('Pages.type', 'in', type.split(',')))
    .$if(!!category, query => query.where('Pages.category', 'in', category.split(',')))
    .$if(!!isMainPackPage, query => query.where('Pages.is_main_pack_page', 'is', isMainPackPage))
    .$if(!!packName, query => query.where('PagePacks.name', 'ilike', `%${packName}%`))
    .$if(!!isTemplate, query => query.where('Pages.template', '=', isTemplate))
    .groupBy(columnsToGroupBy)
    .orderBy(sql`${sql.ref('Pages.has_priority')} DESC NULLS LAST`)
    .orderBy(sql`${sql.ref(columnToOrder)} ${sql.raw(order.toLowerCase())} NULLS LAST`)
    .limit(limit)
    .offset(offset)
    .execute()

  const pagePromises = templates.map(async(page) => {
    const url = page.domainName ? `${page.domainName}/${page.slug}` : null
    const imageUrl = await req.server.utils.checkImage({
      url: `${page.projectId}/${page.id}/thumbnail.png`,
    })
    const packImage = await req.server.utils.checkImage({
      url: `${page.projectId}/${page.id}/pack_image.png`,
    })
    return { ...page, url, imageUrl, packImage }
  })

  const pages = await Promise.all(pagePromises)

  return reply.send(
    paginate(
      pages,
      pages?.[0]?.total || 0,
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
  const { id: userId, template } = req.session.user
  const {
    domainId,
    name,
    type,
    category,
    description,
    slug: rawSlug,
    templateId,
    configs = {},
    publishTemplate,
    node = null,
    funnelId,
    packName,
    tags,
    hex = 'D8DAE0',
    isMainPackPage,
    productId = null,
    hasPriority,
  } = req.body

  await req.featureBlock({
    feature: 'pages',
  })

  const pageId = randomUUID()

  const templateData = {}
  let templateProjectId
  let templateType

  const sharedInfo = {}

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

  let pack
  if (packName) {
    ;[pack] = await req.server.models.PagePack.query()
      .select(
        'PagePacks.id',
        'PagePacks.hex',
      )
      .leftJoin(req.server.models.Page, 'pack_id', 'id')
      .where({
        name: packName,
        owner_id: userId,
      })
      .fetch()
      .run()

    if (!pack && isMainPackPage) {
      ;[pack] = await req.server.models.PagePack.query()
        .returning(
          'id',
          'hex',
        )
        .insert({
          id: randomUUID(),
          name,
          hex: hex || 'D8DAE0',
          category,
          project_id: project.id,
          owner_id: userId,
          active: true,
        })
        .run()
    }
  }

  const slug = await req.server.utils.createUniqueSlug({
    name: rawSlug,
    projectId: project.id,
    domainId,
  })

  if (type === 'Bloco' && template) {
    configs.publishBlockTemplate = publishTemplate
  }

  if (templateId) {
    const [templatePage] = await req.server.models.Page.query()
      .select(
        'type',
        'body',
        'main_css',
        'section_css',
        'editor_version',
        'Users.first_name AS originalOwnerFirstName',
        'Users.last_name AS originalOwnerLastName',
        'Projects.id AS projectId',
      )
      .leftJoin(req.server.models.Project, 'id', 'project_id')
      .leftJoin(req.server.models.User, 'id', 'Projects.owner_id')
      .where({
        id: templateId,
      })
      .fetch()
      .run()

    if (!templatePage) {
      return reply.notFound('template not found')
    }

    templateProjectId = templatePage.projectId
    templateType = templatePage.type

    const newPageHtml = await req.server.utils.migrateHTMLS3Links({
      body: templatePage.body,
      projectId: project.id,
      pageId,
    })

    templateData.body = newPageHtml
    templateData.main_css = templatePage.mainCss
    templateData.section_css = templatePage.sectionCss
    templateData.editor_version = templatePage.editorVersion || 'v2'

    sharedInfo.originalOwnerName = `${templatePage.originalOwnerFirstName} ${templatePage.originalOwnerLastName}`
  }

  const [page] = await req.server.models.Page.query()
    .returning(
      ...req.server.models.Page.columns,
    )
    .insert({
      id: pageId,
      name,
      type,
      template: !!(type !== 'Bloco' && template && publishTemplate),
      description,
      slug,
      pack_id: pack?.id,
      tags: tags || null,
      category: category || null,
      hex: isMainPackPage ? (hex || 'D8DAE0') : (pack?.hex || 'D8DAE0'),
      is_main_pack_page: isMainPackPage || false,
      domain_id: domainId,
      original_id: templateId,
      project_id: project.id,
      funnel_id: funnelId || null,
      seo_description: null,
      seo_name: null,
      script: undefined,
      editor_version: 'v2',
      configs: JSON.stringify(configs) ?? JSON.stringify({}),
      ...templateData,
      shared_info: sharedInfo,
      product_ids: productId ? [productId] : null,
      has_priority: hasPriority || false,
    })
    .run()

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'PAGE_CREATED',
      body: {
        name: page.name,
        slug,
        pageUrl: `${domain.name}/${slug}`,
        type: page.type,
      },
    },
    {
      attempts: 1,
    },
  )

  if (templateId) {
    if (page.editorVersion === 'v2') {
      const url = env.CLICKMAX_EDITOR_API_URL
      await fetch(`${url}/pages/${pageId}/duplicate`, {
        method: 'POST',
        body: JSON.stringify({
          templateId,
          templateProjectId,
          templateType,
          templateNode: node
            ? {
                ...node,
                pageId,
              }
            : null,
        }),
        headers: {
          'Content-Type': 'application/json',
          Cookie: req.headers.cookie,
        },
      })
      if (type === 'Bloco' && template) {
        const url = env.CLICKMAX_EDITOR_API_URL
        await fetch(`${url}/block-templates`, {
          method: 'PUT',
          body: JSON.stringify({
            pageId: page.id,
            projectId: page.projectId,
            name,
            category: configs?.category,
            isActive: true,
            thumbnail: req.server.s3.projects.getUrl(`${page.projectId}/${page.id}/thumbnail.png`),
          }),
          headers: {
            'Content-Type': 'application/json',
            Cookie: req.headers.cookie,
          },
        })
      }
    } else {
      await req.server.queues.page.add('publish', {
        projectId: page.projectId,
        pageId: page.id,
        pageType: page.type,
        title: page.seoName || page.name,
        description: page.seoDescription || page.name,
        body: templateData.body,
        mainCss: templateData.main_css,
        sectionCss: templateData.section_css,
        headScripts: page.configs?.scriptHead,
        bodyScripts: page.script,
        scriptPixel: page.configs?.scriptPixel,
        scriptGTM: page.configs?.scriptGTM,
      },
      pagePublishConfig,
      )
    }
    try {
      const templateScreenshot = await req.server.s3.projects.getUrl(`${templateProjectId}/${templateId}/thumbnail.png`)
      const [bucket, ...keyParts] = templateScreenshot.split('/').slice(2)
      await req.server.s3.projects.copyObject(`${project.id}/${page.id}/thumbnail.png`, `/${bucket}/${keyParts.join('/')}`)
    } catch (e) {}
  }

  return reply.send({ page })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function duplicate(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user

  await req.featureBlock({
    feature: 'pages',
  })

  const [page] = await req.server.models.Page.query()
    .select(
      ...req.server.models.Page.columns,
      'Domains.name AS domainName',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const pages = await req.server.models.Page.query()
    .where('name', 'like', `${page.name}%`)
    .where('project_id', page.projectId)
    .fetchAll()
    .run()

  let duplicatedVersionNumber = 2
  for (const item of pages) {
    const numberMatch = item.name.replace(page.name, '').match(/^ \((?<number>\d+)\)/)
    if (numberMatch?.groups?.number) {
      const number = Number.parseInt(numberMatch.groups.number)
      if (number >= duplicatedVersionNumber) {
        duplicatedVersionNumber = number + 1
      }
    }
  }

  const pageName = `${page.name} (${duplicatedVersionNumber})`

  const slug = await req.server.utils.createUniqueSlug({
    name: pageName,
    projectId: page.projectId,
    domainId: page.domainId,
  })

  const [pageCopy] = await req.server.models.Page.query()
    .returning(...req.server.models.Page.columns)
    .insert({
      id: randomUUID(),
      project_id: page.projectId,
      domain_id: page.domainId,
      name: pageName,
      slug,
      type: page.type,
      description: page.description,
      template: false,
      body: page.body,
      main_css: page.mainCss,
      seo_name: page.seoName,
      seo_description: page.seoDescription,
      section_css: page.sectionCss,
      editor_version: page.editorVersion,
      configs: page.configs,
      tags: page.tags,
      pack_id: null,
      category: page.category,
      shared_info: page.sharedInfo,
      product_ids: page.productIds,
    })
    .run()

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'PAGE_CREATED',
      body: {
        name: pageCopy.name,
        slug: pageCopy.slug,
        pageUrl: `${page.domainName}/${pageCopy.slug}`,
        type: pageCopy.type,
      },
    },
    {
      attempts: 1,
    },
  )

  if (page.editorVersion === 'v2') {
    const url = env.CLICKMAX_EDITOR_API_URL
    await fetch(`${url}/pages/${pageCopy.id}/duplicate`, {
      method: 'POST',
      body: JSON.stringify({
        templateId: page.id,
        templateProjectId: page.projectId,
        templateType: page.type,
      }),
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.cookie,
      },
    })
  } else {
    await req.server.queues.page.add('publish', {
      projectId: pageCopy.projectId,
      pageId: pageCopy.id,
      pageType: pageCopy.type,
      title: pageCopy.seoName || pageCopy.name,
      description: pageCopy.seoDescription || pageCopy.name,
      body: pageCopy.body,
      mainCss: pageCopy.mainCss,
      sectionCss: pageCopy.sectionCss,
      headScripts: pageCopy.configs?.scriptHead,
      bodyScripts: pageCopy.script,
      scriptPixel: pageCopy.configs?.scriptPixel,
      scriptGTM: pageCopy.configs?.scriptGTM,
    },
    pagePublishConfig,
    )
  }

  try {
    const templateScreenshot = await req.server.s3.projects.getUrl(`${page.projectId}/${page.id}/thumbnail.png`)
    const [bucket, ...keyParts] = templateScreenshot.split('/').slice(2)
    await req.server.s3.projects.copyObject(`${pageCopy.projectId}/${pageCopy.id}/thumbnail.png`, `/${bucket}/${keyParts.join('/')}`)
  } catch (e) {}

  return reply.send({ pageCopy })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function migrate(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user
  const { templateId } = req.body

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const templateData = {
    body: '',
    mainCss: '',
    sectionCss: '',
  }

  let templatePageProjectId

  if (templateId) {
    const [templatePage] = await req.server.models.Page.findById(templateId)

    if (!templatePage) {
      return reply.notFound('template not found')
    }

    templateData.body = templatePage.body
    templateData.mainCss = templatePage.mainCss
    templateData.sectionCss = templatePage.sectionCss
    templatePageProjectId = templatePage.projectId
  }

  const [page] = await req.server.models.Page.updateBySlug(
    {
      slug: pageSlug,
      projectId: project.id,
    },
    {
      body: templateData.body,
      main_css: templateData.mainCss,
      section_css: templateData.sectionCss,
      editor_version: 'v1',
    })

  try {
    const templateScreenshot = await req.server.s3.projects.getUrl(`${templatePageProjectId}/${templateId}/thumbnail.png`)
    const [bucket, ...keyParts] = templateScreenshot.split('/').slice(2)
    await req.server.s3.projects.copyObject(`${project.id}/${page.id}/thumbnail.png`, `/${bucket}/${keyParts.join('/')}`)
  } catch (e) {}

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function updateUsingTemplate(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user
  const { templateId, name, description, slug: rawSlug } = req.body
  let { node = null } = req.body

  const [project] = await req.server.models.Project.findBySlug({
    slug: projectSlug,
    ownerId: userId,
  })

  const [[currentPage], [templatePage]] = await Promise.all([
    req.server.models.Page.query()
      .select(
        ...req.server.models.Page.columns,
        'Projects.name AS projectName',
        'Projects.slug AS projectSlug',
      )
      .leftJoin(req.server.models.Project, 'id', 'project_id')
      .where({
        slug: pageSlug,
        'Projects.slug': projectSlug,
        'Projects.owner_id': userId,
      })
      .fetch()
      .run(),
    req.server.models.Page.query()
      .select(
        'type',
        'body',
        'main_css',
        'section_css',
        'editor_version',
        'project_id',
      )
      .where({
        id: templateId,
      })
      .fetch()
      .run(),
  ])

  if (!templatePage) {
    return reply.notFound('template not found')
  }

  let slug = null

  if (rawSlug !== pageSlug) {
    slug = await req.server.utils.createUniqueSlug({
      name: rawSlug,
      projectId: project.id,
      domainId: currentPage.domainId,
    })

    const funnelsURL = env.CLICKMAX_FUNNELS_API_URL
    await fetch(`${funnelsURL}/funnels/page/${currentPage.id}`, {
      method: 'PUT',
      headers: {
        Cookie: req.headers.cookie,
      },
    })
  }

  const [page] = await req.server.models.Page.updateBySlug(
    {
      slug: pageSlug,
      projectId: project.id,
    },
    {
      ...(templatePage.body && { body: templatePage.body }),
      ...(templatePage.mainCss && { main_css: templatePage.mainCss }),
      ...(templatePage.sectionCss && { section_css: templatePage.sectionCss }),
      ...(templatePage.editorVersion && { editor_version: templatePage.editorVersion }),
      ...(name && { name }),
      slug: slug || pageSlug,
      ...(description && { description }),
      type: templatePage.type,
    },
  )

  await req.server.invalidatePageServerCache({ pageId: page.id })

  if (page.editorVersion === 'v2') {
    if (!node) {
      const response = await fetch(`${env.CLICKMAX_FUNNELS_API_URL}/funnels/nodes/page/${page.id}`, {
        method: 'GET',
        headers: {
          Cookie: req.headers.cookie,
        },
      })
      node = await response.json()
    }
    await fetch(`${env.CLICKMAX_EDITOR_API_URL}/pages/${page.id}/duplicate`, {
      method: 'POST',
      body: JSON.stringify({
        templateId,
        templateProjectId: templatePage.projectId,
        templateType: templatePage.type,
        templateNode: node,
      }),
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.cookie,
      },
    })
  } else {
    await req.server.queues.page.add('publish', {
      projectId: page.projectId,
      pageId: page.id,
      pageType: page.type,
      title: page.seoName || page.name,
      description: page.seoDescription || page.name,
      body: page.body,
      mainCss: page.mainCss,
      sectionCss: page.sectionCss,
      headScripts: page.configs?.scriptHead,
      bodyScripts: page.script,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
    },
    pagePublishConfig,
    )
  }

  try {
    const templateScreenshot = await req.server.s3.projects.getUrl(`${templatePage.projectId}/${templateId}/thumbnail.png`)
    const [bucket, ...keyParts] = templateScreenshot.split('/').slice(2)
    await req.server.s3.projects.copyObject(`${project.id}/${page.id}/thumbnail.png`, `/${bucket}/${keyParts.join('/')}`)
  } catch (e) {}

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { projectSlug, pageSlug, pageId } = req.params
  const { id: userId } = req.session.user

  const pagePayload = {
    ...(pageId && { id: pageId }),
    ...(pageSlug && { slug: pageSlug }),
    ...(projectSlug && { 'Projects.slug': projectSlug }),
    ...(projectSlug && { 'Projects.owner_id': userId }),
  }

  const [page] = await req.server.models.Page.query()
    .select(
      ...req.server.models.Page.columns,
      'Projects.name AS projectName',
      'Projects.slug AS projectSlug',
      'Domains.name AS domainName',
      'PagePacks.name AS packName',
      'PagePacks.id AS packId',
    )
    .leftJoin(req.server.models.PagePack, 'id', 'pack_id')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where(pagePayload)
    .fetch()
    .run()

  const pageHasCloaker = await req.server.models.Cloaker.query()
    .count()
    .where('neutral_page_id', page.id)
    .orWhere('ad_page_id', page.id)
    .fetch()
    .run()

  let productName = null
  if (page.productIds?.length) {
    const response = await fetch(`${env.CLICKMAX_PRODUCTS_API_URL}/products/internal/${page.productIds[0]}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: req.headers.cookie,
      },
    })
    if (response.ok) {
      const json = await response.json()
      productName = json.name
    }
  }

  const url = page.domainName ? `${page.domainName}/${page.slug}` : null

  return reply.send({
    page: {
      ...page,
      products: productName,
      url,
      domainName: page.domainName,
      projectName: page.projectName,
      projectSlug: page.projectSlug,
      canDelete: !page.funnelId && !pageHasCloaker,
      favIconUrl: await req.server.utils.checkImage({
        url: `${page.projectId}/${page.id}/uploads/favicon.png`,
      }),
      ogImageUrl: await req.server.utils.checkImage({
        url: `${page.projectId}/${page.id}/og_image.png`,
      }),
      imageUrl: await req.server.utils.checkImage({
        url: `${page.projectId}/${page.id}/thumbnail.png`,
      }),
      packImageUrl: await req.server.utils.checkImage({
        url: `${page.projectId}/${page.id}/pack_image.png`,
      }),
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function editorV2(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user

  const page = await req.server.apiDb
    .selectFrom('Pages')
    .innerJoin('Projects', 'Projects.id', 'Pages.project_id')
    .select([
      'Pages.project_id as projectId',
      'Pages.funnel_id as funnelId',
    ])
    .where('Pages.slug', '=', pageSlug)
    .where('Projects.slug', '=', projectSlug)
    .where('Projects.owner_id', '=', userId)
    .executeTakeFirstOrThrow(() => httpErrors.notFound('Page not found'))

  const pages = await req.server.apiDb
    .selectFrom('Pages')
    .select([
      'id',
      'slug',
      'name',
      'type',
      'funnel_id as funnelId',
    ])
    .where('editor_version', '=', 'v2')
    .where('project_id', '=', page.projectId)
    .$if(!page.funnelId, query => query.where('funnel_id', 'is', null))
    .$if(!!page.funnelId, query => query.where('funnel_id', '=', page.funnelId))
    .execute()

  const pagesWithThumbnails = pages.map(async currentPage => ({
    ...currentPage,
    thumbnail: await req.server.utils.checkImage({
      url: `${page.projectId}/${currentPage.id}/thumbnail.png`,
    }),
  }))

  return reply.status(200).send({
    name: page.funnelName || undefined,
    isFunnel: !!page.funnelId,
    pages: await Promise.all(pagesWithThumbnails),
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function updateV2(req, reply) {
  const { pageId } = req.params
  const { sectionCss } = req.body

  await req.server.models.Page.updateById(
    {
      id: pageId,
    },
    {
      section_css: sectionCss,
    })

  await req.server.invalidatePageServerCache({ pageId })

  return reply.status(201).send({})
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function update(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const {
    domainId,
    name,
    description,
    type,
    slug: rawSlug,
    script,
    seoName,
    seoDescription,
    seoKeyWords,
    isSearchEnginesEnabled,
    socialMediaShareCompanyName,
    socialMediaShareTitle,
    socialMediaShareDescription,
    configs,
    publishTemplate,
    category,
    packName,
    tags,
    hasPriority,
    hex,
    isMainPackPage,
    productId,
  } = req.body
  const { id: userId, template } = req.session.user

  const [currentPage] = await req.server.models.Page.query()
    .select(
      'id',
      'name',
      'slug',
      'type',
      'project_id',
      'seo_key_words',
      'is_search_engines_enabled',
      'category',
      'PagePacks.name AS packName',
      'PagePacks.id AS packId',
      'hex',
      'is_main_pack_page',
      'tags',
      'has_priority',
      'product_ids',
      'configs',
      'social_media_share_company_name',
      'social_media_share_title',
      'social_media_share_description',
      'Domains.name AS domainName',
      'Domains.id AS domainId',
    )
    .leftJoin(req.server.models.PagePack, 'id', 'pack_id')
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .leftJoin(req.server.models.Domain, 'id', 'domain_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  let [pack] = await req.server.models.PagePack.query()
    .select(
      'PagePacks.id',
      'PagePacks.name',
      'PagePacks.hex',
    )
    .where({
      name: packName,
      owner_id: userId,
    })
    .fetch()
    .run()

  if (isMainPackPage && !currentPage.isMainPackPage) {
    if (!currentPage.packId) {
      ;[pack] = await req.server.apiDb
        .insertInto('PagePacks')
        .returningAll()
        .values({
          id: randomUUID(),
          name,
          active: true,
          ownerId: userId,
          projectId: currentPage.projectId,
          category,
          hex,
        })
        .execute()
    } else if (pack) {
      await req.server.apiDb
        .updateTable('Pages')
        .set({
          isMainPackPage: false,
          updatedAt: new Date(),
        })
        .where('Pages.packId', '=', pack.id)
        .where('Pages.deletedAt', 'is', null)
        .where('Pages.isMainPackPage', 'is', true)
        .execute()
    }
  } else if (isMainPackPage && currentPage.isMainPackPage && pack) {
    await req.server.apiDb
      .updateTable('PagePacks')
      .set({
        name: packName,
      })
      .where('PagePacks.id', '=', pack.id)
      .executeTakeFirst()
  }

  const slug = await req.server.utils.createUniqueSlug({
    name: rawSlug,
    projectId: currentPage.projectId,
    domainId,
    currentSlug: pageSlug,
    currentDomainId: currentPage.domainId,
  })

  if (type === 'Bloco' && template) {
    configs.publishBlockTemplate = publishTemplate
  }

  const [domain] = await req.server.models.Domain.query()
    .select('name')
    .where({
      id: domainId,
      owner_id: userId,
    })
    .fetch()
    .run()

  const productIds = productId ? [productId] : currentPage.productIds
  const newCategory = category || currentPage.category

  const mergedConfigs = {
    ...currentPage.configs,
    ...configs,
  }

  const [page] = await req.server.models.Page.updateById(
    {
      id: currentPage.id,
    },
    {
      domain_id: domainId,
      name,
      description,
      type,
      slug,
      template: !!(type !== 'Bloco' && template && publishTemplate),
      script,
      seo_name: seoName,
      seo_description: seoDescription,
      seo_key_words: seoKeyWords || currentPage.seoKeyWords,
      is_search_engines_enabled: typeof isSearchEnginesEnabled === 'boolean' ? isSearchEnginesEnabled : currentPage.isSearchEnginesEnabled,
      social_media_share_company_name: socialMediaShareCompanyName || currentPage.socialMediaShareCompanyName,
      social_media_share_title: socialMediaShareTitle || currentPage.socialMediaShareTitle,
      social_media_share_description: socialMediaShareDescription || currentPage.socialMediaShareDescription,
      configs: JSON.stringify(mergedConfigs),
      category: newCategory,
      pack_id: pack?.id || currentPage.packId,
      tags: tags || currentPage.tags,
      has_priority: typeof hasPriority === 'boolean' ? hasPriority : currentPage.hasPriority,
      hex: isMainPackPage ? hex : pack?.hex || currentPage.hex,
      is_main_pack_page: typeof isMainPackPage === 'boolean' ? isMainPackPage : currentPage.isMainPackPage,
      product_ids: newCategory === 'special' ? productIds : null,
    })

  await req.server.invalidatePageServerCache({ pageId: page.id })

  if (page.editorVersion === 'v2') {
    await req.server.queues.page.add('publishV2', {
      pageId: page.id,
    },
    pagePublishConfig,
    )

    if (type === 'Bloco' && template) {
      const url = env.CLICKMAX_EDITOR_API_URL
      await fetch(`${url}/block-templates`, {
        method: 'PUT',
        body: JSON.stringify({
          pageId: page.id,
          projectId: page.projectId,
          name,
          category: configs?.category,
          isActive: true,
          thumbnail: req.server.s3.projects.getUrl(`${page.projectId}/${page.id}/thumbnail.png`),
        }),
        headers: {
          'Content-Type': 'application/json',
          Cookie: req.headers.cookie,
        },
      })
    }
  } else {
    await req.server.queues.page.add('publish', {
      projectId: page.projectId,
      pageId: page.id,
      pageType: page.type,
      title: page.seoName || page.name,
      description: page.seoDescription || page.name,
      body: page.body,
      mainCss: page.mainCss,
      sectionCss: page.sectionCss,
      headScripts: page.configs?.scriptHead,
      bodyScripts: page.script,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
    },
    pagePublishConfig,
    )
  }

  const oldFields = {
    name: currentPage.name,
    slug: currentPage.slug,
    pageUrl: `${currentPage.domainName}/${currentPage.slug}`,
    type: currentPage.type,
  }
  const newFields = {
    name: page.name,
    slug,
    pageUrl: `${domain.name}/${slug}`,
    type: page.type,
  }

  if (!req.server.lodash.isEqual(oldFields, newFields)) {
    req.server.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId: userId,
        trigger: 'PAGE_EDITED',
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

  return reply.send({ page })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function destroy(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { fromFunnel = false } = req.query
  const { id: userId } = req.session.user

  const page = await req.server.apiDb
    .selectFrom('Pages')
    .select([
      'Pages.id',
      'Pages.name',
      'Pages.slug',
      'Pages.type',
      'Pages.project_id',
      'Pages.pack_id',
      'Pages.is_main_pack_page',
      'Domains.name as domainName',
      'Funnels.id as hasFunnel',
      'Cloakers.id as hasCloaker',
    ])
    .leftJoin('Projects', join =>
      join
        .onRef('Projects.id', '=', 'Pages.project_id')
        .on('Projects.deleted_at', 'is', null),
    )
    .leftJoin('Domains', join =>
      join
        .onRef('Domains.id', '=', 'Pages.domain_id')
        .on('Domains.deleted_at', 'is', null),
    )
    .leftJoin('Funnels', join =>
      join
        .onRef('Funnels.id', '=', 'Pages.funnel_id')
        .on('Funnels.deleted_at', 'is', null),
    )
    .leftJoin('Cloakers', join =>
      join
        .on(eb =>
          eb.or([
            eb('Cloakers.neutral_page_id', '=', eb.ref('Pages.id')),
            eb('Cloakers.ad_page_id', '=', eb.ref('Pages.id')),
          ]),
        )
        .on('Cloakers.deleted_at', 'is', null),
    )
    .where('Pages.slug', '=', pageSlug)
    .where('Projects.slug', '=', projectSlug)
    .where('Projects.owner_id', '=', userId)
    .where('Pages.deleted_at', 'is', null)
    .executeTakeFirst()

  if (fromFunnel) {
    await req.server.apiDb
      .updateTable('Pages')
      .set({
        funnelId: null,
      })
      .where('id', '=', page.id)
      .executeTakeFirst()

    return reply.send({ ok: true })
  }

  if (
    page.hasFunnel
  ) {
    return reply.forbidden('Cannot delete page that is part of a funnel')
  }

  if (
    page.hasCloaker
  ) {
    return reply.forbidden('Cannot delete page that is used in a cloaker')
  }

  await req.server.invalidatePageServerCache({ pageId: page.id })

  if (page.isMainPackPage && page.packId) {
    const pack = await req.server.apiDb
      .selectFrom('PagePacks')
      .select(['PagePacks.id'])
      .where('id', '=', page.packId)
      .executeTakeFirst()

    if (pack) {
      const pages = await req.server.apiDb
        .selectFrom('Pages')
        .select(['Pages.id'])
        .where('Pages.deleted_at', 'is', null)
        .where('Pages.pack_id', '=', pack.id)
        .execute()

      const pageIds = pages.map(({ id }) => id)

      await req.server.apiDb
        .updateTable('Pages')
        .set({
          packId: null,
        })
        .where('Pages.id', 'in', pageIds)
        .execute()

      await req.server.apiDb
        .updateTable('PagePacks')
        .set({
          deletedAt: new Date(),
        })
        .where('id', '=', pack.id)
        .executeTakeFirst()
    }
  }

  await req.server.apiDb
    .updateTable('Pages')
    .set({
      deletedAt: new Date(),
      published: false,
    })
    .where('id', '=', page.id)
    .executeTakeFirst()

  req.server.queues.webhook.add(
    'outgoingIngest',
    {
      ownerId: userId,
      trigger: 'PAGE_DELETED',
      body: {
        name: page.name,
        slug: page.slug,
        pageUrl: `${page.domainName}/${page.slug}`,
        type: page.type,
      },
    },
    {
      attempts: 1,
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
async function unpublish(req, reply) {
  const { projectSlug, pageSlug } = req.params
  const { id: userId } = req.session.user

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  await req.server.invalidatePageServerCache({ pageId: page.id })

  await req.server.apiDb
    .updateTable('Pages')
    .set({
      deletedAt: new Date(),
      published: false,
    })
    .where('id', '=', page.id)
    .executeTakeFirst()

  return reply.send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function favImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params
  const { mimetype } = req.body

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const filename = `${page.projectId}/${page.id}/uploads/favicon.png`

  const signedUrl = req.server.s3.projects.generateSignedUrl({ filename, mimetype })
  const finalUrl = await req.server.utils.checkImage({ url: filename })
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  await req.server.invalidatePageServerCache({ pageId: page.id })

  if (page.editorVersion === 'v2') {
    await req.server.queues.page.add('publishV2', {
      pageId: page.id,
    },
    pagePublishConfig,
    )
  } else {
    await req.server.queues.page.add('publish', {
      projectId: page.projectId,
      pageId: page.id,
      pageType: page.type,
      title: page.seoName || page.name,
      description: page.seoDescription || page.name,
      body: page.body,
      mainCss: page.mainCss,
      sectionCss: page.sectionCss,
      headScripts: page.configs?.scriptHead,
      bodyScripts: page.script,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
    },
    pagePublishConfig,
    )
  }

  return reply.code(200).send({ signedUrl, filename, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function removeFavImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  req.server.s3.projects.delete(`${page.projectId}/${page.id}/uploads/favicon.png`)

  await req.server.invalidatePageServerCache({ pageId: page.id })

  if (page.editorVersion === 'v2') {
    await req.server.queues.page.add('publishV2', {
      pageId: page.id,
    },
    pagePublishConfig,
    )
  } else {
    await req.server.queues.page.add('publish', {
      projectId: page.projectId,
      pageId: page.id,
      pageType: page.type,
      title: page.seoName || page.name,
      description: page.seoDescription || page.name,
      body: page.body,
      mainCss: page.mainCss,
      sectionCss: page.sectionCss,
      headScripts: page.configs?.scriptHead,
      bodyScripts: page.script,
      scriptPixel: page.configs?.scriptPixel,
      scriptGTM: page.configs?.scriptGTM,
    },
    pagePublishConfig,
    )
  }

  return reply.code(200).send({})
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function socialImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params
  const { mimetype } = req.body

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const filename = `${page.projectId}/${page.id}/og_image.png`

  const signedUrl = req.server.s3.projects.generateSignedUrl({ filename, mimetype })
  const finalUrl = await req.server.utils.checkImage({ url: filename })
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  return reply.code(200).send({ signedUrl, filename, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function removeSocialImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  req.server.s3.projects.delete(`${page.projectId}/${page.id}/og_image.png`)

  return reply.code(200).send({})
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function packImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params
  const { mimetype } = req.body

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const filename = `${page.projectId}/${page.id}/pack_image.png`

  const signedUrl = req.server.s3.projects.generateSignedUrl({ filename, mimetype })
  const finalUrl = await req.server.utils.checkImage({ url: filename })
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  return reply.code(200).send({ signedUrl, filename, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function removePackImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  req.server.s3.projects.delete(`${page.projectId}/${page.id}/pack_image.png`)

  return reply.code(200).send({})
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function thumbImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params
  const { mimetype } = req.body

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  const filename = `${page.projectId}/${page.id}/thumbnail.png`

  const signedUrl = req.server.s3.projects.generateSignedUrl({ filename, mimetype })
  const finalUrl = await req.server.utils.checkImage({ url: filename })
  await req.server.s3.projects.invalidateFiles({ paths: [filename] })

  return reply.code(200).send({ signedUrl, filename, finalUrl })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function removeThumbImage(req, reply) {
  const { id: userId } = req.session.user
  const { projectSlug, pageSlug } = req.params

  const [page] = await req.server.models.Page.query()
    .select(
      'id',
      'project_id',
    )
    .leftJoin(req.server.models.Project, 'id', 'project_id')
    .where({
      slug: pageSlug,
      'Projects.slug': projectSlug,
      'Projects.owner_id': userId,
    })
    .fetch()
    .run()

  req.server.s3.projects.delete(`${page.projectId}/${page.id}/thumbnail.png`)

  return reply.code(200).send({})
}
