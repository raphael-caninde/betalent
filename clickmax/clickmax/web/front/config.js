import fp from 'fastify-plugin'

export default fp(async(scope) => {
  scope.addHook('onRequest', onRequest)
})

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function onRequest(req, reply) {
  reply.clearCookie('upsellRedirectUrl', {
    path: '/',
    httpOnly: false,
  })

  reply.clearCookie('downsellRedirectUrl', {
    path: '/',
    httpOnly: false,
  })

  const domainSelect = [
    'Domains.options->\'scripts\' AS scriptBody',
    'Domains.options->\'scriptsHead\' AS scriptHead',
    'Domains.options->\'terms\' AS terms',
    'Domains.options->\'cookies\' AS cookies',
    'Domains.options->\'privacy\' AS privacy',
    'Domains.options->\'metaTiktok\' AS metaTiktok',
    'Domains.options->\'metaTaboola\' AS metaTaboola',
    'Domains.options->\'metaTwitter\' AS metaTwitter',
    'Domains.options->\'metaFacebook\' AS metaFacebook',
    'Domains.options->\'metaGoogleAds\' AS metaGoogleAds',
    'Domains.options->\'metaPinterest\' AS metaPinterest',
    'Domains.options->\'metaGoogleAnalytics\' AS metaGoogleAnalytics',
    'Domains.options->\'whatsapp\' AS whatsapp',
    'Domains.project_id AS projectId',
    'Domains.name AS domainName',
    'Domains.owner_id AS ownerId',
    'Domains.id AS domainId',
  ]

  const pageSelect = [
    ...getPageSelectColumns({ tableName: 'Pages', prefix: 'page' }),
  ]

  if (req.method === 'POST') {
    pageSelect.push(
      'Pages.configs->\'formRedirectUrl\' AS formRedirectUrl',
    )
  }

  const urlObject = req.urlObject

  req.logger({ urlObject }, 'Config | URL Object')

  const cached = await req.checkConfigCache()

  if (!cached && urlObject.type === 'funnel') {
    req.logger('Config | Funnel detected')

    let [config] = await new req.server.Query({ tableName: 'Domains', deletedAt: 'deleted_at' })
      .select(
        ...domainSelect,
        ...pageSelect,
        'Funnels.id AS funnelId',
        'Funnels.updated_at AS funnelUpdatedAt',
        'Funnels.domain_id AS domainId',
      )
      .innerJoin(
        { model: { tableName: 'Funnels', deletedAt: 'deleted_at' } }, 'domain_id', 'id',
        builder => builder.where({
          'Funnels.path': urlObject.funnelPath,
          'Funnels.active': true,
        }),
      )
      .innerJoin(
        { model: { tableName: 'Pages', deletedAt: 'deleted_at' } }, 'domain_id', 'id',
        builder => builder.where({ 'Pages.slug': urlObject.pagePath, 'Pages.active': true }),
      )
      .where(builder => builder
        .where('Domains.name', urlObject.host)
        .orWhere('Domains.name', `www.${urlObject.host}`)
        .orWhere('Domains.name', urlObject.host.replace(/www\./, '')),
      )
      .where({ 'Domains.status': 'connected' })
      .fetch()
      .run()

    if (config?.pageId) {
      const node = await req.server.funnelsDb
        .selectFrom('Nodes')
        .where('Nodes.pageId', '=', config.pageId)
        .where('Nodes.deletedAt', 'is', null)
        .select([
          'Nodes.offerId',
        ])
        .executeTakeFirst()

      if (node && config.ownerId !== env.CLICKMAX_API_OWNER_ID) {
        const affiliation = await req.server.affiliatesDb
          .selectFrom('Affiliations')
          .select(['Affiliations.hash'])
          .where('Affiliations.offerId', '=', node.offerId)
          .where('Affiliations.affiliateId', '=', config.ownerId)
          .executeTakeFirst()

        config = {
          ...config,
          affiliationHash: affiliation?.hash,
        }
      }
    }

    req.config = [config]
  } else if (!cached && urlObject.type === 'rootPath') {
    req.logger('Config | Root path detected')
    req.config = await new req.server.Query({ tableName: 'Domains', deletedAt: 'deleted_at' })
      .select(
        ...domainSelect,
        ...pageSelect,
      )
      .leftJoin({ model: { tableName: 'Pages', deletedAt: 'deleted_at' } }, 'id', 'page_id',
        builder => builder.where({ 'Pages.active': true }),
      )
      .where({ 'Domains.status': 'connected' })
      .where(builder => builder
        .where('Domains.name', urlObject.host)
        .orWhere('Domains.name', `www.${urlObject.host}`)
        .orWhere('Domains.name', urlObject.host.replace(/www\./, '')),
      )
      .fetch()
      .run()
  } else if (!cached && urlObject.type === 'pageOrCloakerOrRootFunnel') {
    req.logger('Config | Page, Cloaker or Root funnel detected')

    let [config] = await new req.server.Query({ tableName: 'Domains', deletedAt: 'deleted_at' })
      .select(
        'Funnels.id AS funnelId',
        'Cloakers.id AS cloakerId',
        ...getPageSelectColumns({ tableName: 'AdPages', prefix: 'adPage' }),
        'Cloakers.ad_page_type AS adPageType',
        'Cloakers.ad_page_url AS adPageUrl',
        ...getPageSelectColumns({ tableName: 'FunnelPages', prefix: 'funnelPage' }),
        ...getPageSelectColumns({ tableName: 'NeutralPages', prefix: 'neutralPage' }),
        'Cloakers.neutral_page_type AS neutralPageType',
        'Cloakers.neutral_page_url AS neutralPageUrl',
        'Cloakers.options AS cloakerOptions',
        'Cloakers.filters AS cloakerFilters',
        'Funnels.updated_at AS funnelUpdatedAt',
        'Cloakers.updated_at AS cloakerUpdatedAt',
        'Pages.funnel_id AS pageFunnelId',
        ...domainSelect,
        ...pageSelect,
      )
      .leftJoin(
        { model: { tableName: 'Pages', deletedAt: 'deleted_at' } }, 'domain_id', 'id',
        builder => builder.where({ 'Pages.slug': urlObject.pagePath, 'Pages.active': true }),
      )
      .leftJoin(
        { model: { tableName: 'Funnels', deletedAt: 'deleted_at' } }, 'domain_id', 'id',
        builder => builder.where({ 'Funnels.path': urlObject.pagePath, 'Funnels.active': true }),
      )
      .leftJoin({ model: { tableName: 'FunnelNodes', deletedAt: 'deleted_at' } }, 'id', 'Funnels.start_node_id')
      .leftJoin({ model: { tableName: 'Pages AS FunnelPages', deletedAt: 'deleted_at' } }, 'id', 'FunnelNodes.page_id')
      .leftJoin(
        { model: { tableName: 'Cloakers', deletedAt: 'deleted_at' } }, 'domain_id', 'id',
        builder => builder.where({ 'Cloakers.route': urlObject.pagePath, 'Cloakers.active': true }),
      )
      .leftJoin({ model: { tableName: 'Pages AS AdPages', deletedAt: 'deleted_at' } }, 'id', 'Cloakers.ad_page_id')
      .leftJoin({ model: { tableName: 'Pages AS NeutralPages', deletedAt: 'deleted_at' } }, 'id', 'Cloakers.neutral_page_id')
      .where({ 'Domains.status': 'connected' })
      .where(builder =>
        builder
          .where('Domains.name', urlObject.host)
          .orWhere('Domains.name', `www.${urlObject.host}`)
          .orWhere('Domains.name', urlObject.host.replace(/www\./, '')),
      )
      .fetch()
      .run()

    if (config?.funnelId || config?.pageId) {
      const node = await req.server.funnelsDb
        .selectFrom('Nodes')
        .$if(config.funnelId && !config.pageId, eb => eb
          .where('Nodes.start', 'is', true)
          .where('Nodes.funnelId', '=', config.funnelId),
        )
        .$if(config.pageId, eb => eb
          .where('Nodes.pageId', '=', config.pageId),
        )
        .where('Nodes.deletedAt', 'is', null)
        .select([
          'Nodes.pageId',
          'Nodes.offerId',
        ])
        .executeTakeFirst()

      if (node && config.ownerId !== env.CLICKMAX_API_OWNER_ID) {
        const affiliation = await req.server.affiliatesDb
          .selectFrom('Affiliations')
          .select(['Affiliations.hash'])
          .where('Affiliations.offerId', '=', node.offerId)
          .where('Affiliations.affiliateId', '=', config.ownerId)
          .executeTakeFirst()

        config = {
          ...config,
          affiliationHash: affiliation?.hash,
        }
      }

      if (node) {
        const [page] = await new req.server.Query({ tableName: 'Pages', deletedAt: 'deleted_at' })
          .select(
            ...getPageSelectColumns({ tableName: 'Pages', prefix: 'funnelPage' }),
          )
          .where({ 'Pages.id': node.pageId, 'Pages.active': true })
          .fetch()
          .run()

        config = {
          ...config,
          ...page,
        }
      }
    }

    req.config = [config]
  }

  if (req.query._cm_debug === 'config') {
    req.logger('Config | Debug')
    return reply.debugConfig()
  }

  if (req.config.notFound) {
    req.logger('Config | Not found')
    return reply.pageNotFound()
  }

  if (req.config.page?.id) {
    reply.setCookie('currentPageId', req.config.page.id, {
      path: '/',
      httpOnly: false,
    })
    req.logger({ currentPageId: req.config.page.id }, 'Cookie | Current Page ID')
  } else {
    reply.clearCookie('currentPageId', {
      path: '/',
      httpOnly: false,
    })
  }

  if (req.config.funnel?.id) {
    reply.setCookie('currentFunnelId', req.config.funnel.id, {
      path: '/',
      httpOnly: false,
    })
    req.logger({ currentFunnelId: req.config.funnel.id }, 'Cookie | Current Funnel ID')
  } else {
    reply.clearCookie('currentFunnelId', {
      path: '/',
      httpOnly: false,
    })
  }

  if (req.config.affiliationHash) {
    req.logger({ affiliationHash: req.config.affiliationHash }, 'Config | Affiliation hash cookie')
    reply.setCookie('affiliationHash', req.config?.affiliationHash, {
      path: '/',
      httpOnly: false,
    })
  } else {
    reply.clearCookie('affiliationHash', {
      path: '/',
      httpOnly: false,
    })
  }

  const { upsellRedirectUrl, downsellRedirectUrl } = await getNextPages.call(req.server, {
    pageId: req.config.page?.id,
    visitorId: req._cm,
  })
  req.logger({ upsellRedirectUrl, downsellRedirectUrl }, 'Cookie | Redirect URLs')
  await setRedirectCookie.call(req.server, {
    upsellRedirectUrl,
    downsellRedirectUrl,
    reply,
  })

  if (req.config.redirectUrl) {
    req.logger({ redirect: req.config.redirectUrl }, 'Config | Redirect')
    return reply.safeRedirect(req.config.redirectUrl)
  }
}

