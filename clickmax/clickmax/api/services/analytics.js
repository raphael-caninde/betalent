import {
  differenceInDays,
  parse,
  subDays,
  addDays,
  setHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
} from 'date-fns'
import { jsonArrayFrom } from 'kysely/helpers/postgres'

export default async function(scope) {
  const { object, string, array } = scope.schema

  scope.get('/analytics/pages/:page', {
    handler: pages,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          projectSlug: string(),
        },
      ),
    },
  })

  scope.post('/analytics/funnels', {
    handler: funnels,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          projectId: string(),
          funnelId: string(),
          domain: string(),
          path: string(),
          period: {
            oneOf: [
              { type: 'string', enum: ['30d', '15d', '7d'] },
              {
                type: 'object',
                properties: {
                  startDate: string(),
                  endDate: string(),
                },
              },
            ],
          },
        },
        {
          nodes: array(
            object({
              id: string(),
              type: string(),
            }),
          ),
          edges: array(
            object(
              {
                source: string(),
                sourceSlug: string(),
              },
              {
                target: string(),
                targetSlug: string(),
              },
            ),
          ),
        },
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

async function pages(req, reply) {
  const { id: ownerId, template } = req.session.user
  const { projectSlug } = req.query
  const { page } = req.params
  let projectId

  if (projectSlug) {
    const [project] = await req.server.models.Project.findBySlug({
      slug: projectSlug,
      ownerId,
    })

    if (project) {
      projectId = project.id
    }
  }

  const data = {
    absolutes: {},
  }

  if (page === 'pages') {
    const timestamp = new Date()
    timestamp.setMonth(timestamp.getMonth() - 1)

    const analyticsResponse = await req.server.clickhouse.query({
      query: `SELECT
  countDistinct((visitor_id, page_id)) AS uniqueViews,
  countIfDistinct((visitor_id, page_id), created_at > '${timestamp
    .toISOString()
    .slice(0, 19)
    .replace('T', ' ')}') AS uniqueViewsLastMonth,
  count((visitor_id, page_id)) AS totalViews,
  countIf(created_at > '${timestamp
    .toISOString()
    .slice(0, 19)
    .replace('T', ' ')}') AS totalViewsLastMonth
FROM PageViews
WHERE project_id = '${projectId}'`,
      format: 'JSONEachRow',
    })

    const [[analyticsData], pages] = await Promise.all([
      analyticsResponse.json(),
      req.server.models.Page.query()
        .count('id', 'count')
        .where({ project_id: projectId })
        .if(template, query => query.whereNull('funnel_id'))
        .fetchAll()
        .run(),
    ])

    data.absolutes = {
      uniqueViews: Number(analyticsData?.uniqueViews || 0),
      uniqueViewsLastMonth: Number(analyticsData?.uniqueViewsLastMonth || 0),
      totalViews: Number(analyticsData?.totalViews || 0),
      totalViewsLastMonth: Number(analyticsData?.totalViewsLastMonth || 0),
      pages: Number(pages || 0),
    }
  } else if (page === 'cloakers') {
    const analyticsResponse = await req.server.clickhouse.query({
      query: `SELECT
  countIfDistinct((visitor_id, cloaker_id), allowed = TRUE) AS cloakersAllowed,
  countIfDistinct((visitor_id, cloaker_id), allowed = FALSE) AS cloakersBlocked
FROM CloakerAccess
WHERE project_id = '${projectId}'`,
      format: 'JSONEachRow',
    })
    const analyticsData = await analyticsResponse.json()

    data.absolutes = {
      cloakers:
        Number(analyticsData[0].cloakersAllowed) +
        Number(analyticsData[0].cloakersBlocked),
      cloakersAllowed: Number(analyticsData[0].cloakersAllowed),
      cloakersBlocked: Number(analyticsData[0].cloakersBlocked),
    }
  } else if (page === 'funnels') {
    const funnels = await new req.server.Query({
      tableName: 'ViewAnalyticsAbsolutes',
    })
      .sum('sales', 'sales')
      .sum('revenue', 'revenue')
      .where({
        project_id: projectId,
      })
      .whereNotNull('funnel_id')
      .groupBy('funnel_id')
      .fetchAll()
      .run()

    const pages = await req.server.models.Page.query()
      .select('id')
      .where({ project_id: projectId })
      .whereNotNull('funnel_id')
      .fetchAll()
      .run()

    let analyticsData
    if (pages.length) {
      const analyticsResponse = await req.server.clickhouse.query({
        query: `SELECT 
  countDistinct((visitor_id, page_id)) AS uniqueViews
FROM PageViews
WHERE page_id in (${pages.map(({ id }) => `'${id}'`).join(',')})`,
        format: 'JSONEachRow',
      });
      [analyticsData] = await analyticsResponse.json()
    }

    let totalSales = 0
    let totalRevenue = 0
    let totalRegisters = 0
    let totalBuyers = 0

    funnels.forEach((funnel) => {
      totalSales += parseInt(funnel.sales)
      totalRevenue += parseInt(funnel.revenue)
      totalRegisters += parseInt(funnel.registers)
      totalBuyers += parseInt(funnel.buyers)
    })

    data.absolutes = {
      uniqueViews: Number(analyticsData?.uniqueViews || 0),
      sales: totalSales || 0,
      revenue: totalRevenue / 100 || 0,
      registers: totalRegisters || 0,
      buyers: totalBuyers || 0,
      averageTicket:
        totalBuyers > 0 ? (totalRevenue / 100) / totalBuyers : 0,
    }
  } else if (page === 'dashboard') {
    const viewQuery = new req.server.Query({
      tableName: 'ViewAnalyticsAbsolutes',
    })
      .sum('sales_last_30_days', 'sales30Days')
      .sum('sales_last_60_days', 'sales60Days')
      .sum('revenue_last_30_days', 'revenue30Days')
      .sum('revenue_last_60_days', 'revenue60Days')
      .where({ owner_id: ownerId })
      .groupBy('owner_id')
      .fetch()
      .run()

    const [absolutes] = await viewQuery

    const sales30Days = Number(absolutes?.sales30Days) || 0
    const sales60Days = Number(absolutes?.sales60Days) || 0
    const revenue30Days = absolutes?.revenue30Days / 100 || 0
    const revenue60Days = absolutes?.revenue60Days / 100 || 0

    data.absolutes = {
      sales: sales30Days,
      revenue: revenue30Days,
      salesPercent: calculatePercentageChange(
        sales30Days,
        sales60Days - sales30Days,
      ),
      revenuePercent: calculatePercentageChange(
        revenue30Days,
        revenue60Days - revenue30Days,
      ),
    }
  }

  return reply.send({ data })
}

function calculatePeriods(period) {
  let currentPeriod = {}
  let lastPeriod = {}
  let currentPeriodDays = 0
  let lastPeriodDays = 0

  if (typeof period === 'string') {
    const tomorrowAtMidnight = addDays(
      setMilliseconds(setSeconds(setMinutes(setHours(new Date(), 0), 0), 0), 0),
      1,
    )
    currentPeriodDays = Number(period.replace('d', ''))
    lastPeriodDays = currentPeriodDays * 2

    currentPeriod = {
      startDate: subDays(tomorrowAtMidnight, currentPeriodDays),
      endDate: tomorrowAtMidnight,
    }

    lastPeriod = {
      startDate: subDays(tomorrowAtMidnight, lastPeriodDays),
      endDate: currentPeriod.startDate,
    }
  } else if (typeof period === 'object' && period.startDate && period.endDate) {
    const startDate = parse(period.startDate, 'dd/MM/yyyy', new Date())
    // Add one day to the end date to include the whole day
    const endDate = addDays(parse(period.endDate, 'dd/MM/yyyy', new Date()), 1)

    currentPeriodDays = differenceInDays(endDate, startDate)
    lastPeriodDays = currentPeriodDays * 2

    currentPeriod = { startDate, endDate }
    lastPeriod = {
      startDate: subDays(endDate, lastPeriodDays),
      endDate: startDate,
    }
  } else {
    throw new Error('Invalid period format')
  }
  return { currentPeriod, lastPeriod, currentPeriodDays, lastPeriodDays }
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function funnels(req, reply) {
  const { funnelId, period, areFeesApplied = true } = req.body
  let { nodes, edges } = req.body
  const sellerId = req.session.user.id
  const CLICKMAX_FEE = 6

  await req.featureBlock({ feature: 'funnel_analytics' })

  const { currentPeriod, lastPeriod } = calculatePeriods(period)

  const nodeInfos = {
    Captura: 'leads',
    Presell: 'sales',
    Upsell: 'sales',
    Downsell: 'sales',
    Vendas: 'sales',
  }

  let pages = []
  if (!nodes || !edges) {
    ({ nodes, edges, pages } = await fetchFunnelData(req, funnelId, this.log))
  } else {
    pages = await fetchPages(req, funnelId)
  }

  const { pageIds, pageLeadsIds, nodePage } = extractPageData(pages, nodeInfos)

  const [salesCurrent, salesLast] = await Promise.all([
    getSalesCountByPage(
      pageIds,
      req,
      currentPeriod,
      areFeesApplied,
      sellerId,
      CLICKMAX_FEE,
    ),
    getSalesCountByPage(
      pageIds,
      req,
      lastPeriod,
      areFeesApplied,
      sellerId,
      CLICKMAX_FEE,
    ),
  ])

  const pageTrackingsQuery = {
    salesCurrentPeriod: salesCurrent,
    salesLastPeriod: salesLast,
  }

  const filteredPageViewsQueryAllTime = `
    WITH FilteredPageViews AS (
      SELECT visitor_id, page_id, created_at
      FROM PageViews
      WHERE page_id IN (${pageIds.map(id => `'${id}'`).join(',')})
      AND owner_id = '${req.session.user.id}'
    )`

  const filteredPageViewsQueryCurrentPeriod = `
  WITH FilteredPageViews AS (
    SELECT visitor_id, page_id, created_at
    FROM PageViews
    WHERE page_id IN (${pageIds.map(id => `'${id}'`).join(',')})
    AND owner_id = '${req.session.user.id}'
    AND created_at > '${currentPeriod.startDate
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ')}'
  )`

  const pageLeadsQuery = buildPageLeadsQuery(req, pageLeadsIds, currentPeriod)

  const edgesWithPageIds = edges.map(edge => ({
    ...edge,
    sourcePageId: nodePage[edge.source],
    targetPageId: nodePage[edge.target],
  }))

  const analyticsData = await fetchAnalyticsData(
    req,
    edgesWithPageIds,
    filteredPageViewsQueryCurrentPeriod,
  )

  const funnelsFetch = analyticsQueries.funnelDetails(
    {
      pageIds,
      currentDate: currentPeriod.startDate,
      lastDate: lastPeriod.startDate,
    },
    req.server.clickhouse,
    filteredPageViewsQueryAllTime,
  )

  const [
    absolutes,
    { absolutes: absoluteViews, multiples },
    pageSales,
    pageLeads,
  ] = await Promise.all([
    fetchLeadsCount(req, pageIds, currentPeriod, lastPeriod),
    funnelsFetch,
    pageTrackingsQuery,
    pageLeadsQuery.fetchAll().run(),
  ])

  const funnelNodes = calculateFunnelNodes(pages, multiples)

  const response = buildResponse({
    absolutes,
    absoluteViews,
    pageSales,
    pageLeads,
    funnelNodes,
    nodes,
    nodePage,
    analyticsData,
    edges,
    nodeInfos,
  })

  return reply.send(response)
}

async function fetchSubscriptions(paymentsDb, trackingIds, clickmaxFee) {
  return paymentsDb
    .selectFrom('Subscriptions')
    .innerJoin(
      'GatewayRecurrences',
      'GatewayRecurrences.id',
      'Subscriptions.gatewayRecurrenceId',
    )
    .innerJoin(
      'Recurrences',
      'Recurrences.id',
      'GatewayRecurrences.recurrenceId',
    )
    .innerJoin('Sellers', 'Sellers.id', 'Recurrences.sellerId')
    .innerJoin('GatewaySellers', 'GatewaySellers.sellerId', 'Sellers.id')
    .leftJoin('Transactions', 'Transactions.subscriptionId', 'Subscriptions.id')
    .leftJoin(
      'AffiliateSplits',
      'AffiliateSplits.subscriptionId',
      'Subscriptions.id',
    )
    .leftJoin(
      'CoproductionSplits',
      'CoproductionSplits.subscriptionId',
      'Subscriptions.id',
    )
    .select(({ eb }) => [
      'Subscriptions.id as subscriptionId',
      'Subscriptions.trackingId',
      jsonArrayFrom(
        eb
          .selectFrom('Transactions')
          .innerJoin(
            'GatewaySellers',
            'GatewaySellers.id',
            'Transactions.gatewaySellerId',
          )
          .select([
            'Transactions.id as transactionId',
            'Transactions.amount',
            'Transactions.status',
            'GatewaySellers.sellerId as ownerId',
          ])
          .groupBy(['Transactions.id', 'GatewaySellers.sellerId'])
          .where('Transactions.status', '=', 'paid')
          .whereRef(
            'Transactions.subscriptionId',
            '=',
            eb.ref('Subscriptions.id'),
          ),
      ).as('transactions'),
      jsonArrayFrom(
        eb
          .selectFrom('AffiliateSplits')
          .innerJoin(
            'GatewaySellers',
            'GatewaySellers.id',
            'AffiliateSplits.gatewaySellerId',
          )
          .select([
            'AffiliateSplits.amount as affiliateAmount',
            'GatewaySellers.sellerId as affiliateId',
          ])
          .whereRef(
            'AffiliateSplits.subscriptionId',
            '=',
            eb.ref('Subscriptions.id'),
          ),
      ).as('affiliateSplits'),
      jsonArrayFrom(
        eb
          .selectFrom('CoproductionSplits')
          .innerJoin(
            'GatewaySellers',
            'GatewaySellers.id',
            'CoproductionSplits.gatewaySellerId',
          )
          .select([
            'CoproductionSplits.amount as coproductionAmount',
            'GatewaySellers.sellerId as coproducerId',
          ])
          .whereRef(
            'CoproductionSplits.subscriptionId',
            '=',
            eb.ref('Subscriptions.id'),
          ),
      ).as('coproductionSplits'),
    ])
    .where('Subscriptions.trackingId', 'in', trackingIds)
    .groupBy([
      'Subscriptions.id',
      'Subscriptions.trackingId',
      'GatewaySellers.sellerId',
    ])
    .execute()
    .then(subscriptions =>
      subscriptions.map(subscription => ({
        ...subscription,
        clickmaxFeeSplit: Math.ceil(
          (subscription.transactions[0]?.amount || 0) * (clickmaxFee / 100),
        ),
      })),
    )
}

async function fetchTransactions(paymentsDb, trackingIds, clickmaxFee) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin(
      'GatewaySellers',
      'GatewaySellers.id',
      'Transactions.gatewaySellerId',
    )
    .select(({ eb }) => [
      'Transactions.id as transactionId',
      'Transactions.amount',
      'Transactions.status',
      'Transactions.trackingId',
      'GatewaySellers.sellerId as ownerId',
      jsonArrayFrom(
        eb
          .selectFrom('AffiliateSplits')
          .innerJoin(
            'GatewaySellers',
            'GatewaySellers.id',
            'AffiliateSplits.gatewaySellerId',
          )
          .select([
            'AffiliateSplits.amount as affiliateAmount',
            'GatewaySellers.sellerId as affiliateId',
          ])
          .whereRef(
            'AffiliateSplits.transactionId',
            '=',
            eb.ref('Transactions.id'),
          ),
      ).as('affiliateSplits'),
      jsonArrayFrom(
        eb
          .selectFrom('CoproductionSplits')
          .innerJoin(
            'GatewaySellers',
            'GatewaySellers.id',
            'CoproductionSplits.gatewaySellerId',
          )
          .select([
            'CoproductionSplits.amount as coproductionAmount',
            'GatewaySellers.sellerId as coproducerId',
          ])
          .whereRef(
            'CoproductionSplits.transactionId',
            '=',
            eb.ref('Transactions.id'),
          ),
      ).as('coproductionSplits'),
    ])
    .where('Transactions.status', '=', 'paid')
    .where('Transactions.trackingId', 'in', trackingIds)
    .groupBy(['Transactions.id', 'GatewaySellers.sellerId'])
    .execute()
    .then(transactions =>
      transactions.map(transaction => ({
        ...transaction,
        clickmaxFeeSplit: Math.ceil(
          (transaction.amount || 0) * (clickmaxFee / 100),
        ),
      })),
    )
}

function processTransactions(transactions, type, sellerId, areFeesApplied) {
  return transactions.map(
    ({
      transactionId,
      amount,
      affiliateSplits,
      coproductionSplits,
      clickmaxFeeSplit,
      trackingId,
    }) => {
      const sellerAffiliate = affiliateSplits.find(
        ({ affiliateId }) => affiliateId === sellerId,
      )
      const sellerCoproducer = coproductionSplits.find(
        ({ coproducerId }) => coproducerId === sellerId,
      )
      const commissionAmount =
        (sellerAffiliate?.affiliateAmount || 0) +
        (sellerCoproducer?.coproductionAmount || 0)
      const affiliateAmount = affiliateSplits[0]?.affiliateAmount || 0
      const coproductionAmount = coproductionSplits.reduce(
        (acc, { coproductionAmount = 0 }) => acc + coproductionAmount,
        0,
      )
      const netAmount = amount
        ? amount - affiliateAmount - coproductionAmount - clickmaxFeeSplit
        : 0

      return {
        transactionId,
        trackingId,
        netAmount: areFeesApplied
          ? sellerAffiliate || sellerCoproducer
            ? commissionAmount
            : netAmount
          : amount,
        type,
      }
    },
  )
}

async function getTransactionAmountsByTrackingIds(
  trackingIds,
  req,
  areFeesApplied,
  sellerId,
  clickmaxFee,
) {
  if (!trackingIds || !trackingIds.length) {
    return {}
  }
  const subscriptions = await fetchSubscriptions(
    req.server.paymentsDb,
    trackingIds,
    clickmaxFee,
  )
  const transactions = await fetchTransactions(
    req.server.paymentsDb,
    trackingIds,
    clickmaxFee,
  )

  req.server.paymentsDb.fixInnerSnakeCase(subscriptions, 'transactions')
  req.server.paymentsDb.fixInnerSnakeCase(subscriptions, 'affiliateSplits')
  req.server.paymentsDb.fixInnerSnakeCase(subscriptions, 'coproductionSplits')
  req.server.paymentsDb.fixInnerSnakeCase(transactions, 'affiliateSplits')
  req.server.paymentsDb.fixInnerSnakeCase(transactions, 'coproductionSplits')

  const subscriptionsTransactions = subscriptions.flatMap((subscription) => {
    return subscription.transactions.flatMap((transaction) => {
      return {
        transactionId: transaction.transactionId,
        amount: transaction.amount,
        affiliateSplits: subscription.affiliateSplits,
        coproductionSplits: subscription.coproductionSplits,
        clickmaxFeeSplit: subscription.clickmaxFeeSplit,
        trackingId: subscription.trackingId,
      }
    })
  })

  const mergedTransactions = [
    ...processTransactions(
      subscriptionsTransactions,
      'recurring',
      sellerId,
      areFeesApplied,
    ),
    ...processTransactions(transactions, 'normal', sellerId, areFeesApplied),
  ]

  if (!mergedTransactions.length) {
    return { normal: {}, recurring: {} }
  }
  const response = mergedTransactions.reduce(
    (acc, { trackingId, netAmount = 0, type }) => {
      acc[type] = acc[type] || {}
      acc[type][trackingId] = (acc[type][trackingId] || 0) + netAmount
      return acc
    },
    { normal: {}, recurring: {} },
  )

  return response
}

async function getSalesCountByPage(
  pageIds,
  req,
  period,
  areFeesApplied,
  sellerId,
  clickmaxFee,
) {
  if (!pageIds.length) {
    return {
      salesSummary: {
        totalSales: 0,
        totalAmount: 0,
        recurringSales: 0,
        totalAmountRecurringSales: 0,
      },
      pages: {},
    }
  }

  const trackingQuery = req.server.paymentsDb
    .selectFrom('Trackings')
    .select(['page_id as pageId', 'id as trackingId'])
    .where('page_id', 'in', pageIds)
    .where(eb =>
      eb.and([
        eb('createdAt', '>=', period.startDate),
        eb('createdAt', '<', period.endDate),
      ]),
    )

  const trackings = await trackingQuery.execute()

  if (!trackings.length) {
    return {
      salesSummary: {
        totalSales: 0,
        totalAmount: 0,
        recurringSales: 0,
        totalAmountRecurringSales: 0,
      },
      pages: {},
    }
  }

  const allTrackingIds = trackings.map(({ trackingId }) => trackingId)

  const transactionData = await getTransactionAmountsByTrackingIds(
    allTrackingIds,
    req,
    areFeesApplied,
    sellerId,
    clickmaxFee,
  )

  const pageSalesData = trackings.reduce(
    (acc, { trackingId, pageId }) => {
      const normalAmount = transactionData.normal[trackingId] || 0
      const recurringAmount = transactionData.recurring[trackingId] || 0
      const totalAmount = normalAmount + recurringAmount

      if (!acc.pages[pageId]) {
        acc.pages[pageId] = {
          trackings: [],
          salesSummary: {
            totalSales: 0,
            totalAmount: 0,
            recurringSales: 0,
            totalAmountRecurringSales: 0,
          },
        }
      }

      acc.pages[pageId].trackings.push({
        [trackingId]: { normalAmount, recurringAmount, totalAmount },
      })
      acc.pages[pageId].salesSummary.totalSales += totalAmount > 0 ? 1 : 0
      acc.pages[pageId].salesSummary.totalAmount += totalAmount
      acc.pages[pageId].salesSummary.recurringSales +=
        recurringAmount > 0 ? 1 : 0
      acc.pages[pageId].salesSummary.totalAmountRecurringSales +=
        recurringAmount

      acc.salesSummary.totalSales += totalAmount > 0 ? 1 : 0
      acc.salesSummary.totalAmount += totalAmount
      acc.salesSummary.recurringSales += recurringAmount > 0 ? 1 : 0
      acc.salesSummary.totalAmountRecurringSales += recurringAmount

      return acc
    },
    {
      salesSummary: {
        totalSales: 0,
        totalAmount: 0,
        recurringSales: 0,
        totalAmountRecurringSales: 0,
      },
      pages: {},
    },
  )

  return pageSalesData
}

async function fetchFunnelData(req, funnelId, log) {
  const url = env.CLICKMAX_FUNNELS_API_URL
  const response = await fetch(`${url}/funnels/analytics/${funnelId}`, {
    method: 'GET',
    headers: { Cookie: req.headers.cookie },
  })

  if (!response.ok) {
    try {
      const json = await response.json()
      log?.error(json)
    } catch (error) {
      log?.error(error)
    }
    throw new Error('Failed to fetch funnel data')
  }

  const data = await response.json()
  return { nodes: data.nodes, edges: data.edges, pages: data.pages }
}

async function fetchPages(req, funnelId) {
  return req.server.models.Page.query()
    .select('id', 'type', 'FunnelNodes.id AS funnelNodeId')
    .leftJoin(req.server.models.FunnelNode, 'page_id', 'id')
    .where('FunnelNodes.funnel_id', funnelId)
    .fetchAll()
    .run()
}

function extractPageData(pages, nodeInfos) {
  return pages.reduce(
    (acc, page) => {
      acc.pageIds.push(page.id)
      const type = nodeInfos[page.type]
      if (type === 'sales') {
        acc.pageSalesIds.push(page.id)
      } else if (type === 'leads') {
        acc.pageLeadsIds.push(page.id)
      }
      acc.nodePage[page.funnelNodeId] = page.id
      return acc
    },
    { pageIds: [], pageSalesIds: [], pageLeadsIds: [], nodePage: {} },
  )
}

function buildPageLeadsQuery(req, pageLeadsIds, currentPeriod) {
  const query = req.server.models.Lead.query()
    .select('page_id')
    .count('id', 'total')
    .where('created_at', '>', currentPeriod.startDate)
    .groupBy('page_id')

  if (pageLeadsIds.length) {
    query.whereIn('page_id', pageLeadsIds)
  }

  return query
}

async function fetchAnalyticsData(req, edges, filteredPageViewsQuery) {
  const validEdges = edges.filter(
    ({ sourcePageId, targetPageId }) => sourcePageId && targetPageId,
  )

  if (validEdges.length === 0) {
    req.log.warn('No valid edges with sourcePageId and targetPageId found for analytics')
    return []
  }

  const uniqueViewsQuery = `
    ${filteredPageViewsQuery}
    SELECT
      fromPV.page_id AS fromPageId,
      toPV.page_id AS toPageId,
      COUNT(DISTINCT (fromPV.visitor_id, fromPV.page_id, toPV.page_id)) AS uniqueViews
    FROM
      FilteredPageViews AS fromPV
    INNER JOIN FilteredPageViews AS toPV ON
      fromPV.visitor_id = toPV.visitor_id
    WHERE
      ${validEdges
        .map(
          ({ sourcePageId, targetPageId }) =>
            `fromPV.page_id = '${sourcePageId}' AND toPV.page_id = '${targetPageId}'`,
        )
        .join(' OR ')}
    GROUP BY fromPV.page_id, toPV.page_id
  `
  if (
    edges.some(({ sourcePageId, targetPageId }) => sourcePageId && targetPageId)
  ) {
    const analyticsResponse = await req.server.clickhouse.query({
      query: uniqueViewsQuery,
      format: 'JSONEachRow',
    })
    return await analyticsResponse.json()
  }
  return []
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @returns
 */
async function fetchLeadsCount(req, pageIds, currentPeriod, lastPeriod) {
  const absolutes = await req.server.crmDb
    .selectFrom('Leads')
    .select(({ fn }) => [
      fn
        .count('Leads.id')
        .distinct()
        .filterWhere('Leads.pageId', 'in', pageIds)
        .filterWhere('Leads.createdAt', '>=', currentPeriod.startDate)
        .filterWhere('Leads.createdAt', '<', currentPeriod.endDate)
        .as('leadsCurrentPeriod'),
      fn
        .count('Leads.id')
        .distinct()
        .filterWhere('Leads.pageId', 'in', pageIds)
        .filterWhere('Leads.createdAt', '>=', lastPeriod.startDate)
        .filterWhere('Leads.createdAt', '<', lastPeriod.endDate)
        .as('leadsLastPeriod'),
    ])
    .executeTakeFirst()

  return {
    leadsCurrentPeriod: absolutes.leadsCurrentPeriod || 0,
    leadsLastPeriod: absolutes.leadsLastPeriod || 0,
  }
}

function calculateFunnelNodes(pages, multiples) {
  return pages.reduce((acc, page) => {
    const views = multiples?.find(({ pageId }) => pageId === page.id)
    acc[page.funnelNodeId] = Number(views?.viewsCurrentMonth || 0)
    return acc
  }, {})
}

function buildResponse({
  absolutes,
  absoluteViews,
  pageSales,
  pageLeads,
  funnelNodes,
  nodes,
  nodePage,
  analyticsData,
  edges,
  nodeInfos,
}) {
  const leadsCurrentPeriod = Number(absolutes.leadsCurrentPeriod) || 0
  const leadsLastPeriod = Number(absolutes.leadsLastPeriod) || 0
  const revenueCurrentPeriod =
    pageSales.salesCurrentPeriod.salesSummary.totalAmount / 100 || 0
  const revenueLastPeriod =
    pageSales.salesLastPeriod.salesSummary.totalAmount / 100 || 0
  const salesCurrentPeriod =
    pageSales.salesCurrentPeriod.salesSummary.totalSales || 0
  const salesLastPeriod =
    pageSales.salesLastPeriod.salesSummary.totalSales || 0
  const recurringSalesCurrentPeriod =
    pageSales.salesCurrentPeriod.salesSummary.recurringSales || 0
  const recurringSalesLastPeriod =
    pageSales.salesLastPeriod.salesSummary.recurringSales || 0

  return {
    sales: salesCurrentPeriod,
    salesPercent: calculatePercentageChange(
      salesCurrentPeriod,
      salesLastPeriod,
    ),
    recurringSales: recurringSalesCurrentPeriod,
    recurringSalesPercent: calculatePercentageChange(
      recurringSalesCurrentPeriod,
      recurringSalesLastPeriod,
    ),
    revenue: revenueCurrentPeriod,
    revenuePercent: calculatePercentageChange(
      revenueCurrentPeriod,
      revenueLastPeriod,
    ),
    averageTicket:
      Number((revenueCurrentPeriod / salesCurrentPeriod).toFixed(2)) || 0,
    averageTicketPercent:
      calculatePercentageChange(
        revenueCurrentPeriod / salesCurrentPeriod,
        revenueLastPeriod / salesLastPeriod,
      ) || 0,
    leads: leadsCurrentPeriod,
    leadsPercent: calculatePercentageChange(
      leadsCurrentPeriod,
      leadsLastPeriod,
    ),
    uniqueViews: Number(absoluteViews?.viewsCurrentMonth) || 0,
    uniqueViewsPercent: calculatePercentageChange(
      Number(absoluteViews?.viewsCurrentMonth) || 0,
      Number(absoluteViews?.viewsLastMonth) || 0,
    ),
    earningsPerClick:
      revenueCurrentPeriod / Number(absoluteViews?.clicksCurrentMonth) || 0,
    earningsPerClickPercent:
      calculatePercentageChange(
        revenueCurrentPeriod / Number(absoluteViews?.clicksCurrentMonth) || 0,
        revenueLastPeriod / Number(absoluteViews?.clicksLastMonth) || 0,
      ) || 0,
    nodes: nodes.map((node) => {
      const id = node.id
      const pageId = nodePage[id]
      const data = {
        id,
        uniqueViews: funnelNodes[node.id],
        sales:
          pageSales.salesCurrentPeriod.pages[pageId]?.salesSummary.totalSales ||
          0,
        revenue:
          pageSales.salesCurrentPeriod.pages[pageId]?.salesSummary.totalAmount /
            100 || 0,
      }

      const type = nodeInfos[node.type]

      if (type === 'leads') {
        data[type] =
          pageLeads.find(({ pageId }) => pageId === nodePage[node.id])?.total ||
          0
      }

      return data
    }),
    edges: edges.map((edge) => {
      const sourcePageId = edge.sourcePageId || nodePage[edge.source]
      const targetPageId = edge.targetPageId || nodePage[edge.target]
      const metrics =
        analyticsData.find(
          ({ fromPageId, toPageId }) =>
            fromPageId === sourcePageId && toPageId === targetPageId,
        )?.uniqueViews || 0

      const trafficPercent =
        Math.min((Number(metrics) * 100) / funnelNodes[edge.source], 100) || 0

      return {
        traffic: Number(metrics),
        trafficPercent,
        source: edge.source,
        target: edge.target,
      }
    }),
  }
}

function calculatePercentageChange(newValue, oldValue) {
  if (oldValue === 0) {
    return 0
  }

  return Number((((newValue - oldValue) / oldValue) * 100).toFixed(2))
}

const analyticsQueries = {
  funnelDetails: async(
    { pageIds, currentDate, lastDate },
    clickhouse,
    filteredPageViewsQuery,
  ) => {
    if (!pageIds.length) {
      return {
        multiples: [],
        absolutes: {
          viewsCurrentMonth: 0,
          viewsLastMonth: 0,
          clicksCurrentMonth: 0,
          clicksLastMonth: 0,
        },
      }
    }

    const absolutesResponseQuery = `
        ${filteredPageViewsQuery}
        SELECT
            countIfDistinct(fpv.visitor_id, fpv.created_at > '${currentDate
              .toISOString()
              .slice(0, 19)
              .replace('T', ' ')}')
              AS viewsCurrentMonth,
            countIfDistinct(fpv.visitor_id, 
              fpv.created_at > '${lastDate
                .toISOString()
                .slice(0, 19)
                .replace('T', ' ')}' 
              AND fpv.created_at <= '${currentDate
                .toISOString()
                .slice(0, 19)
                .replace('T', ' ')}')
              AS viewsLastMonth,
            countIf(fpv.created_at > '${currentDate
              .toISOString()
              .slice(0, 19)
              .replace('T', ' ')}')
              AS clicksCurrentMonth,
            countIf(fpv.created_at > '${lastDate
              .toISOString()
              .slice(0, 19)
              .replace('T', ' ')}' 
              AND fpv.created_at <= '${currentDate
                .toISOString()
                .slice(0, 19)
                .replace('T', ' ')}')
              AS clicksLastMonth
          FROM
            FilteredPageViews AS fpv`

    const multiplesResponseQuery = `
        ${filteredPageViewsQuery}
        SELECT
            fpv.page_id AS pageId,
            countIfDistinct((fpv.visitor_id, fpv.page_id), fpv.created_at > '${currentDate
              .toISOString()
              .slice(0, 19)
              .replace('T', ' ')}')
              AS viewsCurrentMonth
          FROM FilteredPageViews AS fpv
          WHERE fpv.page_id in (${pageIds.map(id => `'${id}'`).join(',')})
          GROUP BY fpv.page_id`

    const [[absolutes], multiples] = await Promise.all([
      (
        await clickhouse.query({
          query: absolutesResponseQuery,
          format: 'JSONEachRow',
        })
      ).json(),
      (
        await clickhouse.query({
          query: multiplesResponseQuery,
          format: 'JSONEachRow',
        })
      ).json(),
    ])

    return {
      multiples,
      absolutes: {
        ...absolutes,
        clicksCurrentMonth: absolutes.clicksCurrentMonth || 0,
        clicksLastMonth: absolutes.clicksLastMonth || 0,
      },
    }
  },
}
