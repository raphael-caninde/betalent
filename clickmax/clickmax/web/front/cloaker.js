import fp from 'fastify-plugin'
import systems from '@clickmax/config/systems.js'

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
  if (req.method !== 'GET') {
    return
  }

  if (!req.config.cloaker) {
    return
  }

  // Liberação caso ja tenha sido processado antes
  if (req.config.cloaker.fixDestinationLinkForRepeatedHits) {
    // 2 ifs para processar a busca no redis somente com a opção ativa
    if (await req.server.redis.get(`{clickmax-site}:page:${req.urlObject.url}:user:${req._cm}:allowed`)) {
      req.logger('Cloaker | Allowed repeated hits')
      return reply.allow()
    }
  }

  // Bloqueio por falta de UTM
  if (req.config.cloaker.blockWithoutUTM && !req.url.includes('utm_')) {
    req.logger('Cloaker | Blocked without UTM')
    return reply.block('Without UTM')
  }

  // Bloqueio por IP
  if (req.config.cloaker.blockedIPs.has(req.realIp)) {
    req.logger('Cloaker | Blocked IP')
    return reply.block('IP')
  }

  // Bloqueio por país
  if (req.config.cloaker.blockedCountries.has(req.country)) {
    req.logger('Cloaker | Blocked Country')
    return reply.block('Country')
  }

  // Bloqueio por sistema operacional
  if (req.agent.system && blockSystem(req.config.cloaker.blockedOS, req.agent.system)) {
    req.logger('Cloaker | Blocked OS')
    return reply.block('OS')
  }

  // Bloqueio por navegador
  if (req.agent.browser && req.config.cloaker.blockedBrowsers.has(req.agent.browser)) {
    req.logger('Cloaker | Blocked browser')
    return reply.block('Browser')
  }

  // Bloqueio por plataforma
  if (req.agent.platform && req.config.cloaker.blockedPlatforms.has(req.agent.platform)) {
    req.logger('Cloaker | Blocked platform')
    return reply.block('Platform')
  }

  // Bloqueio por numero mínimo de visitas
  if (req.config.cloaker.clicksToForceNeutralPageUpTo) {
    try {
      const analyticsResponse = await req.server.clickhouse.query({
        query: `SELECT
  count() AS pageViews
FROM CloakerAccess
WHERE cloaker_id = '${req.config.cloaker.id}'
GROUP BY cloaker_id`,
        format: 'JSONEachRow',
      })
      const [analyticsData] = await analyticsResponse.json()
      if (Number(analyticsData?.pageViews || 0) < req.config.cloaker.clicksToForceNeutralPageUpTo) {
        req.logger({ pageViews: analyticsData?.pageViews || 0 }, 'Cloaker | Blocked minimal page views')
        return reply.block('Minimal page views')
      }
    } catch (error) {
      /* istanbul ignore next */
      req.server.log.error(error)
    }
  }

  // Salva histórico somente se tiver opção ativa (não trava a thread se não for usado)
  if (req.config.cloaker.fixDestinationLinkForRepeatedHits) {
    queueMicrotask(() => {
      try {
        const THREE_DAYS = 60 * 60 * 24 * 3
        req.server.redis.set(`{clickmax-site}:page:${req.urlObject.url}:user:${req._cm}:allowed`, 'true', 'EX', THREE_DAYS)
      } catch (error) {
        req.server.log.error(error)
      }
    })
  }

  // Link de destino na configuração do cloaker
  req.logger('Cloaker | Allowed')
  return reply.allow()
}

function blockSystem(blocked, system) {
  for (const blockedSystem of blocked) {
    if (systems[blockedSystem].test?.(system)) {
      return true
    } else if (typeof systems[blockedSystem] === 'string' && systems[blockedSystem] === system) {
      return true
    } else /* istanbul ignore else */ if (typeof systems[blockedSystem] === 'function' && systems[blockedSystem](system)) {
      return true
    }
  }

  return false
}