function getPageSelectColumns({ tableName, prefix }) {
  return [
    `${tableName}.id AS ${prefix}Id`,
    `${tableName}.editor_version AS ${prefix}EditorVersion`,
    `${tableName}.name AS ${prefix}Name`,
    `${tableName}.type AS ${prefix}Type`,
    `${tableName}.seo_name AS ${prefix}SeoName`,
    `${tableName}.seo_description AS ${prefix}SeoDescription`,
    `${tableName}.configs->\'scriptHead\' AS ${prefix}HeadScripts`,
    `${tableName}.script AS ${prefix}BodyScripts`,
    `${tableName}.configs->\'scriptPixel\' AS ${prefix}ScriptPixel`,
    `${tableName}.configs->\'scriptGTM\' AS ${prefix}ScriptGTM`,
    `${tableName}.section_css AS ${prefix}StyleGuide`,
    `${tableName}.configs->\'whatsapp\' AS ${prefix}Whatsapp`,
    `${tableName}.configs->\'checkoutLink\' AS ${prefix}CheckoutLink`,
    `${tableName}.slug AS ${prefix}Slug`,
    `${tableName}.configs->\'googleAnalytics\' AS ${prefix}GoogleAnalytics`,
    `${tableName}.configs->\'googleTagManager\' AS ${prefix}GoogleTagManager`,
    `${tableName}.configs->\'meta\' AS ${prefix}Meta`,
  ]
}

