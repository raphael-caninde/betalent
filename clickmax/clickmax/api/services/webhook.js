import {
  webhookPlatforms,
  webhookEvents,
  webhookPlatformsOutgoings,
} from '@clickmax/config'

export default async function(scope) {
  const { object, number, string, boolean, values } = scope.schema

  scope.get('/webhooks', {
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

  scope.get('/webhooks/filters', {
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

  scope.post('/webhooks', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          type: values(['in', 'out']),
          name: string(),
          active: boolean(),
        },
        {
          url: string(),
          trigger: values(Object.keys(webhookEvents)),
          platform: values([
            ...Object.keys(webhookPlatforms),
            ...Object.keys(webhookPlatformsOutgoings),
          ]),
          token: string(),
          apiTokens: object({}, {
            clientId: string(),
            clientSecret: string(),
            token: string(),
            apiKey: string({}),
            empresaUuid: string({}),
            bearerToken: string({}),
            headerKey: string(),
            headerValue: string(),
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

  scope.get('/webhooks/:webhookId', {
    handler: show,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        type: values(['in', 'out']),
      }, {
        page: number(),
        perPage: number(),
        column: string(),
        order: string(),
        status: string(),
      }),
    },
  })

  scope.get('/webhooks/:webhookId/filters', {
    handler: registersFilter,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        type: values(['in', 'out']),
      }, {
        status: string(),
      }),
    },
  })

  scope.put('/webhooks/:webhookId', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object({
        type: values(['in', 'out']),
        active: string(),
      }),
    },
  })

  scope.delete('/webhooks/:webhookId', {
    handler: destroy,
    onRequest: scope.authorize,
    schema: {
      body: object({
        type: values(['in', 'out']),
      }),
    },
  })

  scope.post('/webhooks/integrations-test', {
    handler: integrationsTest,
    onRequest: scope.authorize,
    schema: {
      body: object({
        event: values(Object.keys(webhookEvents)),
        url: string(),
      }),
    },
  })

  scope.post('/webhooks/companies-infoprodutor', {
    handler: companiesInfoprodutor,
    onRequest: scope.authorize,
    schema: {
      body: object({
        token: string(),
      }),
    },
  })

  scope.post('/webhooks/all-lists-active-campaign', {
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
async function list(req, reply) {
  const { id: ownerId } = req.session.user
  const {
    page = 1,
    perPage = 10,
    column = 'created_at',
    order = 'DESC',
    status = null,
    type = null,
    platform = null,
  } = req.query

  const queryParams = {
    page,
    perPage,
    column,
    order,
    status,
    type,
    platform,
  }

  const filters = Object.entries(queryParams)
    .filter(([key, value]) => value !== null)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  let filtersString = ''
  if (filters !== '') {
    filtersString = `?${filters}`
  }

  const url = env.CLICKMAX_API_WEBHOOKS_URL
  const response = await fetch(`${url}owners/${ownerId}/webhooks${filtersString}`,
    {
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function filter(req, reply) {
  const { id: ownerId } = req.session.user
  const {
    column = 'created_at',
    order = 'DESC',
    status = null,
    type = null,
    platform = null,
  } = req.query

  const queryParams = {
    column,
    order,
    status,
    type,
    platform,
  }

  const filters = Object.entries(queryParams)
    .filter(([key, value]) => value !== null)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  let filtersString = ''
  if (filters !== '') {
    filtersString = `?${filters}`
  }

  const url = env.CLICKMAX_API_WEBHOOKS_URL
  const response = await fetch(`${url}owners/${ownerId}/webhooks/filters${filtersString}`,
    {
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function register(req, reply) {
  const { id: ownerId } = req.session.user
  const {
    type,
    name,
    active,
    platform,
    token,
    url,
    trigger,
    apiTokens,
    configs,
  } = req.body

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const webhookToken = env.CLICKMAX_WEBHOOKS_TOKEN

  await req.featureBlock({
    feature: 'webhooks',
  })

  const request = {
    in: {
      url: `${webhookUrl}owners/${ownerId}/incomings`,
      body: {
        name,
        platform,
        active,
        token,
        apiTokens,
      },
    },
    out: {
      url: `${webhookUrl}owners/${ownerId}/outgoings`,
      body: {
        name,
        url,
        trigger,
        active,
        platform,
        apiTokens,
        configs,
      },
    },
  }[type]

  const response = await fetch(request.url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': webhookToken,
      },
      body: JSON.stringify(request.body),
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { id: ownerId } = req.session.user
  const { webhookId } = req.params
  const { type } = req.query
  const {
    page = 1,
    perPage = 10,
    column = 'created_at',
    order = 'DESC',
    status = null,
  } = req.query

  const queryParams = {
    page,
    perPage,
    column,
    order,
    status,
  }

  const filters = Object.entries(queryParams)
    .filter(([key, value]) => value !== null)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  let filtersString = ''
  if (filters !== '') {
    filtersString = `?${filters}`
  }

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const request = {
    in: {
      url: `${webhookUrl}owners/${ownerId}/incomings/${webhookId}${filtersString}`,
    },
    out: {
      url: `${webhookUrl}owners/${ownerId}/outgoings/${webhookId}${filtersString}`,
    },
  }[type]

  const response = await fetch(request.url,
    {
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function registersFilter(req, reply) {
  const { id: ownerId } = req.session.user
  const { webhookId } = req.params
  const { type } = req.query
  const {
    status = null,
  } = req.query

  const queryParams = {
    status,
  }

  const filters = Object.entries(queryParams)
    .filter(([key, value]) => value !== null)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  let filtersString = ''
  if (filters !== '') {
    filtersString = `?${filters}`
  }

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const request = {
    in: {
      url: `${webhookUrl}owners/${ownerId}/incomings/${webhookId}/filter${filtersString}`,
    },
    out: {
      url: `${webhookUrl}owners/${ownerId}/outgoings/${webhookId}/filter${filtersString}`,
    },
  }[type]

  const response = await fetch(request.url,
    {
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function update(req, reply) {
  const { id: ownerId } = req.session.user
  const { webhookId } = req.params
  const { type, active } = req.body

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const request = {
    in: {
      url: `${webhookUrl}owners/${ownerId}/incomings/${webhookId}`,
    },
    out: {
      url: `${webhookUrl}owners/${ownerId}/outgoings/${webhookId}`,
    },
  }[type]

  const response = await fetch(request.url,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
      body: JSON.stringify({
        active,
      }),
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function destroy(req, reply) {
  const { id: ownerId } = req.session.user
  const { webhookId } = req.params
  const { type } = req.body

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const request = {
    in: {
      url: `${webhookUrl}owners/${ownerId}/incomings/${webhookId}`,
    },
    out: {
      url: `${webhookUrl}owners/${ownerId}/outgoings/${webhookId}`,
    },
  }[type]

  const response = await fetch(request.url,
    {
      method: 'DELETE',
      headers: {
        'cm-webhook-token': env.CLICKMAX_WEBHOOKS_TOKEN,
      },
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function integrationsTest(req, reply) {
  const { body } = req

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const webhookToken = env.CLICKMAX_WEBHOOKS_TOKEN

  const request = {
    url: `${webhookUrl}integrations-test`,
  }

  const response = await fetch(request.url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': webhookToken,
      },
      body: JSON.stringify(body),
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function companiesInfoprodutor(req, reply) {
  const { body } = req

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const webhookToken = env.CLICKMAX_WEBHOOKS_TOKEN

  const request = {
    url: `${webhookUrl}companies-infoprodutor`,
  }

  const response = await fetch(request.url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': webhookToken,
      },
      body: JSON.stringify(body),
    },
  )

  return reply.send(await response.json())
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function allListsActiveCampaign(req, reply) {
  const { body } = req

  const webhookUrl = env.CLICKMAX_API_WEBHOOKS_URL
  const webhookToken = env.CLICKMAX_WEBHOOKS_TOKEN

  const request = {
    url: `${webhookUrl}all-lists-active-campaign`,
  }

  const response = await fetch(request.url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'cm-webhook-token': webhookToken,
      },
      body: JSON.stringify(body),
    },
  )

  return reply.send(await response.json())
}
