import fp from 'fastify-plugin'

export default fp(async function(scope) {
  scope.addHook('onRequest', onRequest)
})

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
 */
async function onRequest(req, reply) {
  req.logger('Prepare | Started')
  const isGet = req.method === 'GET'

  // const allowedIframe = ['checkout.mirror.ticto.dev', 'payment.ticto.app']

  if (isGet && req.query.isPropagated === 'clickmax') {
    req.logger('Prepare | Domain successfully propagated')

    return reply.propagated()
  }

  const isRequestTypeValid = req.headers?.['sec-fetch-dest'] && !['iframe', 'document'].includes(req.headers['sec-fetch-dest'])
  if (isGet && isRequestTypeValid) {
    req.logger({ type: req.headers?.['sec-fetch-dest'] }, 'Prepare | Invalid request type')

    return reply.pageNotFound()
  }

  req.formatUrl()
  req.formatTrack()
  reply.cmCookie()
  req.formatRealIp()

  reply.header('X-Frame-Options', '')
  // reply.header(
  //   'Content-Security-Policy',
  //   `frame-ancestors 'self' ${allowedIframe.map(domain => `https://${domain}`).join(' ')}`,
  // )

  if (isGet && req.query.redirect_link) {
    req.logger('Prepare | Legacy redirect url')

    return reply.send({ url: req.query.redirect_link })
  }

  if (req.query._cm_debug === 'headers') {
    return reply.debugHeaders()
  }

  await req.collectDataIp()
}
