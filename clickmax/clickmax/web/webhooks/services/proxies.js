import fastifyReplyFrom from '@fastify/reply-from'

/** @type {import('fastify').FastifyPluginAsync} */
export async function crmProxy(scope) {
  scope.register(fastifyReplyFrom, {
    base: env.CLICKMAX_CRM_API_URL,
    disableRequestLogging: true,
  })

  // tecnicamente, o BASE_URL diz que tudo /crm/* é válido,
  // porém usamos com /webhooks para evitar Path Traversal exploits
  scope.all('/crm/webhooks/*', (req, reply) => {
    reply.from(req.url.slice(4 /* /crm */))
  })
}

/** @type {import('fastify').FastifyPluginAsync} */
export async function iGamingProxy(scope) {
  scope.register(fastifyReplyFrom, {
    base: env.CLICKMAX_IGAMING_API_URL,
    disableRequestLogging: false,
  })
  scope.all('/igaming/*', (req, reply) => {
    reply.from('/webhooks' + req.url.slice(8 /* /igaming */))
  })
}
