import { randomUUID } from 'node:crypto'

export default async function(scope) {
  scope.post('/domains', {
    handler: handleDomainWebhook,
  })

  scope.post('/entri/token', {
    handler: handleCreateEntriBadgeToken,
  })
}

async function handleCreateEntriBadgeToken(req, reply) {
  const uuid = randomUUID()

  try {
    const applicationId = process.env.CLICKMAX_LIB_ENTRI_APPLICATION_ID
    const secret = process.env.CLICKMAX_LIB_ENTRI_SECRET
    const entriaApiUrl = process.env.CLICKMAX_LIB_ENTRI_URL

    if (!applicationId || !secret || !entriaApiUrl) {
      req.server.log.error(
        { uuid },
        'Entri token creation | Missing environment variables (CLICKMAX_LIB_ENTRI_APPLICATION_ID, CLICKMAX_LIB_ENTRI_SECRET, or CLICKMAX_LIB_ENTRI_URL)',
      )
      return reply.status(500).send({ error: 'Configuration error' })
    }

    const apiUrl = entriaApiUrl.endsWith('/') ? entriaApiUrl : `${entriaApiUrl}/`

    const response = await fetch(`${apiUrl}token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        applicationId,
        secret,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      req.server.log.error(
        { uuid, status: response.status, data },
        'Entri token creation | Error from Entri API',
      )
      return reply.status(response.status).send({ error: 'Failed to create Entri token' })
    }

    req.server.log.info(
      { uuid },
      'Entri token creation | Successfully created token',
    )

    return reply.status(200).send({
      auth_token: data.auth_token,
      applicationId,
    })
  } catch (error) {
    req.server.log.error(
      { uuid, error },
      'Entri token creation | Error processing request',
    )
    return reply.status(500).send({ error: 'Internal server error' })
  }
}

async function handleDomainWebhook(req, reply) {
  const uuid = randomUUID()
  const { headers } = req
  const body = req.body

  req.server.log.info({ uuid, body, headers }, 'Domain webhook | Received Entri domain notification')

  try {
    const webhookData = {
      recordId: randomUUID(),
      body,
      headers,
      source: 'entri',
      eventType: body.type || 'unknown',
      domainName: body.domain,
      subdomain: body.subdomain,
      propagationStatus: body.propagation_status,
      userId: body.user_id,
    }

    await req.server.queues.webhook.add('domainWebhookProcess', webhookData)

    req.server.log.info({ uuid, eventType: webhookData.eventType }, 'Domain webhook | Successfully queued for processing')
    return reply.status(200).send({ success: true })
  } catch (error) {
    req.server.log.error({ uuid, error }, 'Domain webhook | Error processing')
    return reply.status(500).send({ error: 'Internal server error' })
  }
}
