import fp from 'fastify-plugin'

const ONE_DAY = 60 * 60 * 24 * 1

export default fp(async(scope) => {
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

  const config = req.config

  if (config.page.editorVersion === 'v2') {
    const redisBaseKey = `{clickmax-site}:v2:${config.page.id}`
    const s3BasePath = `${config.projectId}/${config.page.id}`

    if (req.urlObject.preview) {
      const [body, css] = await req.server.redis.mget(
        `${redisBaseKey}:preview:body`,
        `${redisBaseKey}:preview:css`,
      )

      if (body !== null && css !== null) {
        req.logger('Page V2 | Preview from Redis')
        return reply.serveV2({ body, css }, { from: 'redis' })
      } else {
        req.logger('Page V2 | Preview Not Found')
      }
    }

    let [body, css] = await req.server.redis.mget(
      `${redisBaseKey}:body`,
      `${redisBaseKey}:css`,
    )

    if (body !== null && css !== null) {
      req.logger({ bodyKey: `${redisBaseKey}:body`, cssKey: `${redisBaseKey}:css` }, 'Page V2 | Served from Redis')
      return reply.serveV2({ body, css }, { from: 'Redis' })
    }

    try {
      ;[body, css] = await Promise.all([
        req.server.s3.projects.get(`${s3BasePath}/body.html`),
        req.server.s3.projects.get(`${s3BasePath}/page.css`),
      ])
    } catch (error) {
      req.logger('Page V2 | Not Found')
      return reply.pageNotFound()
    }

    req.logger('Page V2 | Served from S3')
    return reply.serveV2({ body, css }, { from: 'S3' })
  }

  const redisBaseKey = `{clickmax-site}:v1:${config.page.id}`

  const html = await req.server.redis.get(`${redisBaseKey}:html`)

  if (html) {
    req.logger({ key: `${redisBaseKey}:html` }, 'Page V1 | Served from Redis')
    return reply.serveV1({ html }, { from: 'redis' })
  }

  const [page] = await new req.server.Query({ tableName: 'PageBuilds' })
    .select('html')
    .where({ page_id: config.page.id })
    .orderBy('created_at', 'DESC')
    .fetch()
    .run()

  if (!page) {
    req.logger('Page V1 | Not Found')
    return reply.pageNotFound()
  }

  queueMicrotask(() => {
    try {
      req.server.redis.set(`${redisBaseKey}:html`, page.html, 'EX', ONE_DAY)
    } catch (error) {
      req.server.log.error(error)
    }
  })

  req.logger('Page V1 | Served from Database')
  return reply.serveV1(page, { from: 'database' })
}
