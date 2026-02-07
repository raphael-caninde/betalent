import { createHmac, randomUUID } from 'node:crypto'

export default async function(scope) {
  const { object, string } = scope.schema

  scope.post('/:slug', {
    handler: store,
    schema: {
      querystring: object(
        {},
        {
          signature: string(),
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
async function store(req, reply) {
  const { slug } = req.params
  const uuid = randomUUID()
  const { headers } = req
  const body = typeof req.body.json === 'string' ? JSON.parse(req.body.json) : req.body

  req.server.log.info({ uuid, slug, body, headers }, 'Ingest | Params')

  const [incoming] = await new req.server.Query({ tableName: 'Incomings', deletedAt: 'deleted_at' })
    .select('id', 'platform', 'token', 'owner_id', 'api_tokens')
    .where({
      slug,
      active: true,
    })
    .fetch()
    .run()

  if (!incoming) {
    req.server.log.info({ uuid }, 'Ingest | Incoming not found')
    return reply.status(401).send()
  }

  if (incoming.platform === 'hotmart') {
    if (!headers['x-hotmart-hottok'] || headers['x-hotmart-hottok'] !== incoming.token) {
      req.server.log.info({ uuid }, 'Ingest | Hotmart token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('hotmartIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Hotmart ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'ticto') {
    if (!body.token || body.token !== incoming.token) {
      req.server.log.info({ uuid }, 'Ingest | Ticto token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('tictoIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Ticto ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'kiwify') {
    const { signature } = req.query

    const calculatedSignature = createHmac('sha1', incoming.token)
      .update(JSON.stringify(body))
      .digest('hex')
    if (signature !== calculatedSignature) {
      req.server.log.info({ uuid }, 'Ingest | Kiwify token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('kiwifyIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Kiwify ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'eduzz') {
    if (!body.api_key || body.api_key !== incoming.token) {
      req.server.log.info({ uuid }, 'Ingest | Eduzz token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('eduzzIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Eduzz ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'monetizze') {
    const { chave_unica: uniqueKey } = body

    if (!uniqueKey || uniqueKey !== incoming.token) {
      req.server.log.info({ uuid }, 'Ingest | Monetizze token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('monetizzeIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Monetizze ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'pagarme') {
    req.server.queues.webhook.add('pagarmeIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Pagar.me ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'perfectpay') {
    const { token } = body

    if (!token || token !== incoming.token) {
      req.server.log.info({ uuid }, 'Ingest | Parfect Pay token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('perfectpayIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Parfect Pay ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'vunel') {
    for (const lead of body) {
      req.server.queues.webhook.add('vunelIngest', {
        incomingId: incoming.id,
        body: lead.payload,
        headers,
      })

      await req.server.dispatcher.dispatch('crm.lead.create.v1', {
        ownerId: incoming.owner_id,
        fullName: lead.payload.name,
        email: lead.payload.email,
        tagNames: [lead.payload.tag],
      })
    }

    req.server.log.info({ uuid }, 'Ingest | Vunel ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'manychat') {
    const { email, name, phone, whatsapp_phone: whatsappPhone } = body

    req.server.queues.webhook.add('manychatIngest', {
      incomingId: incoming.id,
      body,
      headers,
    })

    if (email) {
      await req.server.dispatcher.dispatch('crm.lead.create.v1', {
        ownerId: incoming.owner_id,
        fullName: name,
        email,
        telephone: phone?.slice(1) || whatsappPhone?.slice(1),
      })
    }

    req.server.log.info({ uuid }, 'Ingest | Manychat ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'yampi') {
    const signature = headers['x-yampi-hmac-sha256']

    if (!signature) {
      req.server.log.info({ uuid }, 'Ingest | Yampi token not found')
      return reply.status(401).send()
    }

    const payload = JSON.stringify(body)
      .replace(/\//g, '\\/')
      .replace(/[\u0080-\uFFFF]/g, function(ch) {
        return '\\u' + ('0000' + ch.charCodeAt(0).toString(16)).slice(-4)
      })

    const calculatedSignature = createHmac('sha256', incoming.token)
      .update(payload)
      .digest('base64')

    if (signature !== calculatedSignature) {
      req.server.log.info({ uuid }, 'Ingest | Yampi token invalid')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('yampiIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      apiTokens: incoming.api_tokens,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Yampi ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'stripe') {
    const signature = headers['stripe-signature']

    if (!signature) {
      req.server.log.info({ uuid }, 'Ingest | Stripe token invalid')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('stripeIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body: body.data.object,
      headers,
      token: incoming.token,
      eventType: body.type,
    })

    req.server.log.info({ uuid }, 'Ingest | Stripe ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'activecampaign') {
    req.server.queues.webhook.add('activecampaignIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | Active Campaign ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'vstage') {
    req.server.queues.webhook.add('vstageIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | VStage ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'webinarkit') {
    req.server.queues.webhook.add('webinarkitIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | WebinarKit ingested')
    return reply.status(201).send({ ok: true })
  }
  if (incoming.platform === 'tmb') {
    if (!headers[incoming.api_tokens.headerKey] || headers[incoming.api_tokens.headerKey] !== incoming.api_tokens.headerValue) {
      req.server.log.info({ uuid }, 'Ingest | TMB token not found')
      return reply.status(401).send()
    }

    req.server.queues.webhook.add('tmbIngest', {
      incomingId: incoming.id,
      ownerId: incoming.owner_id,
      body,
      headers,
    })

    req.server.log.info({ uuid }, 'Ingest | TMB ingested')
    return reply.status(201).send({ ok: true })
  }

  req.server.log.info({ uuid }, 'Ingest | Platform not found')
  return reply.status(401).send()
}
