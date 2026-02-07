import fp from 'fastify-plugin'

const ONE_WEEK = 60 * 60 * 24 * 7

export default fp(async function(scope) {
  scope.decorate('invalidatePageServerCache', async params => await invalidatePageServerCache(scope, params))
  scope.decorate('setPageServerV1Cache', async params => await setPageServerV1Cache(scope, params))
})

async function invalidatePageServerCache(scope, { domainName, funnelPath, pagePath, pageId }) {
  if (!domainName && !pageId) {
    throw new Error('Missing domainName or pageId')
  }
  const arrayOfKeys = []

  if (domainName) {
    arrayOfKeys.push(...formatCacheKeys({ domainName, funnelPath, pagePath }))
  }

  if (pageId) {
    const pages = await scope.models.Page.query()
      .select(
        'slug AS pageSlug',
        'HomePageDomain.name AS homePageDomainName',
        'PageDomain.name AS pageDomainName',
        'Funnels.path AS funnelPath',
        'FunnelDomain.name AS funnelDomainName',
        'AdCloakers.route AS adCloakerRoute',
        'AdCloakerDomain.name AS adCloakerName',
        'NeutralCloakers.route AS neutralCloakerRoute',
        'NeutralCloakerDomain.name AS neutralCloakerName',
      )
      .leftJoin({ model: { tableName: 'Domains' }, alias: 'PageDomain' }, 'id', 'domain_id')
      .leftJoin({ model: { tableName: 'Domains' }, alias: 'HomePageDomain' }, 'page_id', 'id')
      .leftJoin({ model: { tableName: 'Funnels' } }, 'id', 'funnel_id')
      .leftJoin({ model: { tableName: 'Domains' }, alias: 'FunnelDomain' }, 'id', 'Funnels.domain_id')
      .leftJoin({ model: { tableName: 'Cloakers' }, alias: 'AdCloakers' }, 'ad_page_id', 'id')
      .leftJoin({ model: { tableName: 'Domains' }, alias: 'AdCloakerDomain' }, 'id', 'AdCloakers.domain_id')
      .leftJoin({ model: { tableName: 'Cloakers' }, alias: 'NeutralCloakers' }, 'neutral_page_id', 'id')
      .leftJoin({ model: { tableName: 'Domains' }, alias: 'NeutralCloakerDomain' }, 'id', 'NeutralCloakers.domain_id')
      .where({ id: pageId })
      .fetchAll()
      .run()

    for (const page of pages) {
      arrayOfKeys.push(
        ...formatCacheKeys({ domainName: page.pageDomainName, pagePath: page.pageSlug }),
        ...formatCacheKeys({ domainName: page.homePageDomainName, pagePath: '' }),
        ...formatCacheKeys({ domainName: page.adCloakerName, pagePath: page.adCloakerRoute }),
        ...formatCacheKeys({ domainName: page.neutralCloakerName, pagePath: page.neutralCloakerRoute }),
        ...formatCacheKeys({ domainName: page.funnelDomainName, funnelPath: page.funnelPath, pagePath: '' }),
        ...formatCacheKeys({ domainName: page.funnelDomainName, pagePath: page.pageSlug }),
      )
    }
  }

  const values = []

  for (const key of removeDuplicates(arrayOfKeys)) {
    let cursor = 0
    do {
      const [newCursor, value] = await scope.redis.scan(cursor, 'MATCH', key, 'COUNT', 1000)

      cursor = newCursor

      values.push(...value)
    } while (cursor !== '0')
  }

  if (values.length) {
    scope.redis.del(...values)
  }
}

async function setPageServerV1Cache(scope, {
  pageId,
  pageType,
  body,
  mainCss,
  sectionCss,
}) {
  if (!pageId) {
    throw new Error('PageId is required')
  }

  const redisBaseKey = `{clickmax-site}:v1:${pageId}`

  await Promise.all([
    scope.redis.set(`${redisBaseKey}:body`, body, 'EX', ONE_WEEK),
    scope.redis.set(`${redisBaseKey}:mainCss`, mainCss, 'EX', ONE_WEEK),
    scope.redis.set(`${redisBaseKey}:sectionCss`, sectionCss, 'EX', ONE_WEEK),
    scope.redis.set(`${redisBaseKey}:pageType`, pageType, 'EX', ONE_WEEK),
  ])
}

function formatCacheKeys({ domainName, funnelPath, pagePath }) {
  if (!domainName) {
    return []
  }

  if (funnelPath && pagePath) {
    return [
      `{clickmax-site}:GET:https://${domainName}/${funnelPath}/${pagePath}:config`,
      `{clickmax-site}:POST:https://${domainName}/${funnelPath}/${pagePath}:config`,
    ]
  } else if (funnelPath && pagePath === '') {
    return [
      `{clickmax-site}:GET:https://${domainName}/${funnelPath}:config`,
      `{clickmax-site}:POST:https://${domainName}/${funnelPath}:config`,
    ]
  } else if (funnelPath) {
    return [
      `{clickmax-site}:GET:https://${domainName}/${funnelPath}:config`,
      `{clickmax-site}:GET:https://${domainName}/${funnelPath}/*:config`,
      `{clickmax-site}:POST:https://${domainName}/${funnelPath}:config`,
      `{clickmax-site}:POST:https://${domainName}/${funnelPath}/*:config`,
    ]
  } else if (pagePath === '') {
    return [
      `{clickmax-site}:GET:https://${domainName}:config`,
      `{clickmax-site}:POST:https://${domainName}:config`,
    ]
  } else if (pagePath) {
    return [
      `{clickmax-site}:GET:https://${domainName}/${pagePath}:config`,
      `{clickmax-site}:GET:https://${domainName}/*/${pagePath}:config`,
      `{clickmax-site}:POST:https://${domainName}/${pagePath}:config`,
      `{clickmax-site}:POST:https://${domainName}/*/${pagePath}:config`,
    ]
  } else {
    return [
      `{clickmax-site}:GET:https://${domainName}*:config`,
      `{clickmax-site}:POST:https://${domainName}*:config`,
    ]
  }
}

function removeDuplicates(arr) {
  return Array.from(new Map(arr.map(value => [value, true])), ([key]) => key)
}
