import { randomUUID } from 'node:crypto'
import { igamingPlatforms, webhookPlatforms } from '@clickmax/config'
import cryptoRandomString from 'crypto-random-string'

export default async function(scope) {
  const { object, string, values, boolean, number } = scope.schema

  scope.post('/owners/:ownerId/incomings', {
    handler: store,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          name: string(),
          platform: values(Object.keys(webhookPlatforms)),
          active: boolean(),
          token: string(),
        },
        {
          apiTokens: object(
            {},
            {
              clientId: string(),
              clientSecret: string(),
              token: string(),
              headerKey: string(),
              headerValue: string(),
            },
          ),
        },
      ),
    },
  })

  scope.get('/owners/:ownerId/incomings/:incomingId', {
    handler: show,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          page: number(),
          perPage: number(),
          column: string(),
          order: string(),
          status: string(),
        },
      ),
    },
  })

  scope.get('/owners/:ownerId/incomings/:incomingId/filter', {
    handler: filter,
    onRequest: scope.authorize,
    schema: {
      querystring: object(
        {},
        {
          status: string(),
        },
      ),
    },
  })

  scope.put('/owners/:ownerId/incomings/:incomingId', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object({
        active: boolean(),
      }),
    },
  })

  scope.delete('/owners/:ownerId/incomings/:incomingId', {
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
async function store(req, reply) {
  const { name, platform, active, token, apiTokens = null } = req.body
  const { ownerId } = req.params

  await new req.server.Query({ tableName: 'Incomings' })
    .insert({
      id: randomUUID(),
      owner_id: ownerId,
      name,
      slug: cryptoRandomString({ length: 24, type: 'alphanumeric' }),
      platform,
      active,
      token,
      api_tokens: JSON.stringify(apiTokens),
    })
    .run()

  if (igamingPlatforms[platform]) {
    await req.server.dispatcher.dispatch('igaming.created.integration.v1', {
      ownerId,
      provider: platform,
    })
  }

  if (platform === 'yampi' && apiTokens?.receiveLeads) {
    await importAndCreateYampiLeads(req.body, ownerId)
  }

  reply.status(201).send({ ok: true })
}

async function importAndCreateYampiLeads(body, ownerId) {
  const { alias, token, secret } = body.apiTokens

  const leadsYampi = await fetch(`https://api.dooki.com.br/v2/${alias}/leads?limit=99999`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'User-Token': token,
      'User-Secret-Key': secret,
    },
  }).then(response => response.json())

  if (leadsYampi.data && leadsYampi.data.length) {
    return await fetch(`${env.CLICKMAX_CRM_API_URL}/leads/manual/tags/apply/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET,
        [env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId,
      },
      body: JSON.stringify({
        tagNames: ['yampi'],
        ownerId,
        leads: leadsYampi.data.map(l => ({
          email: l.email,
          name: l.name,
          city: l.city,
          state: l.state,
          utmCampaign: l.utm_campaign,
          utmContent: l.utm_content,
          utmMedium: l.utm_medium,
          utmSource: l.utm_source,
          utmTerm: l.utm_term,
        })),
      }),
    })
  }
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function show(req, reply) {
  const { ownerId, incomingId } = req.params
  const { page = 1, perPage = 10, column = 'created_at', order = 'DESC', status = null } = req.query

  const orderBy = await req.server.utils.orderBy(column, order)

  const where = {
    incoming_id: incomingId,
  }

  if (status !== null) {
    where.current_status = status
  }

  const incomingQuery = new req.server.Query({ tableName: 'Incomings', deletedAt: 'deleted_at' })
    .select('name')
    .where({
      id: incomingId,
      owner_id: ownerId,
    })
    .fetch()
    .run()

  const countsQuery = new req.server.Query({
    tableName: 'IncomingRecords',
    deletedAt: 'deleted_at',
  })
    .where(where)
    .select('current_status AS status')
    .count('current_status')
    .groupBy('current_status')
    .fetchAll()
    .run()

  const recordsQuery = new req.server.Query({
    tableName: 'IncomingRecords',
    deletedAt: 'deleted_at',
  })
    .select('id', 'created_at AS date', 'current_status AS status', 'body', 'headers')
    .where(where)
    .orderBy(orderBy)
    .paginate(page, perPage)
    .run()

  const [[incoming], count, data] = await Promise.all([incomingQuery, countsQuery, recordsQuery])

  if (!incoming) {
    reply.status(400).send({ message: 'incoming not found' })
  }

  const {
    COMPLETED: completed = 0,
    PROCESSING: processing = 0,
    FAILED: failed = 0,
    DELAYED: delayed = 0,
  } = Object.fromEntries(count.map(({ status, count }) => [status, count]))

  const totalRecords = completed + processing + failed + delayed

  const incomings = await req.server.formatters.paginateWithMeta({
    count: totalRecords,
    data,
    perPage,
  })

  reply.status(200).send({
    meta: incomings.meta,
    data: {
      name: incoming.name,
      records: incomings.data,
      all: totalRecords,
      completed,
      processing,
      failed,
      delayed,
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
  const { incomingId } = req.params
  const { status = null } = req.query

  const conditions = {
    status,
  }

  const processConditions = (conditions, dataQuery) => {
    for (const key in conditions) {
      if (conditions[key] !== null) {
        const values = conditions[key].split(',')
        dataQuery.whereIn(key, values)
      }
    }
  }

  const recordsQuery = new req.server.Query({
    tableName: 'IncomingRecords',
    deletedAt: 'deleted_at',
  })
    .select('current_status AS status')
    .where({
      incoming_id: incomingId,
    })

  processConditions(conditions, recordsQuery)

  const incomings = await recordsQuery.fetchAll().run()

  function groupAndCount(column) {
    const grouped = incomings.reduce((acc, incoming) => {
      const key = incoming[column]
      if (!acc[key]) {
        acc[key] = { key, count: 0 }
      }
      acc[key].count++
      return acc
    }, {})

    return Object.values(grouped)
  }

  const incomingFilters = {}

  incomingFilters.status = groupAndCount('status')

  reply.send({
    data: incomingFilters,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function update(req, reply) {
  const { active } = req.body
  const { ownerId, incomingId } = req.params

  await new req.server.Query({ tableName: 'Incomings' })
    .where({
      id: incomingId,
      owner_id: ownerId,
    })
    .update({
      active,
    })
    .run()

  reply.status(201).send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function destroy(req, reply) {
  const { ownerId, incomingId } = req.params

  const [incoming] = await new req.server.Query({ tableName: 'Incomings' })
    .returning('platform')
    .where({
      id: incomingId,
      owner_id: ownerId,
    })
    .update({
      deleted_at: new Date(),
    })
    .run()

  if (igamingPlatforms[incoming.platform]) {
    const { configs } = await req.server.apiDb
      .selectFrom('Users')
      .where('id', '=', ownerId)
      .select('configs')
      .executeTakeFirstOrThrow()

    delete configs[incoming.platform]

    await req.server.apiDb
      .updateTable('Users')
      .where('id', '=', ownerId)
      .set({
        configs,
      })
      .executeTakeFirstOrThrow()
  }

  reply.status(201).send({ ok: true })
}