async function getNextPages({ pageId, nodeId, visitorId }) {
  let upsellRedirectUrl = null
  let downsellRedirectUrl = null

  const node = await this.funnelsDb.selectFrom('Nodes')
    .where(eb => eb.or([
      eb('Nodes.pageId', '=', pageId),
      eb('Nodes.id', '=', nodeId),
    ]))
    .where('Nodes.deletedAt', 'is', null)
    .select([
      'Nodes.id',
      'Nodes.tagIds',
      'Nodes.isMainStartOffer',
      'Nodes.isStartOffer',
    ])
    .executeTakeFirst()

  let nextNodes = []

  if (node) {
    nextNodes = await this.funnelsDb.selectFrom('Nodes')
      .leftJoin('Edges', 'Edges.to_node_id', 'Nodes.id')
      .where('Edges.from_node_id', '=', node.id)
      .where('Nodes.deletedAt', 'is', null)
      .where('Edges.deletedAt', 'is', null)
      .select([
        'Nodes.id',
        'Nodes.pageId',
        'Nodes.conditionIds',
        'Edges.direction',
      ])
      .execute()
  }

  const upsellNode = nextNodes.find(n => n.direction === 'upsell' || n.direction === 'truthy' || n.direction === null)

  const downsellNode = nextNodes.find(n => n.direction === 'downsell' || n.direction === 'falsy') || null

  if (node?.tagIds) {
    for (const tagId of node.tagIds) {
      await this.dispatcher.dispatch('crm.tag.apply.v1', {
        visitorId,
        tagId,
      })
    }
  }

  if (upsellNode && !upsellNode.conditionIds?.length) {
    const [upsellPage] = await new this.Query({ tableName: 'Pages', deletedAt: 'deleted_at' })
      .select(
        'slug',
      )
      .where({ 'Pages.id': upsellNode.pageId, 'Pages.active': true })
      .fetch()
      .run()

    upsellRedirectUrl = upsellPage.slug
  } else if (upsellNode?.conditionIds?.length) {
    const { upsellRedirectUrl: upsellUrl, downsellRedirectUrl: downsellUrl } = await getNextPages.call(this, { nodeId: upsellNode.id, visitorId })

    const lead = await this.crmDb.selectFrom('Leads')
      .select(['id', 'email'])
      .where('visitors', '@>', `{"${visitorId}"}`)
      .executeTakeFirst()

    const hasBuyed = lead
      ? await this.paymentsDb.selectFrom('Buyers')
        .innerJoin('GatewayBuyers', 'GatewayBuyers.buyer_id', 'Buyers.id')
        .leftJoin('Transactions', 'Transactions.gateway_buyer_id', 'GatewayBuyers.id')
        .leftJoin('Subscriptions', 'Subscriptions.gateway_buyer_id', 'GatewayBuyers.id')
        .leftJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gateway_recurrence_id')
        .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrence_id')
        .where('Buyers.email', '=', lead.email)
        .where(eb => eb.or([
          eb('Transactions.offerId', 'in', upsellNode.conditionIds),
          eb('Recurrences.offerId', 'in', upsellNode.conditionIds),
        ]))
        .select('Buyers.email')
        .executeTakeFirst()
      : false

    upsellRedirectUrl = hasBuyed ? upsellUrl : downsellUrl
  }

  if (downsellNode && !downsellNode.conditionIds?.length) {
    const [downsellPage] = await new this.Query({ tableName: 'Pages', deletedAt: 'deleted_at' })
      .select(
        'slug',
      )
      .where({ 'Pages.id': downsellNode.pageId, 'Pages.active': true })
      .fetch()
      .run()

    downsellRedirectUrl = downsellPage.slug
  } else if (downsellNode?.conditionIds?.length) {
    const { upsellRedirectUrl: upsellUrl, downsellRedirectUrl: downsellUrl } = await getNextPages.call(this, { nodeId: downsellNode.id, visitorId })

    const lead = await this.crmDb.selectFrom('Leads')
      .select(['id', 'email'])
      .where('visitors', '@>', `{"${visitorId}"}`)
      .executeTakeFirst()

    const hasBought = lead
      ? await this.paymentsDb.selectFrom('Buyers')
        .innerJoin('GatewayBuyers', 'GatewayBuyers.buyer_id', 'Buyers.id')
        .leftJoin('Transactions', 'Transactions.gateway_buyer_id', 'GatewayBuyers.id')
        .leftJoin('Subscriptions', 'Subscriptions.gateway_buyer_id', 'GatewayBuyers.id')
        .leftJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gateway_recurrence_id')
        .leftJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrence_id')
        .where('Buyers.email', '=', lead.email)
        .where(eb => eb.or([
          eb('Transactions.offerId', 'in', downsellNode.conditionIds),
          eb('Recurrences.offerId', 'in', downsellNode.conditionIds),
        ]))
        .select('Buyers.email')
        .executeTakeFirst()
      : false
    downsellRedirectUrl = hasBought ? upsellUrl : downsellUrl
  }

  return {
    upsellRedirectUrl,
    downsellRedirectUrl,
  }
}

async function setRedirectCookie({ upsellRedirectUrl, downsellRedirectUrl, reply }) {
  if (upsellRedirectUrl) {
    reply.setCookie('upsellRedirectUrl', upsellRedirectUrl, {
      path: '/',
      httpOnly: false,
    })
  }

  if (downsellRedirectUrl) {
    reply.setCookie('downsellRedirectUrl', downsellRedirectUrl, {
      path: '/',
      httpOnly: false,
    })
  }
}
