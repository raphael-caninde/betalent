import { webhookEvents, webhookPlatforms } from '@clickmax/config'

export default async function(scope) {
  const { object, number, string } = scope.schema

  scope.get('/owners/:ownerId/webhooks', {
    handler: list,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          page: number(),
          perPage: number(),
          column: string(),
          order: string(),
          type: string(),
          platform: string(),
          status: string(),
        },
      ),
    },
  })

  scope.get('/owners/:ownerId/webhooks/filters', {
    handler: filter,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          type: string(),
          platform: string(),
          status: string(),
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
async function list(req, reply) {
  const {
    page = 1,
    perPage = 100,
    column = 'created_at',
    order = 'DESC',
    status = null,
    type = null,
    platform = null,
  } = req.query
  const { ownerId } = req.params

  const columnArray = column.split(',')
  const orderArray = order.split(',')

  const orderBy = columnArray.flatMap((col, idx) => {
    const direction = orderArray[idx] ? orderArray[idx].trim() : 'ASC'

    if (col === 'request') {
      return [
        { column: 'OutgoingRecords.totalOut', direction },
        { column: 'IncomingRecords.totalIn', direction },
      ]
    }
    return { column: col.trim(), direction }
  })

  const incomingConditions = { platform, active: status }
  const outgoingConditions = { trigger: platform, active: status }

  const processConditions = (conditions, countQuery, dataQuery) => {
    for (const key in conditions) {
      if (conditions[key] !== null) {
        const values = conditions[key].split(',')
        countQuery.whereIn(key, values)
        dataQuery.whereIn(key, values)
      }
    }
  }

  const incomingCountQuery = new req.server.Query({
    tableName: 'Incomings',
    deletedAt: 'deleted_at',
  })
    .select('active', 'platform')
    .where({ owner_id: ownerId })

  const incomingDataQuery = new req.server.Query({
    tableName: 'Incomings',
    deletedAt: 'deleted_at',
  })
    .select('id', 'name', "'in' AS type", 'slug AS url', 'platform', 'active', 'created_at')
    .where({ owner_id: ownerId })

  processConditions(incomingConditions, incomingCountQuery, incomingDataQuery)

  const outgoingCountQuery = new req.server.Query({
    tableName: 'Outgoings',
    deletedAt: 'deleted_at',
  })
    .select('active', 'platform')
    .where({ owner_id: ownerId })

  const outgoingDataQuery = new req.server.Query({
    tableName: 'Outgoings',
    deletedAt: 'deleted_at',
  })
    .select('id', 'name', "'out' AS type", 'url', 'platform', 'active', 'created_at')
    .where({ owner_id: ownerId })

  processConditions(outgoingConditions, outgoingCountQuery, outgoingDataQuery)

  let withCountQuery
  let withDataQuery

  if (type !== null && type.split(',').length === 1) {
    if (type.split(',').includes('in')) {
      withCountQuery = incomingCountQuery.fetchAll()
      withDataQuery = incomingDataQuery.fetchAll()
    } else if (type.split(',').includes('out')) {
      withCountQuery = outgoingCountQuery.fetchAll()
      withDataQuery = outgoingDataQuery.fetchAll()
    }
  } else {
    withCountQuery = outgoingCountQuery.unionAll(incomingCountQuery.fetchAll()).fetchAll()
    withDataQuery = outgoingDataQuery.unionAll(incomingDataQuery.fetchAll()).fetchAll()
  }

  const countsQuery = new req.server.Query({ tableName: 'webhooks' })
    .with(withCountQuery, 'webhooks')
    .select('active')
    .count('active')
    .groupBy('active')
    .fetchAll()
    .run()

  const webhooksQuery = new req.server.Query({ tableName: 'webhooks' })
    .select('id', 'name', 'type', 'url', 'platform', 'active', 'created_at')
    .with(withDataQuery, 'webhooks')
    .count('OutgoingRecords.id', 'totalOut')
    .count('IncomingRecords.id', 'totalIn')
    .leftJoin(
      { model: { tableName: 'OutgoingRecords', deletedAt: 'deleted_at' } },
      'outgoing_id',
      'id',
    )
    .leftJoin(
      { model: { tableName: 'IncomingRecords', deletedAt: 'deleted_at' } },
      'incoming_id',
      'id',
    )
    .paginate(page, perPage)
    .groupBy('id', 'name', 'type', 'url', 'platform', 'active', 'created_at')
    .orderBy(orderBy)
    .fetchAll()
    .run()

  const [counts, data] = await Promise.all([countsQuery, webhooksQuery])

  const { true: active = 0, false: inactive = 0 } = Object.fromEntries(
    counts.map(({ active, count }) => [active, count]),
  )

  const totalWebhooks = active + inactive

  const webhooks = await req.server.formatters.paginateWithMeta({
    count: totalWebhooks,
    data,
    perPage,
  })

  const formatWebhook = ({ totalOut, totalIn, url, ...rest }) => ({
    ...rest,
    url: rest.type === 'in' ? `${env.CLICKMAX_WEBHOOKS_API_URL}${url}` : url,
    requestCount: totalOut + totalIn,
  })

  reply.send({
    meta: webhooks.meta,
    data: {
      webhooks: webhooks.data.map(formatWebhook),
      totalWebhooks,
      activeWebhooks: active,
      inactiveWebhooks: inactive,
    },
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function filter(req, reply) {
  const { ownerId } = req.params
  const { status = null, type = null, platform = null } = req.query

  const conditions = {
    platform,
    active: status,
    type,
  }

  const processConditions = (conditions, dataQuery) => {
    for (const key in conditions) {
      if (conditions[key] !== null) {
        const values = conditions[key].split(',')
        dataQuery.whereIn(key, values)
      }
    }
  }

  const incomingDataQuery = new req.server.Query({
    tableName: 'Incomings',
    deletedAt: 'deleted_at',
  })
    .select('id', "'in' AS type", 'platform', 'active', 'created_at')
    .where({ owner_id: ownerId })

  const outgoingDataQuery = new req.server.Query({
    tableName: 'Outgoings',
    deletedAt: 'deleted_at',
  })
    .select('id', "'out' AS type", 'platform', 'active', 'created_at')
    .where({ owner_id: ownerId })

  processConditions(conditions, incomingDataQuery)
  processConditions(conditions, outgoingDataQuery)

  let withDataQuery

  if (type !== null && type.split(',').length === 1) {
    if (type.split(',').includes('in')) {
      withDataQuery = incomingDataQuery.fetchAll()
    } else if (type.split(',').includes('out')) {
      withDataQuery = outgoingDataQuery.fetchAll()
    }
  } else {
    withDataQuery = outgoingDataQuery.unionAll(incomingDataQuery.fetchAll()).fetchAll()
  }

  const webhooksQuery = await new req.server.Query({ tableName: 'webhooks' })
    .select('id', 'type', 'platform', 'active', 'created_at')
    .with(withDataQuery, 'webhooks')
    .count('OutgoingRecords.id', 'totalOut')
    .count('IncomingRecords.id', 'totalIn')
    .leftJoin(
      { model: { tableName: 'OutgoingRecords', deletedAt: 'deleted_at' } },
      'outgoing_id',
      'id',
    )
    .leftJoin(
      { model: { tableName: 'IncomingRecords', deletedAt: 'deleted_at' } },
      'incoming_id',
      'id',
    )
    .groupBy('id', 'type', 'platform', 'active', 'created_at')
    .fetchAll()
    .run()

  const webhooksFilters = {}

  function groupAndCount(column) {
    const grouped = webhooksQuery.reduce((acc, webhook) => {
      const key = webhook[column]
      if (!acc[key]) {
        acc[key] = { key, count: 0 }
      }
      acc[key].count++
      return acc
    }, {})

    return Object.values(grouped)
  }

  webhooksFilters.type = groupAndCount('type')

  webhooksFilters.status = groupAndCount('active')

  webhooksFilters.platform = groupAndCount('platform')

  webhooksFilters.platform = webhooksFilters.platform.map(platformGroup => ({
    key: platformGroup.key,
    name: webhookPlatforms[platformGroup.key] || webhookEvents[platformGroup.key] || null,
    count: platformGroup.count,
  }))

  reply.send({
    data: webhooksFilters,
  })
}
