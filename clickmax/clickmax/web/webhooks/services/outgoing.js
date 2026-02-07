import { randomUUID } from 'node:crypto'
import { webhookEvents, webhookPlatformsOutgoings } from '@clickmax/config'
import cryptoRandomString from 'crypto-random-string'

export default async function(scope) {
  const { object, string, values, boolean, number } = scope.schema

  scope.post('/owners/:ownerId/outgoings', {
    handler: store,
    onRequest: scope.authorize,
    schema: {
      body: object({
        name: string(),
        url: string(),
        trigger: values(Object.keys(webhookEvents)),
        active: boolean(),
        platform: values(Object.keys(webhookPlatformsOutgoings)),
      },
      {
        apiTokens: object({}, {
          apiKey: string({}),
          empresaUuid: string({}),
          bearerToken: string({}),
        }),
        configs: object({}, {
          activeCampaign: object({}, {
            listId: string(),
          }),
          clickmax: object({}, {
            funnelId: string(),
          }),
        }),
      },
      ),
    },
  })

  scope.get('/owners/:ownerId/outgoings/:outgoingId', {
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

  scope.get('/owners/:ownerId/outgoings/:outgoingId/filter', {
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

  scope.put('/owners/:ownerId/outgoings/:outgoingId', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object({
        active: boolean(),
      }),
    },
  })

  scope.delete('/owners/:ownerId/outgoings/:outgoingId', {
    handler: destroy,
    onRequest: scope.authorize,
  })

  scope.post('/integrations-test', {
    handler: integrationsTest,
    onRequest: scope.authorize,
    schema: {
      body: object({
        event: values(Object.keys(webhookEvents)),
        url: string(),
      }),
    },
  })

  scope.post('/companies-infoprodutor', {
    handler: companiesInfoprodutor,
    onRequest: scope.authorize,
    schema: {
      body: object({
        token: string(),
      }),
    },
  })

  scope.post('/all-lists-active-campaign', {
    handler: allListsActiveCampaign,
    onRequest: scope.authorize,
    schema: {
      body: object({
        apiKey: string(),
        apiUrl: string(),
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
async function store(req, reply) {
  const { name, url, trigger, active, platform, configs } = req.body
  const { ownerId } = req.params

  let bearerToken = null

  if (req.body.apiTokens?.bearerToken) {
    if (req.body.apiTokens.bearerToken.startsWith('Bearer ')) {
      bearerToken = req.body.apiTokens.bearerToken
    } else {
      bearerToken = `Bearer ${req.body.apiTokens.bearerToken}`
    }
  }

  const apiTokens = {
    api_key: req.body.apiTokens?.apiKey || null,
    empresa_uuid: req.body.apiTokens?.empresaUuid || null,
    bearer_token: bearerToken,
  }

  await new req.server.Query({ tableName: 'Outgoings' })
    .insert({
      id: randomUUID(),
      owner_id: ownerId,
      name,
      url,
      trigger,
      active,
      platform,
      token: cryptoRandomString({ length: 32, type: 'alphanumeric' }),
      api_tokens: apiTokens,
      configs,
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
async function show(req, reply) {
  const { ownerId, outgoingId } = req.params
  const { page = 1, perPage = 10, column = 'created_at', order = 'DESC', status = null } = req.query

  const orderBy = await req.server.utils.orderBy(column, order)

  const where = {
    outgoing_id: outgoingId,
  }

  if (status !== null) {
    where.current_status = status
  }
  const outgoingQuery = new req.server.Query({ tableName: 'Outgoings', deletedAt: 'deleted_at' })
    .select('name')
    .where({
      id: outgoingId,
      owner_id: ownerId,
    })
    .fetch()
    .run()

  const countsQuery = new req.server.Query({
    tableName: 'OutgoingRecords',
    deletedAt: 'deleted_at',
  })
    .where(where)
    .select('current_status AS status')
    .count('current_status')
    .groupBy('current_status')
    .fetchAll()
    .run()

  const recordsQuery = new req.server.Query({
    tableName: 'OutgoingRecords',
    deletedAt: 'deleted_at',
  })
    .select('id', 'created_at AS date', 'current_status AS status', 'body', 'headers')
    .where(where)
    .orderBy(orderBy)
    .paginate(page, perPage)
    .run()

  const [[outgoing], count, data] = await Promise.all([outgoingQuery, countsQuery, recordsQuery])

  if (!outgoing) {
    reply.status(400).send({ msg: 'outgoing not found' })
  }

  const {
    COMPLETED: completed = 0,
    PROCESSING: processing = 0,
    FAILED: failed = 0,
    DELAYED: delayed = 0,
  } = Object.fromEntries(count.map(({ status, count }) => [status, count]))

  const totalRecords = completed + processing + failed + delayed

  const outgoings = await req.server.formatters.paginateWithMeta({
    count: totalRecords,
    data,
    perPage,
  })

  reply.status(200).send({
    meta: outgoings.meta,
    data: {
      name: outgoing.name,
      records: outgoings.data,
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
  const { outgoingId } = req.params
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
    tableName: 'OutgoingRecords',
    deletedAt: 'deleted_at',
  })
    .select('current_status AS status')
    .where({
      outgoing_id: outgoingId,
    })

  processConditions(conditions, recordsQuery)

  const outgoings = await recordsQuery.fetchAll().run()

  function groupAndCount(column) {
    const grouped = outgoings.reduce((acc, outgoing) => {
      const key = outgoing[column]
      if (!acc[key]) {
        acc[key] = { key, count: 0 }
      }
      acc[key].count++
      return acc
    }, {})

    return Object.values(grouped)
  }

  const outgoingFilters = {}

  outgoingFilters.status = groupAndCount('status')

  reply.send({
    data: outgoingFilters,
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
  const { ownerId, outgoingId } = req.params

  await new req.server.Query({ tableName: 'Outgoings' })
    .where({
      id: outgoingId,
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
  const { ownerId, outgoingId } = req.params

  await new req.server.Query({ tableName: 'Outgoings' })
    .where({
      id: outgoingId,
      owner_id: ownerId,
    })
    .update({
      deleted_at: new Date(),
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
async function integrationsTest(req, reply) {
  const { event, url } = req.body

  let body = {}

  switch (event) {
    case 'FUNNEL_CREATED':
    case 'FUNNEL_DELETED':
      body = {
        name: 'Funnel name',
        description: 'Funnel description',
        funnelUrl: 'new-project-5250.clickmax.localhost/funnel-name',
        path: 'funnel-name',
        type: 'sequentialSales',
        category: 'basic',
      }
      break

    case 'FUNNEL_EDITED':
      body = {
        oldFields: {
          name: 'Old funnel name',
          description: 'Old funnel description',
          funnelUrl: 'new-project-5250.clickmax.localhost/old-funnel-name',
          path: 'old-funnel-name',
          type: 'sequentialSales',
          category: 'basic',
        },
        newFields: {
          name: 'Funnel name',
          description: 'Funnel description',
          funnelUrl: 'new-project-5250.clickmax.localhost/funnel-name',
          path: 'funnel-name',
          type: 'sequentialSales',
          category: 'basic',
        },
      }
      break

    case 'LEAD_CREATED':
      body = {
        pageId: randomUUID(),
        pageUrl: 'https://clickmax.io',
        fullname: 'Fullname',
        email: 'example@email.com',
        telephone: '9538374457',
        funnelId: randomUUID(),
        funnelName: 'Funnel name',
        pageName: 'Page name',
        utmSource: 'source',
        utmMedium: 'medium',
        utmCampaign: 'campaign',
        utmTerm: 'term',
        utmContent: 'content',
        createdDate: new Date().toISOString(),
      }
      break

    case 'PAGE_CREATED':
    case 'PAGE_DELETED':
      body = {
        name: 'Page name',
        slug: 'Page slug',
        pageUrl: 'Page url',
        type: 'Page type',
      }
      break

    case 'PAGE_EDITED':
      body = {
        oldFields: {
          name: 'Old page name',
          slug: 'Old page slug',
          pageUrl: 'Old page url',
          type: 'Old page type',
        },
        newFields: {
          name: 'Page name',
          slug: 'Page-slug',
          pageUrl: 'Page url',
          type: 'Page type',
        },
      }
      break

    case 'PROJECT_CREATED':
    case 'PROJECT_DELETED':
      body = {
        name: 'Project name',
      }
      break

    case 'PROJECT_EDITED':
      body = {
        oldFields: {
          name: 'Old project name',
        },
        newFields: {
          name: 'Project name',
        },
      }
      break

    case 'SALE_MADE':
      body = {
        email: 'example@email.com',
        document: '12345678909',
        firstName: 'First Name',
        lastName: 'Last Name',
        phone: '5538933008932',
        city: 'São Paulo',
        state: 'SP',
        country: 'BR',
        address: 'Avenida Paulista, 1000, Sala 123, Bela Vista, 01310-100',
        offerId: randomUUID(),
        productId: randomUUID(),
        productName: 'Product Name',
        saleDate: new Date().toISOString(),
        price: 9700,
        utmSource: 'source',
        utmMedium: 'medium',
        utmCampaign: 'campaign',
        utmTerm: 'term',
        utmContent: 'content',
        pageUrl: 'https://test.clickmax.io/test-clickmax',
        pageName: 'Test Clickmax',
        gateway: 'iopay',
        orderBumps: [{
          offerId: randomUUID(),
          productId: randomUUID(),
          price: 2700,
          productName: 'Product Name',
        }],
        transactionId: randomUUID(),
      }
      break

    case 'ABANDONED_CART':
      body = {
        leadId: randomUUID(),
        leadName: 'Lead Name',
        leadEmail: 'lead@email.com',
        leadDocument: '12345678909',
        leadCity: 'City',
        leadTelephone: '5538933008932',
        leadWhatsappNumber: '5538933008932',
        offerId: randomUUID(),
        offerName: 'Meu produto',
        offerPrice: 9700,
        offerType: 'software',
        ownerId: randomUUID(),
        projectId: randomUUID(),
        productId: randomUUID(),
        abandonedDate: new Date().toISOString(),
      }
      break

    case 'REFUSED_CARD':
      body = {
        buyerId: randomUUID(),
        leadId: randomUUID(),
        offerId: randomUUID(),
        offerName: 'Meu produto',
        offerPrice: 9700,
        offerType: 'software',
        buyerEmail: 'buyer@email.com',
        buyerName: 'Buyer Name',
        buyerTelephone: '5538933008932',
        ownerId: randomUUID(),
        projectId: randomUUID(),
        productId: randomUUID(),
        refusedDate: new Date().toISOString(),
      }
      break

    case 'PIX_OR_BOLETO_EXPIRED_OR_OVERDUE':
      body = {
        buyerId: randomUUID(),
        leadId: randomUUID(),
        offerId: randomUUID(),
        offerName: 'Meu produto',
        offerPrice: 9700,
        offerType: 'software',
        buyerEmail: 'buyer@email.com',
        buyerName: 'Buyer Name',
        buyerDocument: '12345678909',
        buyerTelephone: '5538933008932',
        city: 'São Paulo',
        state: 'SP',
        country: 'BR',
        address: 'Avenida Paulista, 1000, Sala 123, Bela Vista, 01310-100',
        ownerId: randomUUID(),
        projectId: randomUUID(),
        productId: randomUUID(),
        expiredDate: new Date().toISOString(),
      }
      break

    case 'SALE_CANCELLED':
    case 'REFUND_MADE':
    case 'CHARGEBACK_REQUESTED':
      body = {
        buyerId: randomUUID(),
        leadId: randomUUID(),
        email: 'example@email.com',
        name: 'Buyer Name',
        phone: '5538933008932',
        document: '12345678900',
        city: 'São Paulo',
        state: 'SP',
        country: 'BR',
        address: 'Avenida Paulista, 1000, Sala 123, Bela Vista, 01310-100',
        offerId: randomUUID(),
        productId: randomUUID(),
        productName: 'Product Name',
        price: 9700,
        transactionId: randomUUID(),
        gateway: 'iopay',
        cancelledDate: new Date().toISOString(),
      }
      break

    case 'SUBSCRIPTION_CANCELLED':
      body = {
        buyerId: randomUUID(),
        leadId: randomUUID(),
        email: 'example@email.com',
        name: 'Buyer Name',
        telephone: '5538933008932',
        document: '12345678900',
        city: 'São Paulo',
        state: 'SP',
        country: 'BR',
        address: 'Avenida Paulista, 1000, Sala 123, Bela Vista, 01310-100',
        productName: 'Product Name',
        price: 9700,
        subscriptionStatus: 'canceled',
        subscriptionId: randomUUID(),
        offerId: randomUUID(),
        productId: randomUUID(),
        frequency: 'monthly',
        gateway: 'iopay',
        cancelledDate: new Date().toISOString(),
      }
      break

    case 'TAG_ADDED':
    case 'TAG_REMOVED':
      body = {
        email: 'example@email.com',
        name: 'Buyer Name',
        telephone: '5538933008932',
        whatsappNumber: '5538933008932',
        secondaryEmail: 'example2@email.com',
        nameTag: 'Tag Name',
        colorTag: '1b0570',
      }
      break
  }

  const response = await fetch(url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  )

  reply.status(response.status).send({ ok: true })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function companiesInfoprodutor(req, reply) {
  const { token } = req.body

  const response = await fetch('https://api.notadoinfoprodutor.com.br/apiV1/empresa',
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  )

  const data = await response.json()

  reply.status(response.status).send({ ok: true, data })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function allListsActiveCampaign(req, reply) {
  const { apiUrl, apiKey } = req.body

  const response = await fetch(`${apiUrl}/api/3/lists`,
    {
      method: 'GET',
      headers: {
        'Api-Token': apiKey,
      },
    },
  )

  const data = await response.json()

  reply.status(response.status).send({ ok: true, data })
}
