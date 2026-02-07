export default async function(scope) {
  scope.post('/pagarme', {
    handler: store,
  })
}

/**
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function store(req, reply) {
  const { headers } = req
  const body = typeof req.body.json === 'string' ? JSON.parse(req.body.json) : req.body

  req.log.info({ body, headers }, 'Pagarme | Params')

  const isValid = headers.authorization === `Basic ${Buffer.from(`${env.CLICKMAX_WEBHOOKS_PAGARME_USER}:${env.CLICKMAX_WEBHOOKS_PAGARME_PASSWORD}`).toString('base64')}`

  if (env.CLICKMAX_ENV === 'production' && !isValid) {
    return reply.status(200).send({ success: false })
  }

  try {
    if (body.type?.includes('order.')) {
      await req.server.dispatcher.dispatch('pagarme.transaction.v1', {
        id: body.data.charges[0].id,
        status: body.data.charges[0].last_transaction.status,
      }, {
        mode: 'realtime',
      })
    } else if (body.type?.includes('recipient.')) {
      await req.server.dispatcher.dispatch('pagarme.seller.v1', {
        id: body.data.id,
        status: body.data.status,
      }, {
        mode: 'realtime',
      })
    } else if (body.type?.includes('subscription.')) {
      await req.server.dispatcher.dispatch('pagarme.subscription.v1', {
        id: body.data.id,
        status: body.data.status,
      }, {
        mode: 'realtime',
      })
    } else if (body.type?.includes('invoice.') && body.type !== 'invoice.created') {
      if (body.data.status !== 'pending') {
        await req.server.dispatcher.dispatch('pagarme.invoice.v1', {
          id: body.data.id,
          status: body.data.status,
          subscriptionId: body.data.subscription.id,
        }, {
          mode: 'realtime',
        })
      }
    } else if (body.type?.includes('transfer.')) {
      await req.server.dispatcher.dispatch('pagarme.transfer.v1', {
        id: body.data.id,
        status: body.data.status,
        reason: 'success',
        isAutomatic: false,
        amount: body.data.amount,
        bankAccountId: body.data.target.target_id,
      }, {
        mode: 'realtime',
      })
    }

    return reply.status(200).send({ success: true })
  } catch (error) {
    req.log.error({ error, body, headers }, 'Pagarme webhook error')
    return reply.status(500).send({ success: false })
  }
}
