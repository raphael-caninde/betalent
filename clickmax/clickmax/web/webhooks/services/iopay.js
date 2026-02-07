export default async function(scope) {
  scope.post('/iopay', {
    handler: store,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function store(req, reply) {
  const { headers } = req
  const body = typeof req.body.json === 'string' ? JSON.parse(req.body.json) : req.body

  req.log.info({ body, headers }, 'IoPay | Params')

  if (env.CLICKMAX_ENV === 'production' && env.CLICKMAX_WEBHOOKS_IOPAY_SIGN_CONFIRM !== body.sign_confirm) {
    return reply.status(200).send({ success: false })
  }

  try {
    if (body.type?.includes('transaction.')) {
      await req.server.dispatcher.dispatch('iopay.transaction.v1', {
        id: body.id,
        status: body.status,
      }, {
        mode: 'realtime',
      })
    } else if (body.type?.includes('seller.')) {
      await req.server.dispatcher.dispatch('iopay.seller.v1', {
        id: body.payload.io_seller_id,
        status: body.status,
      }, {
        mode: 'realtime',
      })
    } else if (body.type?.includes('recurrence_subscription.')) {
      await req.server.dispatcher.dispatch('iopay.subscription.v1', {
        id: body.id_recurrence_subscription,
        status: body.status,
      }, {
        mode: 'realtime',
      })
    } else if (body.type?.includes('invoice.')) {
      if (body.status !== 'pending') {
        await req.server.dispatcher.dispatch('iopay.invoice.v1', {
          id: body.id,
          subscriptionId: body.id_recurrence_subscription,
          status: body.status,
        }, {
          mode: 'realtime',
        })
      }
    } else if (body.resource?.includes('transfer')) {
      await req.server.dispatcher.dispatch('iopay.transfer.v1', {
        id: body.id,
        status: body.status,
        reason: body.status_detail || 'success',
        isAutomatic: body.type === 'payout_automatic',
        amount: Math.round(Number(body.amount) * 100),
        bankAccountId: body.bank_account.id,
      }, {
        mode: 'realtime',
      })
    }

    return reply.status(200).send({ success: true })
  } catch (error) {
    req.log.error(error)
    return reply.status(500).send({ success: false })
  }
}
